"use client";
import { useEffect, useState } from "react";
import { customerKey } from "@/lib/customers";
import AdminShell from "@/components/admin/AdminShell";
import { Badge, bookingStatus, Card, ContactButtons, typeName, useLoad } from "@/components/admin/ui";
import SlotPicker, { type Day } from "@/components/SlotPicker";
import { adminNotify, adminPayments, adminRepo, emailLog, recordPayment, removePayment, type AdminPayment, type EmailLogRow } from "@/lib/api";
import { amountDue, dollars, paidTotal } from "@/lib/payments";
import { LIVE } from "@/lib/mode";
import * as core from "@/lib/data/core";
import type { Booking, Slot } from "@/lib/data/types";
import { defaultPricing, money } from "@/config/pricing";
import { fmtDate, fmtTime } from "@/lib/time";

export default function BookingDetail() {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => setId(new URLSearchParams(location.search).get("id")), []);
  const { data, reload } = useLoad(async () => {
    if (!id) return null;
    const r = adminRepo();
    const [b, cfg] = await Promise.all([r.getBooking(id), r.getConfig()]);
    return b ? { b, cfg } : null;
  }, [id]);
  return (
    <AdminShell title="Booking" back="/admin/bookings/">
      {!data ? <p className="text-muted">{id === null ? "Loading…" : "Loading…"}</p> : <Detail b={data.b} tz={data.cfg.schedule.timezone} crews={data.cfg.schedule.crews} depositPct={data.cfg.pricing.depositPct} reload={reload} />}
    </AdminShell>
  );
}

