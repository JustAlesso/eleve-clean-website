"use client";
import { useEffect, useState } from "react";
import { publicApi } from "@/lib/api";
import type { Booking, Slot } from "@/lib/data/types";
import { defaultPricing, money } from "@/config/pricing";
import { fmtDate, fmtTime } from "@/lib/time";
import { site, whatsappLink } from "@/config/site";
import SlotPicker, { type Day } from "./SlotPicker";

const statusText: Record<Booking["status"], string> = {
  requested: "Requested: we'll confirm shortly",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function ManageBooking() {
  const [ids, setIds] = useState<{ ref: string; token: string } | null>(null);
  const [state, setState] = useState<{ booking: Booking; canChange: boolean; cancelHours: number; timezone: string } | null>(null);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"view" | "reschedule" | "cancel">("view");
  const [days, setDays] = useState<Day[] | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const load = async (ref: string, token: string) => {
    const r = await publicApi.manageView(ref, token);
    if (r.ok) setState({ booking: r.booking, canChange: r.canChange, cancelHours: r.cancelHours, timezone: r.timezone });
    else setError(r.error);
  };
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const ref = q.get("ref") ?? "", token = q.get("token") ?? "";
    if (!ref || !token) return setError("This link is missing details. Please use the link from your confirmation.");
    setIds({ ref, token });
    load(ref, token);
  }, []);

  if (error) return <div className="card"><p className="text-lg">{error}</p><p className="mt-3 text-muted">Need help? Call {site.phoneDisplay} or <a className="font-semibold underline" href={whatsappLink()}>WhatsApp us</a>.</p></div>;
  if (!state || !ids) return <p className="text-muted">Loading your booking…</p>;
  const b = state.booking, tz = state.timezone;
  const type = defaultPricing.cleaningTypes.find((t) => t.id === b.service.type)?.name ?? "Cleaning";

  async function startReschedule() {
    setMode("reschedule");
    setSlot(null);
    const r = await publicApi.manageAvailability(ids!.ref, ids!.token);
    if (r.ok && r.days) setDays(r.days);
    else setError(r.error ?? "Couldn't load times.");
  }
  async function confirmReschedule() {
    if (!slot) return;
    setBusy(true);
    const r = await publicApi.manageReschedule(ids!.ref, ids!.token, slot.start);
    setBusy(false);
    if (r.ok) { setNotice(`Moved to ${fmtDate(r.booking.start, tz, { weekday: "long", month: "long", day: "numeric" })} at ${fmtTime(r.booking.start, tz)}.`); setMode("view"); load(ids!.ref, ids!.token); }
    else { setNotice(r.error); startReschedule(); }
  }
  async function confirmCancel() {
    setBusy(true);
    const r = await publicApi.manageCancel(ids!.ref, ids!.token);
    setBusy(false);
    if (r.ok) { setNotice("Your booking has been cancelled. No charge."); setMode("view"); load(ids!.ref, ids!.token); }
    else setNotice(r.error);
  }

  return (
    <div className="space-y-5">
      {notice && <p className="rounded-lg bg-citrus/50 px-4 py-3 font-medium" role="status">{notice}</p>}
      <div className="card">
        <p className="text-sm font-semibold text-muted">Reference {b.ref}</p>
        <h2 className="mt-1 font-display text-2xl font-extrabold">{type}</h2>
        <p className="mt-2 text-lg"><strong>{fmtDate(b.start, tz, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</strong>, {fmtTime(b.start, tz)} – {fmtTime(b.end, tz)}</p>
        <p className="mt-1 text-muted">{b.customer.street}, {b.customer.city} {b.customer.zip}</p>
        <p className={`mt-3 inline-block rounded-full px-3 py-1 text-sm font-bold ${b.status === "cancelled" ? "bg-red-50 text-red-800" : "bg-brand-light text-brand-dark"}`}>{statusText[b.status]}</p>
        {b.finalPrice != null ? <p className="mt-3">Price: <strong>{money(b.finalPrice)}</strong></p> : b.estimate ? <p className="mt-3 text-muted">Estimate {money(b.estimate.low)}–{money(b.estimate.high)}, confirmed before your clean.</p> : null}
      </div>
      {mode === "view" && (b.status === "requested" || b.status === "confirmed") && (
        state.canChange ? (
          <div className="flex flex-wrap gap-3">
            <button className="btn-brand" onClick={startReschedule}>Reschedule</button>
            <button className="btn border-2 border-red-700 text-red-800" onClick={() => setMode("cancel")}>Cancel booking</button>
          </div>
        ) : (
          <p className="card">Your appointment is less than {state.cancelHours} hours away, so changes need a quick call to {site.phoneDisplay} or a <a className="font-semibold underline" href={whatsappLink(`Booking ${b.ref}: I need to make a change`)}>WhatsApp message</a>.</p>
        )
      )}
      {mode === "reschedule" && (
        <div className="card">
          <h3 className="font-display text-xl font-extrabold">Pick a new time</h3>
          <div className="mt-3"><SlotPicker days={days} timezone={tz} value={slot} onChange={setSlot} loading={!days} /></div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="btn-brand disabled:opacity-50" disabled={!slot || busy} onClick={confirmReschedule}>{busy ? "Saving…" : "Confirm new time"}</button>
            <button className="btn border-2 border-ink/20" onClick={() => setMode("view")}>Keep current time</button>
          </div>
        </div>
      )}
      {mode === "cancel" && (
        <div className="card">
          <h3 className="font-display text-xl font-extrabold">Cancel this booking?</h3>
          <p className="mt-2 text-muted">It's free to cancel more than {state.cancelHours} hours before your appointment.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="btn bg-red-700 text-white disabled:opacity-50" disabled={busy} onClick={confirmCancel}>{busy ? "Cancelling…" : "Yes, cancel it"}</button>
            <button className="btn border-2 border-ink/20" onClick={() => setMode("view")}>No, keep it</button>
          </div>
        </div>
      )}
    </div>
  );
}
