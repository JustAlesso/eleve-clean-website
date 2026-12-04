"use client";
import { useEffect, useRef, useState } from "react";
import type { Slot } from "@/lib/data/types";
import { fmtTime, fmtDay } from "@/lib/time";

export type Day = { date: string; slots: Slot[]; closedReason: string | null };

/** Horizontal strip of days, then the open start times for the chosen day. */
export default function SlotPicker({ days, timezone, value, onChange, loading, error }: { days: Day[] | null; timezone: string; value: Slot | null; onChange: (s: Slot | null) => void; loading?: boolean; error?: string }) {
  const [date, setDate] = useState<string | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!days) return;
    if (!date || !days.some((d) => d.date === date)) setDate(days.find((d) => d.slots.length)?.date ?? null);
  }, [days, date]);
  useEffect(() => {
    // if the chosen slot disappeared (e.g. job got longer), clear it
    if (value && days && !days.some((d) => d.slots.some((s) => s.start === value.start))) onChange(null);
  }, [days, value, onChange]);

  if (loading && !days) return <p className="py-6 text-muted">Checking open times…</p>;
  if (error) return <p className="rounded-lg bg-red-50 px-4 py-3 text-red-800">{error}</p>;
  if (!days || !days.some((d) => d.slots.length)) return <p className="rounded-lg bg-brand-light px-4 py-3">No open times in the next few weeks. Please call or WhatsApp us and we'll fit you in.</p>;
  const day = days.find((d) => d.date === date);
  const scroll = (dir: number) => strip.current?.scrollBy({ left: dir * 240, behavior: "smooth" });

  return (
    <div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => scroll(-1)} className="chip hidden w-11 shrink-0 sm:flex" aria-label="Earlier dates">‹</button>
        <div ref={strip} className="flex min-w-0 snap-x gap-2 overflow-x-auto pb-2" role="listbox" aria-label="Choose a date">
          {days.map((d) => {
            const n = d.slots.length;
            const on = d.date === date;
            return (
              <button key={d.date} type="button" role="option" aria-selected={on} disabled={!n} onClick={() => setDate(d.date)}
                className={`flex w-[74px] shrink-0 snap-start flex-col items-center rounded-xl border-2 px-1 py-2 text-center transition ${on ? "border-brand bg-brand text-white" : n ? "border-ink/15 bg-white hover:border-brand/60" : "border-transparent bg-ink/5 text-ink/35"}`}>
                <span className="text-xs font-semibold uppercase">{fmtDay(d.date, { weekday: "short" })}</span>
                <span className="text-2xl font-extrabold leading-tight">{fmtDay(d.date, { day: "numeric" })}</span>
                <span className="text-xs">{fmtDay(d.date, { month: "short" })}</span>
                <span className={`mt-1 text-[11px] font-semibold ${on ? "text-citrus" : n ? "text-brand-mid" : ""}`}>{n ? `${n} open` : d.closedReason === "Closed" ? "Closed" : d.closedReason ? "Holiday" : "Full"}</span>
              </button>
            );
          })}
        </div>
        <button type="button" onClick={() => scroll(1)} className="chip hidden w-11 shrink-0 sm:flex" aria-label="Later dates">›</button>
      </div>
      {day && (
        <div className="mt-4">
          <p className="label">Start time on {fmtDay(day.date)}</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5" role="listbox" aria-label="Choose a start time">
            {day.slots.map((s) => {
              const on = value?.start === s.start;
              return (
                <button key={s.start} type="button" role="option" aria-selected={on} onClick={() => onChange(s)} className={`chip whitespace-nowrap ${on ? "chip-on" : ""}`}>
                  {fmtTime(s.start, timezone)}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
