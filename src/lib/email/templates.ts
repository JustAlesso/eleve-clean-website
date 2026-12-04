// The words of every automatic email. Plain functions, so they can be tested and previewed.
import { site } from "@/config/site";
import { defaultPricing, money } from "@/config/pricing";
import type { Booking, ContactMessage, Quote } from "@/lib/data/types";
import { dollars, type Due, type Payment } from "@/lib/payments";
import { fmtDate, fmtTime } from "@/lib/time";

export type Email = { subject: string; html: string; text: string };
export type CustomerKind = "received" | "confirmed" | "rescheduled" | "cancelled" | "reminder";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const when = (b: Booking, tz: string) => `${fmtDate(b.start, tz, { weekday: "long", month: "long", day: "numeric" })}, ${fmtTime(b.start, tz)} – ${fmtTime(b.end, tz)}`;
const typeName = (b: Booking) => (b.source === "quote" ? "Commercial cleaning" : defaultPricing.cleaningTypes.find((t) => t.id === b.service.type)?.name ?? "Cleaning");
const priceLine = (b: Booking) =>
  b.finalPrice != null ? `Price: ${money(b.finalPrice)}` : b.estimate ? `Estimate: ${money(b.estimate.low)}–${money(b.estimate.high)} (final price confirmed after we see the home)` : "";
export const manageLink = (b: Booking, base: string) => `${base}/manage/?ref=${encodeURIComponent(b.ref)}&token=${encodeURIComponent(b.manageToken)}`;

/** A simple, readable layout that works in every mail app. */
function layout(title: string, paragraphs: string[], details: [string, string][], button?: { label: string; href: string }, footer?: string): string {
  const rows = details.filter(([, v]) => v).map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#5b6b66;vertical-align:top">${esc(k)}</td><td style="padding:4px 0;font-weight:600">${esc(v)}</td></tr>`).join("");
  return `<!doctype html><html><body style="margin:0;background:#f4f7f5;font-family:Arial,Helvetica,sans-serif;color:#13241f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#0f4c3a;padding:20px 24px;color:#ffffff;font-size:20px;font-weight:800;letter-spacing:1px">${esc(site.name)}</td></tr>
<tr><td style="padding:24px">
<h1 style="margin:0 0 12px;font-size:22px">${esc(title)}</h1>
${paragraphs.map((p) => `<p style="margin:0 0 12px;line-height:1.5">${esc(p)}</p>`).join("")}
${rows ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 16px;font-size:15px">${rows}</table>` : ""}
${button ? `<p style="margin:20px 0"><a href="${esc(button.href)}" style="background:#0f4c3a;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:700;display:inline-block">${esc(button.label)}</a></p>` : ""}
<p style="margin:16px 0 0;color:#5b6b66;font-size:14px;line-height:1.5">${esc(footer ?? `Questions? Reply to this email, or call or text ${site.phoneDisplay}.`)}</p>
<p style="margin:8px 0 0;color:#5b6b66;font-size:14px;line-height:1.5"><a href="${esc(site.url)}/eleve-clean.vcf" style="color:#0f4c3a">Save our number</a> so you know it's us when we call.</p>
</td></tr>
<tr><td style="padding:16px 24px;background:#f4f7f5;color:#5b6b66;font-size:12px">${esc(site.name)} · ${esc(site.slogan)}</td></tr>
</table></td></tr></table></body></html>`;
}
const plain = (title: string, paragraphs: string[], details: [string, string][], button?: { label: string; href: string }) =>
  [title, "", ...paragraphs, "", ...details.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), button ? `\n${button.label}: ${button.href}` : "", "", `${site.name} · ${site.phoneDisplay}`].join("\n");

function build(title: string, subject: string, paragraphs: string[], details: [string, string][], button?: { label: string; href: string }): Email {
  return { subject, html: layout(title, paragraphs, details, button), text: plain(title, paragraphs, details, button) };
}

export function customerEmail(kind: CustomerKind, b: Booking, tz: string, base: string, cancelHours: number, extra = ""): Email {
  const first = b.customer.name.split(" ")[0] || "there";
  const price = priceLine(b);
  const details: [string, string][] = [["Reference", b.ref], ["When", when(b, tz)], ["Service", typeName(b)], ["Address", `${b.customer.street}, ${b.customer.city} ${b.customer.zip}`]];
  if (price) details.push([price.split(": ")[0], price.slice(price.indexOf(": ") + 2)]);
  const manage = { label: "View or change your booking", href: manageLink(b, base) };
  const changeNote = `You can reschedule or cancel online up to ${cancelHours} hours before your appointment.`;
  switch (kind) {
    case "received":
      return build("We've got your booking request", `Booking request received: ${fmtDate(b.start, tz)} (${b.ref})`, [`Hi ${first}, thank you for choosing ${site.name}.`, "We'll check the details and confirm your appointment shortly. You don't need to do anything else for now.", changeNote], details, manage);
    case "confirmed":
      return build("Your cleaning is confirmed", `Confirmed: ${fmtDate(b.start, tz)} at ${fmtTime(b.start, tz)} (${b.ref})`, [`Hi ${first}, your appointment is confirmed. We look forward to seeing you.`, b.access ? `Access notes we have: ${b.access}` : "If we need a key, code or gate details, please reply and let us know.", changeNote], details, manage);
    case "rescheduled":
      return build("Your booking has a new time", `New time: ${fmtDate(b.start, tz)} at ${fmtTime(b.start, tz)} (${b.ref})`, [`Hi ${first}, your appointment has been moved. Here are the new details.`, changeNote], details, manage);
    case "cancelled":
      return build("Your booking is cancelled", `Cancelled: ${fmtDate(b.start, tz)} (${b.ref})`, [`Hi ${first}, your appointment on ${fmtDate(b.start, tz, { weekday: "long", month: "long", day: "numeric" })} has been cancelled.`, ...(extra ? [extra] : []), "If this was a mistake, or you'd like a new time, just reply or book again on our website."], [["Reference", b.ref]], { label: "Book a new time", href: `${base}/book/` });
    case "reminder":
      return build("See you tomorrow", `Reminder: cleaning tomorrow at ${fmtTime(b.start, tz)} (${b.ref})`, [`Hi ${first}, just a reminder that we're coming tomorrow.`, b.access ? `Access notes we have: ${b.access}` : "Please make sure we can get in, or reply with access details."], details, manage);
  }
}

