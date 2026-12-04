// Finds open appointment times. Pure functions, no database: the same rules
// run in the browser (to show slots) and on the server (to double-check before
// saving). The database also refuses overlapping jobs as a final safety net.
import type { Booking, Schedule, Slot } from "./data/types";
import { zonedToUtc, dateKey, weekday, addDays } from "./time";

const MIN = 60_000;
const active = (b: Pick<Booking, "status">) => b.status === "requested" || b.status === "confirmed";
const overlaps = (a0: number, a1: number, b0: number, b1: number) => a0 < b1 && b0 < a1;

export type DayInfo = { date: string; closedReason: string | null };

export function dayInfo(date: string, s: Schedule): DayInfo {
  const h = s.holidays.find((x) => x.date === date);
  if (h) return { date, closedReason: h.label || "Holiday" };
  if (!s.hours[weekday(date)]) return { date, closedReason: "Closed" };
  return { date, closedReason: null };
}

/**
 * Open start times on one date for a job of `minutes` length.
 * Each slot names the crew that would do it.
 */
export function slotsForDay(
  date: string,
  minutes: number,
  s: Schedule,
  bookings: Pick<Booking, "start" | "blockEnd" | "crew" | "status" | "id">[],
  now: Date = new Date(),
  ignoreBookingId?: string,
): Slot[] {
  if (dayInfo(date, s).closedReason) return [];
  const hours = s.hours[weekday(date)]!;
  const open = zonedToUtc(date, hours.open, s.timezone).getTime();
  const close = zonedToUtc(date, hours.close, s.timezone).getTime();
  const earliest = now.getTime() + s.leadHours * 60 * MIN;
  const latest = zonedToUtc(addDays(dateKey(now, s.timezone), s.maxDaysAhead), "23:59", s.timezone).getTime();
  const busy = bookings.filter((b) => active(b) && b.id !== ignoreBookingId).map((b) => ({ crew: b.crew, a: Date.parse(b.start), z: Date.parse(b.blockEnd) }));
  const blocked = s.blocked.map((b) => ({ a: Date.parse(b.start), z: Date.parse(b.end) }));
  const out: Slot[] = [];
  for (let t = open; t + minutes * MIN <= close; t += s.slotMinutes * MIN) {
    if (t < earliest || t > latest) continue;
    const end = t + minutes * MIN;
    const blockEnd = end + s.bufferMinutes * MIN;
    if (blocked.some((b) => overlaps(t, end, b.a, b.z))) continue;
    for (let crew = 1; crew <= Math.max(1, s.crews); crew++) {
      // a crew is free if this job (plus its buffer) doesn't touch any of its jobs (plus their buffers)
      const clash = busy.some((b) => b.crew === crew && overlaps(t, blockEnd, b.a, b.z));
      if (!clash) {
        out.push({ start: new Date(t).toISOString(), end: new Date(end).toISOString(), crew });
        break;
      }
    }
  }
  return out;
}

/** The next `count` dates (from tomorrow) with their number of open slots */
export function upcomingDays(minutes: number, s: Schedule, bookings: Parameters<typeof slotsForDay>[3], now = new Date(), count = 21) {
  const today = dateKey(now, s.timezone);
  const days: { date: string; slots: Slot[]; closedReason: string | null }[] = [];
  for (let i = 0; i <= s.maxDaysAhead && days.length < count; i++) {
    const date = addDays(today, i);
    const info = dayInfo(date, s);
    const slots = info.closedReason ? [] : slotsForDay(date, minutes, s, bookings, now);
    if (i === 0 && slots.length === 0) continue; // don't show today unless bookable
    days.push({ date, slots, closedReason: info.closedReason });
  }
  return days;
}

/** Is this exact slot still free? Used right before saving. */
export function checkSlot(startIso: string, minutes: number, s: Schedule, bookings: Parameters<typeof slotsForDay>[3], now = new Date(), ignoreBookingId?: string): Slot | null {
  const date = dateKey(new Date(startIso), s.timezone);
  return slotsForDay(date, minutes, s, bookings, now, ignoreBookingId).find((x) => x.start === new Date(startIso).toISOString()) ?? null;
}

/** Can the customer still change this booking themselves? */
export function canSelfManage(b: Pick<Booking, "start" | "status">, s: Schedule, now = new Date()) {
  return active(b) && Date.parse(b.start) - now.getTime() >= s.cancelHours * 60 * MIN;
}
