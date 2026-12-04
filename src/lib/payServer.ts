// Server-only: the payment steps the website and the Stripe webhook share.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Repo } from "./data/repo";
import type { Booking } from "./data/types";
import { amountDue, paidTotal, type PayInfo, type Payment } from "./payments";
import { bookingPayments, checkoutParams, createCheckout, getCheckout, markPaid, stripeSettings, toPayment } from "./stripe";
import { emailSettings, sendEmail, toCustomer } from "./email/send";
import { manageLink, ownerPaymentEmail, paymentReceivedEmail } from "./email/templates";
import { defaultPricing } from "@/config/pricing";
import { fmtDate } from "./time";
export type { PayInfo };


const none: PayInfo = { cardsOn: false, paid: 0, due: null, payments: [] };
/** Never throws: if the payments table isn't set up yet, the site just shows no payment options. */
export async function payInfo(db: SupabaseClient, repo: Repo, b: Booking): Promise<PayInfo> {
  let payments: Payment[], pricing;
  try {
    [{ pricing }, payments] = await Promise.all([repo.getConfig(), bookingPayments(db, b.id)]);
  } catch (e) {
    console.error("payments unavailable", e);
    return none;
  }
  const paid = paidTotal(payments);
  return {
    cardsOn: stripeSettings().on,
    paid,
    due: amountDue(b, paid, pricing.depositPct),
    payments: payments.filter((p) => p.status === "paid").map(({ amount, kind, method, paidAt }) => ({ amount, kind, method, paidAt })),
  };
}

const whatFor = (b: Booking, tz: string) =>
  `${b.source === "quote" ? "Commercial cleaning" : defaultPricing.cleaningTypes.find((t) => t.id === b.service.type)?.name ?? "Cleaning"} on ${fmtDate(b.start, tz, { weekday: "short", month: "short", day: "numeric" })}`;

/** Starts (or reuses) a Stripe Checkout page for what the customer owes now. */
export async function startPayment(db: SupabaseClient, repo: Repo, b: Booking, base: string): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (!stripeSettings().on) return { ok: false, error: "Card payments aren't switched on yet. Please call or text us to pay." };
  const info = await payInfo(db, repo, b);
  const due = info.due;
  if (!due) return { ok: false, error: "There's nothing to pay online for this booking right now." };
  // reuse an open checkout for the same amount, so a double click can't charge twice
  const { data: open } = await db.from("payments").select("*").eq("booking_id", b.id).eq("status", "pending").eq("amount", due.amount).gt("created_at", new Date(Date.now() - 20 * 3600_000).toISOString()).order("created_at", { ascending: false }).limit(1);
  const prev = (open as Record<string, unknown>[] | null)?.[0];
  if (prev?.checkout_url && prev.stripe_session_id) {
    const s = await getCheckout(prev.stripe_session_id as string).catch(() => null);
    if (s?.status === "open") return { ok: true, url: prev.checkout_url as string };
  }
  const { data: row, error } = await db.from("payments").insert({ booking_id: b.id, kind: due.kind, method: "card", amount: due.amount, status: "pending" }).select("*").single();
  if (error || !row) throw new Error(error?.message ?? "could not save payment");
  const p = toPayment(row as Record<string, unknown>);
  const { schedule } = await repo.getConfig();
  const s = await createCheckout(checkoutParams(b, due, p.id, whatFor(b, schedule.timezone), manageLink(b, base)), p.id);
  await db.from("payments").update({ stripe_session_id: s.id, checkout_url: s.url }).eq("id", p.id);
  if (!s.url) throw new Error("Stripe gave no checkout link");
  return { ok: true, url: s.url };
}

/** After Stripe sends the customer back (or the webhook arrives): record it once and send the emails. */
export async function confirmCheckout(db: SupabaseClient, repo: Repo, sessionId: string, base: string, expectBookingId?: string): Promise<boolean> {
  if (!stripeSettings().on || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return false;
  const s = await getCheckout(sessionId);
  if (expectBookingId && s.metadata?.booking_id !== expectBookingId) return false;
  if (s.payment_status !== "paid") return false;
  const p = await markPaid(db, s);
  if (p) await afterPaid(db, repo, p, base);
  return true;
}

export async function afterPaid(db: SupabaseClient, repo: Repo, p: Payment, base: string) {
  const [b, { schedule }] = await Promise.all([repo.getBooking(p.bookingId), repo.getConfig()]);
  if (!b) return;
  const info = await payInfo(db, repo, b);
  await Promise.all([
    toCustomer(db, b, paymentReceivedEmail(b, p, info.due, schedule.timezone, base), "payment_received"),
    sendEmail(db, emailSettings().owner, ownerPaymentEmail(b, p, info.paid, schedule.timezone, base), { kind: "owner_payment", bookingId: b.id }),
  ]);
}
