"use client";
import { useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { Card, useLoad } from "@/components/admin/ui";
import { adminRepo } from "@/lib/api";
import type { Schedule } from "@/lib/data/types";
import { zonedToUtc, dateKey, fmtDate, fmtTime, fmtDay } from "@/lib/time";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function SettingsPage() {
  const { data } = useLoad(() => adminRepo().getConfig());
  const [s, setS] = useState<Schedule | null>(null);
  const [msg, setMsg] = useState("");
  const [hol, setHol] = useState({ date: "", label: "" });
  const [off, setOff] = useState({ date: "", from: "08:00", to: "17:00", label: "" });
  useEffect(() => { if (data) setS(data.schedule); }, [data]);
  if (!s) return <AdminShell title="Hours & availability" back="/admin/more/"><p className="text-muted">Loading…</p></AdminShell>;
  const set = (patch: Partial<Schedule>) => setS({ ...s, ...patch });
  const num = (k: keyof Schedule, label: string, help: string, min = 0, max = 999) => (
    <div>
      <label className="label" htmlFor={`s-${k}`}>{label}</label>
      <input id={`s-${k}`} type="number" min={min} max={max} className="input" value={s[k] as number} onChange={(e) => set({ [k]: Math.max(min, Math.min(max, Number(e.target.value) || 0)) } as Partial<Schedule>)} />
      <p className="mt-1 text-sm text-muted">{help}</p>
    </div>
  );
  const save = async () => { await adminRepo().saveConfig("schedule", s); setMsg("Saved. The booking page now uses these settings."); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const today = dateKey(new Date(), s.timezone);

  return (
    <AdminShell title="Hours & availability" back="/admin/more/">
      <div className="space-y-4">
        {msg && <p className="rounded-xl bg-citrus/60 px-4 py-3 font-medium" role="status">{msg}</p>}
        <Card title="Working hours">
          <p className="mb-3 text-sm text-muted">Customers can only book jobs that start and finish inside these hours.</p>
          <div className="space-y-2">{DAYS.map((d, i) => {
            const h = s.hours[i];
            const upd = (v: Schedule["hours"][number]) => set({ hours: s.hours.map((x, j) => (j === i ? v : x)) });
            return (
              <div key={d} className="flex flex-wrap items-center gap-2 rounded-xl border border-ink/10 p-2">
                <label className="flex w-36 items-center gap-2 font-semibold"><input type="checkbox" className="h-5 w-5 accent-brand" checked={!!h} onChange={(e) => upd(e.target.checked ? { open: "08:00", close: "17:00" } : null)} />{d}</label>
                {h ? <>
                  <input type="time" aria-label={`${d} opens`} className="input w-auto py-2" value={h.open} onChange={(e) => upd({ ...h, open: e.target.value })} />
                  <span>to</span>
                  <input type="time" aria-label={`${d} closes`} className="input w-auto py-2" value={h.close} onChange={(e) => upd({ ...h, close: e.target.value })} />
                </> : <span className="text-muted">Closed</span>}
              </div>
            );
          })}</div>
        </Card>
        <Card title="Booking rules">
          <div className="grid gap-4 sm:grid-cols-2">
            {num("crews", "Cleaning teams", "How many jobs can happen at the same time.", 1, 20)}
            {num("bufferMinutes", "Buffer between jobs (minutes)", "Travel and reset time after each job.", 0, 240)}
            {num("slotMinutes", "Start-time spacing (minutes)", "E.g. 30 offers 8:00, 8:30, 9:00…", 15, 120)}
            {num("leadHours", "Minimum notice (hours)", "How soon a customer can book.", 0, 336)}
            {num("maxDaysAhead", "Book up to (days ahead)", "How far ahead customers can book.", 7, 365)}
            {num("cancelHours", "Free reschedule / cancel (hours before)", "After this, customers must contact you.", 0, 336)}
          </div>
        </Card>
        <Card title="Holidays and closed days">
          <div className="space-y-2">{[...s.holidays].sort((a, b) => a.date.localeCompare(b.date)).map((h) => (
            <div key={h.date} className="flex items-center justify-between gap-2 rounded-xl border border-ink/10 p-3"><span><strong>{fmtDay(h.date, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</strong> · {h.label}</span><button className="chip w-11" aria-label="Remove" onClick={() => set({ holidays: s.holidays.filter((x) => x.date !== h.date) })}>×</button></div>
          ))}</div>
          <div className="mt-3 flex flex-wrap gap-2">
            <input type="date" aria-label="Holiday date" min={today} className="input w-auto" value={hol.date} onChange={(e) => setHol({ ...hol, date: e.target.value })} />
            <input className="input w-auto flex-1" placeholder="Name (e.g. Thanksgiving)" value={hol.label} onChange={(e) => setHol({ ...hol, label: e.target.value })} />
            <button className="chip" disabled={!hol.date} onClick={() => { set({ holidays: [...s.holidays.filter((x) => x.date !== hol.date), { date: hol.date, label: hol.label || "Closed" }] }); setHol({ date: "", label: "" }); }}>Add</button>
          </div>
        </Card>
        <Card title="Time off (part of a day)">
          <div className="space-y-2">{s.blocked.map((b, i) => (
            <div key={i} className="flex items-center justify-between gap-2 rounded-xl border border-ink/10 p-3"><span><strong>{fmtDate(b.start, s.timezone)}</strong> {fmtTime(b.start, s.timezone)}–{fmtTime(b.end, s.timezone)} · {b.label}</span><button className="chip w-11" aria-label="Remove" onClick={() => set({ blocked: s.blocked.filter((_, j) => j !== i) })}>×</button></div>
          ))}</div>
          <div className="mt-3 flex flex-wrap gap-2">
            <input type="date" aria-label="Date" min={today} className="input w-auto" value={off.date} onChange={(e) => setOff({ ...off, date: e.target.value })} />
            <input type="time" aria-label="From" className="input w-auto" value={off.from} onChange={(e) => setOff({ ...off, from: e.target.value })} />
            <input type="time" aria-label="To" className="input w-auto" value={off.to} onChange={(e) => setOff({ ...off, to: e.target.value })} />
            <input className="input w-auto flex-1" placeholder="Reason (private)" value={off.label} onChange={(e) => setOff({ ...off, label: e.target.value })} />
            <button className="chip" disabled={!off.date || off.to <= off.from} onClick={() => { set({ blocked: [...s.blocked, { start: zonedToUtc(off.date, off.from, s.timezone).toISOString(), end: zonedToUtc(off.date, off.to, s.timezone).toISOString(), label: off.label || "Time off" }] }); setOff({ ...off, date: "", label: "" }); }}>Add</button>
          </div>
        </Card>
        <div className="sticky bottom-20 lg:bottom-4"><button className="btn-brand w-full shadow-lg" onClick={save}>Save changes</button></div>
      </div>
    </AdminShell>
  );
}