// Alerts to the business owner
export function ownerBookingEmail(b: Booking, tz: string, base: string, what: "new" | "rescheduled" | "cancelled", extra = ""): Email {
  const label = { new: "New booking request", rescheduled: "Customer rescheduled", cancelled: "Customer cancelled" }[what];
  return build(label, `${label}: ${b.customer.name}, ${fmtDate(b.start, tz)} ${fmtTime(b.start, tz)}`, [what === "new" ? "A customer booked online. Open it to confirm." : "A customer changed their booking online.", ...(extra ? [extra] : [])], [["Reference", b.ref], ["Customer", b.customer.name], ["Phone", b.customer.phone], ["When", when(b, tz)], ["Service", typeName(b)], ["Town", b.customer.city], ["Notes", b.notes]], { label: "Open in admin", href: `${base}/admin/booking/?id=${b.id}` });
}
export function ownerQuoteEmail(q: Quote, base: string): Email {
  const r = q.request;
  return build("New commercial quote request", `Quote request: ${r.business} (${q.ref})`, ["A business asked for a quote. Review it and send a price."], [["Reference", q.ref], ["Business", r.business], ["Contact", r.contactName], ["Phone", r.phone], ["Facility", r.facilityType], ["Town", r.city]], { label: "Open in admin", href: `${base}/admin/quote/?id=${q.id}` });
}
export function quoteReceivedEmail(q: Quote): Email {
  const r = q.request;
  return build("We've got your quote request", `Quote request received (${q.ref})`, [`Hi ${r.contactName.split(" ")[0] || "there"}, thank you for asking ${site.name} for a quote for ${r.business}.`, "We'll review the details and get back to you, usually within one business day. We may suggest a short walkthrough so the price is exact."], [["Reference", q.ref]]);
}
export function ownerMessageEmail(m: ContactMessage, base: string): Email {
  return build(m.callback ? "Callback requested" : "New website message", `${m.callback ? "Callback requested" : "Message"}: ${m.name}`, [m.body], [["From", m.name], ["Email", m.email], ["Phone", m.phone]], { label: "Open messages", href: `${base}/admin/messages/` });
}

// ── Payments ─────────────────────────────────────────────────────
const paidWhat = (p: Pick<Payment, "kind">) => (p.kind === "deposit" ? "deposit" : "payment");
export function paymentReceivedEmail(b: Booking, p: Payment, stillDue: Due | null, tz: string, base: string): Email {
  const first = b.customer.name.split(" ")[0] || "there";
  return build(
    "Thank you, payment received",
    `Payment received: ${dollars(p.amount)} (${b.ref})`,
    [`Hi ${first}, we've received your ${paidWhat(p)} of ${dollars(p.amount)} for your cleaning on ${fmtDate(b.start, tz, { weekday: "long", month: "long", day: "numeric" })}.`, stillDue?.kind === "balance" ? `${dollars(stillDue.amount)} is still to pay. You can pay it from your booking link whenever you like.` : p.kind === "deposit" ? "The rest is due once we've confirmed your final price." : "You're all paid up."],
    [["Reference", b.ref], ["Paid", dollars(p.amount)], ["When", when(b, tz)]],
    { label: "View your booking", href: manageLink(b, base) },
  );
}
export function paymentRequestEmail(b: Booking, due: Due, tz: string, base: string): Email {
  const first = b.customer.name.split(" ")[0] || "there";
  return build(
    due.kind === "deposit" ? "Secure your booking with a deposit" : "Your cleaning payment",
    `${due.kind === "deposit" ? "Deposit" : "Payment"} for your cleaning: ${dollars(due.amount)} (${b.ref})`,
    [`Hi ${first}, ${due.kind === "deposit" ? `you can secure your booking with a ${dollars(due.amount)} deposit` : `the amount due for your cleaning is ${dollars(due.amount)}`}. You can pay safely by card using the button below.`],
    [["Reference", b.ref], ["When", when(b, tz)], ["Amount", dollars(due.amount)]],
    { label: `Pay ${dollars(due.amount)} by card`, href: manageLink(b, base) },
  );
}
export function ownerPaymentEmail(b: Booking, p: Payment, paidSoFar: number, tz: string, base: string): Email {
  return build(
    "Card payment received",
    `Paid ${dollars(p.amount)}: ${b.customer.name}, ${fmtDate(b.start, tz)} (${b.ref})`,
    [`${b.customer.name} paid a ${paidWhat(p)} of ${dollars(p.amount)} by card. The money arrives in your bank through Stripe.`],
    [["Reference", b.ref], ["Customer", b.customer.name], ["When", when(b, tz)], ["Paid in total", dollars(paidSoFar)], ["Final price", b.finalPrice != null ? dollars(b.finalPrice) : "not set yet"]],
    { label: "Open in admin", href: `${base}/admin/booking/?id=${b.id}` },
  );
}
