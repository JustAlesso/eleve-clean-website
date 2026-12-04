import { describe, it, expect } from "vitest";
import { slotsForDay, checkSlot, canSelfManage, upcomingDays } from "../src/lib/scheduling";
import { defaultSchedule, type Schedule } from "../src/lib/data/types";
import { zonedToUtc, dateKey } from "../src/lib/time";
import { estimate, jobMinutes } from "../src/config/pricing";

const tz = "America/New_York";
const s: Schedule = { ...defaultSchedule, holidays: [{ date: "2027-03-10", label: "Test holiday" }] };
const now = zonedToUtc("2027-03-01", "09:00", tz); // a Monday
const book = (id: string, date: string, from: string, to: string, crew = 1, status: "requested" | "confirmed" | "cancelled" = "confirmed") => ({
  id, crew, status, start: zonedToUtc(date, from, tz).toISOString(), blockEnd: new Date(zonedToUtc(date, to, tz).getTime() + s.bufferMinutes * 60000).toISOString(),
});
const times = (slots: { start: string }[]) => slots.map((x) => new Date(x.start).toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }));

describe("time zones", () => {
  it("converts local business time to UTC across DST", () => {
    expect(zonedToUtc("2027-01-15", "08:00", tz).toISOString()).toBe("2027-01-15T13:00:00.000Z");
    expect(zonedToUtc("2027-07-15", "08:00", tz).toISOString()).toBe("2027-07-15T12:00:00.000Z");
    expect(dateKey(new Date("2027-01-16T03:00:00Z"), tz)).toBe("2027-01-15");
  });
});

describe("slots", () => {
  it("offers start times inside working hours that fit the job", () => {
    const t = times(slotsForDay("2027-03-03", 120, s, [], now));
    expect(t[0]).toBe("8:00 AM");
    expect(t.at(-1)).toBe("3:00 PM"); // 3pm + 2h = 5pm close
  });
  it("is closed on Sundays and holidays", () => {
    expect(slotsForDay("2027-03-07", 120, s, [], now)).toEqual([]); // Sunday
    expect(slotsForDay("2027-03-10", 120, s, [], now)).toEqual([]);
  });
  it("respects the lead time", () => {
    const t = times(slotsForDay("2027-03-02", 60, s, [], now)); // tomorrow; must start ≥ 9am
    expect(t[0]).toBe("9:00 AM");
  });
  it("prevents double booking, including the buffer", () => {
    const existing = [book("a", "2027-03-03", "10:00", "12:00")]; // blocks until 12:30
    const t = times(slotsForDay("2027-03-03", 120, s, existing, now));
    expect(t).not.toContain("9:00 AM"); // 9–11 + buffer overlaps 10:00
    expect(t).not.toContain("12:00 PM"); // starts inside buffer
    expect(t).toContain("12:30 PM");
    // a 2h job ending + 30 min buffer must clear 10:00: latest start 7:30 isn't open (8am open)
    expect(t[0]).toBe("12:30 PM");
  });
  it("ignores cancelled bookings and uses a second crew", () => {
    const existing = [book("a", "2027-03-03", "10:00", "12:00", 1, "cancelled")];
    expect(times(slotsForDay("2027-03-03", 120, s, existing, now))).toContain("10:00 AM");
    const two = { ...s, crews: 2 };
    const busy = [book("b", "2027-03-03", "08:00", "16:00", 1)];
    const slots = slotsForDay("2027-03-03", 120, two, busy, now);
    expect(slots[0].crew).toBe(2);
  });
  it("blocked time off removes slots", () => {
    const off = { ...s, blocked: [{ start: zonedToUtc("2027-03-03", "08:00", tz).toISOString(), end: zonedToUtc("2027-03-03", "13:00", tz).toISOString(), label: "Dentist" }] };
    expect(times(slotsForDay("2027-03-03", 60, off, [], now))[0]).toBe("1:00 PM");
  });
  it("checkSlot confirms or rejects an exact time", () => {
    const start = zonedToUtc("2027-03-03", "10:00", tz).toISOString();
    expect(checkSlot(start, 120, s, [], now)).not.toBeNull();
    expect(checkSlot(start, 120, s, [book("a", "2027-03-03", "11:00", "12:00")], now)).toBeNull();
    // rescheduling a booking may reuse its own time
    expect(checkSlot(start, 120, s, [book("a", "2027-03-03", "10:00", "12:00")], now, "a")).not.toBeNull();
  });
  it("upcoming days skip today when nothing is bookable", () => {
    const days = upcomingDays(120, s, [], now, 7);
    expect(days[0].date).toBe("2027-03-02");
    expect(days.find((d) => d.date === "2027-03-07")?.closedReason).toBe("Closed");
  });
  it("self-service changes stop 48 hours before", () => {
    const b = { status: "confirmed" as const, start: zonedToUtc("2027-03-03", "10:00", tz).toISOString() }; // 49h after now
    expect(canSelfManage(b, s, now)).toBe(true);
    expect(canSelfManage(b, s, zonedToUtc("2027-03-02", "09:00", tz))).toBe(false);
  });
});

describe("pricing", () => {
  it("estimates and durations", () => {
    const input = { type: "standard" as const, sizeBand: "m", bedrooms: 3, bathrooms: 2, frequency: "biweekly" as const, extras: ["oven"] };
    const e = estimate(input);
    expect(e.kind).toBe("estimate");
    if (e.kind === "estimate") expect(e.total).toBe(Math.round((110 + 44 + 28 + 35 + 35) * 0.9));
    expect(jobMinutes(input)).toBe(240); // 235 rounded up to 15 min
    expect(estimate({ ...input, type: "post-construction" }).kind).toBe("quote");
  });
});