function Detail({ b, tz, crews, depositPct, reload }: { b: Booking; tz: string; crews: number; depositPct: number; reload: () => void }) {
  const [msg, setMsg] = useState("");
  const [price, setPrice] = useState(b.finalPrice != null ? String(b.finalPrice) : b.estimate ? String(b.estimate.total) : "");
  const [notes, setNotes] = useState(b.adminNotes);
  const [moving, setMoving] = useState(false);
  const [days, setDays] = useState<Day[] | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const repo = adminRepo();

  const [emails, setEmails] = useState<EmailLogRow[]>([]);
  useEffect(() => { emailLog(b.id).then(setEmails); }, [b.id, b.status, b.start]);
  const update = async (patch: Partial<Booking>, okMsg: string, email?: "confirmed" | "cancelled") => {
    const r = await repo.updateBooking(b.id, patch);
    if (r === "conflict") { setMsg("That change would overlap another job for this crew."); return reload(); }
    setMsg(okMsg + (email ? " " + (await adminNotify(b.id, email)) : ""));
    reload();
  };
  const startMove = async () => {
    setMoving(true);
    setDays(await core.adminAvailability(repo, Math.round((Date.parse(b.end) - Date.parse(b.start)) / 60000), new Date(), b.id));
  };
  const doMove = async () => {
    if (!slot) return;
    const r = await core.adminReschedule(repo, b.id, slot.start);
    setMsg(r.ok ? `Moved to ${fmtDate(r.booking.start, tz)} at ${fmtTime(r.booking.start, tz)}. ${await adminNotify(b.id, "rescheduled")}` : r.error);
    setMoving(false);
    reload();
  };
  const s = b.service;
  const extras = s.extras.map((e) => defaultPricing.extras.find((x) => x.id === e)?.label ?? e).join(", ");
  const manageUrl = typeof window !== "undefined" ? `${location.origin}/manage/?ref=${b.ref}&token=${b.manageToken}` : "";

  return (
    <div className="space-y-4">
      {msg && <p className="rounded-xl bg-citrus/60 px-4 py-3 font-medium" role="status">{msg}</p>}
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-muted">{b.ref} · Crew {b.crew}</p>
            <h2 className="font-display text-2xl font-extrabold">{b.customer.name}</h2>
            <p className="mt-1 text-lg font-semibold">{fmtDate(b.start, tz, { weekday: "long", month: "long", day: "numeric" })}, {fmtTime(b.start, tz)} – {fmtTime(b.end, tz)}</p>
          </div>
          <Badge {...bookingStatus[b.status]} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {b.status === "requested" && <button className="btn-brand" onClick={() => update({ status: "confirmed", finalPrice: price ? Number(price) : null }, "Confirmed.", "confirmed")}>Confirm booking</button>}
          {(b.status === "requested" || b.status === "confirmed") && <button className="btn border-2 border-brand text-brand-dark" onClick={startMove}>Reschedule</button>}
          {b.status === "confirmed" && <button className="btn border-2 border-ink/20" onClick={() => update({ status: "completed", finalPrice: price ? Number(price) : b.finalPrice }, "Marked as completed.")}>Mark completed</button>}
          {(b.status === "requested" || b.status === "confirmed") && <button className="btn border-2 border-red-700 text-red-800" onClick={() => confirmCancel() && update({ status: "cancelled" }, "Booking cancelled. The time is free again.", "cancelled")}>Cancel</button>}
          {b.status === "cancelled" && <button className="btn border-2 border-ink/20" onClick={() => update({ status: "confirmed" }, "Booking restored.")}>Restore</button>}
        </div>
      </Card>

      {moving && (
        <Card title="Pick a new time">
          <SlotPicker days={days} timezone={tz} value={slot} onChange={setSlot} loading={!days} />
          <div className="mt-4 flex gap-2"><button className="btn-brand disabled:opacity-50" disabled={!slot} onClick={doMove}>Move booking</button><button className="btn border-2 border-ink/20" onClick={() => setMoving(false)}>Cancel</button></div>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Customer">
          <p>{b.customer.street}, {b.customer.city} {b.customer.zip}</p>
          <p className="mt-1">{[b.customer.phone, b.customer.email].filter(Boolean).join(" · ")}</p>
          <div className="mt-3"><ContactButtons phone={b.customer.phone} email={b.customer.email} name={b.customer.name} /></div>
          <a className="mt-3 inline-block text-sm font-semibold text-brand-dark underline" href={`/admin/customer/?email=${encodeURIComponent(customerKey(b.customer))}`}>Customer history</a>
        </Card>
        <Card title="The job">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="text-muted">Type</dt><dd>{b.source === "quote" ? "Commercial (from quote)" : typeName(s.type)}</dd>
            {b.source !== "quote" && <><dt className="text-muted">Home</dt><dd>{s.bedrooms} bed, {s.bathrooms} bath, {defaultPricing.sizeBands.find((x) => x.id === s.sizeBand)?.label}</dd>
            <dt className="text-muted">Frequency</dt><dd>{defaultPricing.frequencies.find((x) => x.id === s.frequency)?.label}</dd>
            <dt className="text-muted">Extras</dt><dd>{extras || "None"}</dd></>}
            <dt className="text-muted">Access</dt><dd>{b.access || "—"}</dd>
            <dt className="text-muted">Notes</dt><dd className="whitespace-pre-wrap">{b.notes || "—"}</dd>
          </dl>
        </Card>
      </div>

      <Card title="Price, crew and private notes">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="b-price">Final price ($)</label>
            <input id="b-price" inputMode="decimal" className="input" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d.]/g, ""))} />
            <p className="mt-1 text-sm text-muted">{b.estimate ? `Estimate was ${money(b.estimate.low)}–${money(b.estimate.high)}` : "No online estimate"}</p>
          </div>
          <div>
            <label className="label" htmlFor="b-crew">Crew</label>
            <select id="b-crew" className="input" value={b.crew} onChange={(e) => update({ crew: Number(e.target.value) }, "Crew changed.")}>
              {Array.from({ length: Math.max(crews, b.crew) }, (_, i) => <option key={i} value={i + 1}>Crew {i + 1}</option>)}
            </select>
          </div>
          <div className="sm:col-span-3">
            <label className="label" htmlFor="b-notes">Private notes (customer never sees these)</label>
            <textarea id="b-notes" rows={3} className="input" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
        </div>
        <button className="btn-brand mt-4" onClick={() => update({ finalPrice: price ? Number(price) : null, adminNotes: notes }, "Saved.")}>Save</button>
      </Card>

      {LIVE && <Payments b={b} tz={tz} depositPct={depositPct} manageUrl={manageUrl} />}

      {LIVE && (
        <Card title="Emails">
          {emails.length ? (
            <ul className="space-y-1 text-sm">{emails.map((e, i) => <li key={i}>{fmtDate(e.created_at, tz)} {fmtTime(e.created_at, tz)} · {emailKinds[e.kind] ?? e.kind} · {e.recipient || "no address"} · <span className={e.status === "sent" ? "text-[#178246]" : "text-red-800"}>{emailStatus[e.status] ?? e.status}</span></li>)}</ul>
          ) : <p className="text-sm text-muted">No emails for this booking yet.</p>}
        </Card>
      )}

      <Card title="Customer's self-service link">
        <p className="text-sm text-muted">The customer can view, reschedule or cancel (more than the allowed hours before) at this link. It is included in every email they get from you.</p>
        <p className="mt-2 break-all rounded-lg bg-ink/[0.04] p-2 text-sm">{manageUrl}</p>
      </Card>
    </div>
  );
}

