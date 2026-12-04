"use client";
import { useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { Badge, Card, ContactButtons, quoteStatus, useLoad } from "@/components/admin/ui";
import SlotPicker, { type Day } from "@/components/SlotPicker";
import { adminRepo } from "@/lib/api";
import * as core from "@/lib/data/core";
import type { Quote, Slot } from "@/lib/data/types";
import { money } from "@/config/pricing";
import { go } from "@/lib/nav";
import { site } from "@/config/site";
import { fmtDate, fmtTime, fmtDay } from "@/lib/time";

export default function QuoteDetail() {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => setId(new URLSearchParams(location.search).get("id")), []);
  const { data, reload } = useLoad(async () => {
    if (!id) return null;
    const r = adminRepo();
    const [q, cfg] = await Promise.all([r.getQuote(id), r.getConfig()]);
    return q ? { q, tz: cfg.schedule.timezone } : null;
  }, [id]);
  return <AdminShell title="Quote" back="/admin/quotes/">{!data ? <p className="text-muted">Loading…</p> : <Editor key={data.q.id + data.q.status} q={data.q} tz={data.tz} reload={reload} />}</AdminShell>;
}

function Editor({ q, tz, reload }: { q: Quote; tz: string; reload: () => void }) {
  const repo = adminRepo();
  const r = q.request;
  const [lines, setLines] = useState(q.lines.length ? q.lines : [{ label: `${r.facilityType} cleaning, ${r.frequency.toLowerCase()} (per visit)`, amount: 0 }]);
  const [discount, setDiscount] = useState(String(q.discount || ""));
  const [validUntil, setValidUntil] = useState(q.validUntil ?? "");
  const [notes, setNotes] = useState(q.adminNotes);
  const [msg, setMsg] = useState("");
  const [preview, setPreview] = useState(false);
  const [booking, setBooking] = useState(false);
  const [minutes, setMinutes] = useState("180");
  const [days, setDays] = useState<Day[] | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const total = core.quoteTotal({ lines, discount: Number(discount) || 0 });

  const save = async (patch: Partial<Quote> = {}, ok = "Saved.") => {
    await repo.updateQuote(q.id, { lines: lines.map((l) => ({ label: l.label, amount: Number(l.amount) || 0 })), discount: Number(discount) || 0, validUntil: validUntil || null, adminNotes: notes, ...patch });
    setMsg(ok);
    reload();
  };
  const setLine = (i: number, k: "label" | "amount", v: string) => setLines(lines.map((l, j) => (j === i ? { ...l, [k]: k === "amount" ? v.replace(/[^\d.]/g, "") : v } : l)) as typeof lines);
  const loadSlots = async (m: string) => { setDays(null); setDays(await core.adminAvailability(repo, Math.max(30, Number(m) || 180))); };

  return (
    <div className="space-y-4">
      {msg && <p className="rounded-xl bg-citrus/60 px-4 py-3 font-medium" role="status">{msg}</p>}
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><p className="text-sm font-semibold text-muted">{q.ref} · received {fmtDate(q.createdAt, tz)}</p><h2 className="font-display text-2xl font-extrabold">{r.business}</h2><p className="text-muted">{r.contactName}</p></div>
          <Badge {...quoteStatus[q.status]} />
        </div>
        <div className="mt-3"><ContactButtons phone={r.phone} email={r.email} name={r.contactName} /></div>
      </Card>
      <Card title="What they asked for">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <dt className="text-muted">Facility</dt><dd>{r.facilityType}</dd>
          <dt className="text-muted">Address</dt><dd>{r.street}, {r.city} {r.zip}</dd>
          <dt className="text-muted">Size</dt><dd>{r.sqft || "?"} sq ft · {r.restrooms} restrooms</dd>
          <dt className="text-muted">Frequency</dt><dd>{r.frequency} · {r.timing}</dd>
          <dt className="text-muted">Walkthrough</dt><dd>{r.inspectionDate ? fmtDay(r.inspectionDate) : "No date given"}</dd>
          <dt className="text-muted">Details</dt><dd className="whitespace-pre-wrap">{r.requirements || "—"}</dd>
        </dl>
      </Card>
      <Card title="Your quote">
        <div className="space-y-2">
          {lines.map((l, i) => (
            <div key={i} className="grid grid-cols-[minmax(0,1fr)_110px_auto] gap-2">
              <input className="input" aria-label="Description" value={l.label} onChange={(e) => setLine(i, "label", e.target.value)} />
              <input className="input text-right" aria-label="Amount" inputMode="decimal" placeholder="$" value={l.amount || ""} onChange={(e) => setLine(i, "amount", e.target.value)} />
              <button className="chip w-11" aria-label="Remove line" onClick={() => setLines(lines.filter((_, j) => j !== i))}>×</button>
            </div>
          ))}
          <button className="chip" onClick={() => setLines([...lines, { label: "", amount: 0 }])}>+ Add line (extra charge)</button>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div><label className="label" htmlFor="q-disc">Discount ($)</label><input id="q-disc" className="input" inputMode="decimal" value={discount} onChange={(e) => setDiscount(e.target.value.replace(/[^\d.]/g, ""))} /></div>
          <div><label className="label" htmlFor="q-valid">Valid until</label><input id="q-valid" type="date" className="input" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} /></div>
          <div className="flex items-end"><p className="text-lg">Total <strong className="font-display text-2xl tabular-nums">{money(total)}</strong></p></div>
        </div>
        <label className="label mt-4" htmlFor="q-notes">Private notes</label>
        <textarea id="q-notes" rows={2} className="input" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <div className="mt-4 flex flex-wrap gap-2">
          <button className="btn-brand" onClick={() => save(q.status === "new" ? { status: "reviewing" } : {})}>Save</button>
          <button className="btn border-2 border-brand text-brand-dark" onClick={() => setPreview(!preview)}>{preview ? "Hide" : "Preview"} quote</button>
          <button className="btn border-2 border-ink/20 disabled:opacity-50" disabled={total <= 0} onClick={() => save({ status: "sent" }, "Marked as sent. Automatic quote emails come in the next phase. For now, send the preview by email.")}>Mark as sent</button>
          <button className="btn border-2 border-ink/20" onClick={() => save({ status: "rejected" }, "Marked as declined.")}>Decline</button>
        </div>
      </Card>
      {preview && (
        <Card title="Quote preview">
          <div className="rounded-xl border border-ink/15 p-5">
            <p className="font-display text-2xl font-black tracking-wide">ÉLEVÉ <span className="text-base font-semibold">Clean &amp; Co.</span></p>
            <p className="text-sm text-muted">{[site.phoneDisplay, site.email].filter(Boolean).join(" · ")}</p>
            <p className="mt-4 font-bold">Quote {q.ref} for {r.business}</p>
            <p className="text-sm text-muted">{r.street}, {r.city} {r.zip}{validUntil && ` · valid until ${fmtDay(validUntil, { month: "long", day: "numeric", year: "numeric" })}`}</p>
            <table className="mt-4 w-full text-left"><tbody>
              {lines.map((l, i) => <tr key={i} className="border-b border-ink/10"><td className="py-2">{l.label}</td><td className="py-2 text-right tabular-nums">{money(Number(l.amount) || 0)}</td></tr>)}
              {Number(discount) > 0 && <tr className="border-b border-ink/10"><td className="py-2">Discount</td><td className="py-2 text-right tabular-nums">−{money(Number(discount))}</td></tr>}
              <tr><td className="py-2 font-bold">Total</td><td className="py-2 text-right font-bold tabular-nums">{money(total)}</td></tr>
            </tbody></table>
          </div>
        </Card>
      )}
      {q.status !== "accepted" ? (
        <Card title="Accepted? Book the first visit">
          {!booking ? <button className="btn-brand" onClick={() => { setBooking(true); loadSlots(minutes); }}>Convert to booking</button> : (
            <>
              <label className="label" htmlFor="q-min">Visit length (minutes)</label>
              <div className="flex gap-2"><input id="q-min" className="input max-w-[140px]" inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value.replace(/\D/g, ""))} /><button className="chip" onClick={() => loadSlots(minutes)}>Update times</button></div>
              <div className="mt-4"><SlotPicker days={days} timezone={tz} value={slot} onChange={setSlot} loading={!days} /></div>
              <button className="btn-brand mt-4 disabled:opacity-50" disabled={!slot} onClick={async () => {
                await save();
                const res = await core.convertQuote(repo, q.id, slot!.start, Number(minutes) || 180);
                if (res.ok) go(`/admin/booking/?id=${res.booking.id}`); else setMsg(res.error);
              }}>Book {slot ? `${fmtDate(slot.start, tz)} ${fmtTime(slot.start, tz)}` : "visit"}</button>
            </>
          )}
        </Card>
      ) : q.bookingId && <Card><a className="btn-brand" href={`/admin/booking/?id=${q.bookingId}`}>Open the booking</a></Card>}
    </div>
  );
}