function Payments({ b, tz, depositPct, manageUrl }: { b: Booking; tz: string; depositPct: number; manageUrl: string }) {
  const [list, setList] = useState<AdminPayment[] | null>(null);
  const [note, setNote] = useState("");
  const [adding, setAdding] = useState(false);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<"cash" | "check" | "other">("cash");
  const [memo, setMemo] = useState("");
  const load = () => adminPayments(b.id).then(setList);
  useEffect(() => { load(); }, [b.id, b.finalPrice]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!list) return <Card title="Payments"><p className="text-sm text-muted">Loading…</p></Card>;
  const paid = paidTotal(list);
  const due = amountDue(b, paid, depositPct);
  const shown = list.filter((p) => p.status === "paid");
  const save = async () => {
    const err = await recordPayment(b.id, Number(amount), method, memo);
    if (err) return setNote(err);
    setNote(`Recorded ${dollars(Number(amount))} (${method}).`); setAdding(false); setAmount(""); setMemo(""); load();
  };
  return (
    <Card title="Payments">
      {note && <p className="mb-3 rounded-lg bg-citrus/50 px-3 py-2 text-sm font-medium" role="status">{note}</p>}
      <p>Paid so far: <strong>{dollars(paid)}</strong>{b.finalPrice != null && <> of {dollars(b.finalPrice)}</>}{due && <> · <span className="font-semibold">{due.kind === "deposit" ? `Deposit available online: ${dollars(due.amount)}` : `Still due: ${dollars(due.amount)}`}</span></>}</p>
      {b.finalPrice == null && <p className="mt-1 text-sm text-muted">Set a final price (above) so the customer can pay the full amount online.</p>}
      {shown.length > 0 && (
        <ul className="mt-3 space-y-1 text-sm">{shown.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-2">
            <span>{p.paidAt ? `${fmtDate(p.paidAt, tz)} ${fmtTime(p.paidAt, tz)}` : ""} · {dollars(p.amount)} · {p.method === "card" ? `card (${p.kind})` : p.method}{p.note ? ` · ${p.note}` : ""}</span>
            {p.method !== "card" && <button className="text-red-800 underline" onClick={async () => { if (window.confirm("Remove this payment record?") && (await removePayment(p.id))) load(); }}>remove</button>}
          </li>
        ))}</ul>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        {due && b.customer.email && <button className="btn-brand" onClick={async () => setNote(await adminNotify(b.id, "payment"))}>Email a payment link</button>}
        {due && <button className="btn border-2 border-brand text-brand-dark" onClick={async () => { try { await navigator.clipboard.writeText(manageUrl); setNote("Payment link copied. Paste it into a text message."); } catch { setNote(manageUrl); } }}>Copy payment link</button>}
        <button className="btn border-2 border-ink/20" onClick={() => setAdding((x) => !x)}>Record cash or check</button>
      </div>
      {adding && (
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div><label className="label" htmlFor="pay-amt">Amount ($)</label><input id="pay-amt" className="input" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))} /></div>
          <div><label className="label" htmlFor="pay-m">How</label><select id="pay-m" className="input" value={method} onChange={(e) => setMethod(e.target.value as typeof method)}><option value="cash">Cash</option><option value="check">Check</option><option value="other">Other (Zelle, Venmo…)</option></select></div>
          <div><label className="label" htmlFor="pay-memo">Note (optional)</label><input id="pay-memo" className="input" value={memo} onChange={(e) => setMemo(e.target.value)} /></div>
          <button className="btn-brand sm:col-span-3 sm:w-fit" onClick={save}>Save payment</button>
        </div>
      )}
      <p className="mt-3 text-xs text-muted">Card payments appear here by themselves. Refunds are done in your Stripe dashboard.</p>
    </Card>
  );
}

function confirmCancel() {
  // In-page confirm would be nicer; native confirm keeps this simple on phones.
  try { return window.confirm("Cancel this booking?"); } catch { return true; }
}

const emailKinds: Record<string, string> = { payment_request: "Payment link", payment_received: "Payment receipt", owner_payment: "Payment alert to you", received: "Request received", confirmed: "Confirmed", rescheduled: "New time", cancelled: "Cancelled", reminder: "Reminder", owner_new: "Alert to you", owner_rescheduled: "Alert to you", owner_cancelled: "Alert to you" };
const emailStatus: Record<string, string> = { sent: "sent", off: "not sent (emails off)", no_address: "not sent (no email)", failed: "failed" };
