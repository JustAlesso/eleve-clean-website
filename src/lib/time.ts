// Time-zone helpers. All business times are in the business's own zone
// (America/New_York), whatever zone the visitor's phone is in.

const parts = (d: Date, tz: string) => {
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", weekday: "short",
  }).formatToParts(d);
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return { y: +g("year"), m: +g("month"), d: +g("day"), h: +g("hour"), min: +g("minute"), s: +g("second"), wd: g("weekday") };
};

function offsetMin(d: Date, tz: string) {
  const q = parts(d, tz);
  const asUtc = Date.UTC(q.y, q.m - 1, q.d, q.h, q.min, q.s);
  return (asUtc - Math.floor(d.getTime() / 1000) * 1000) / 60000;
}

/** "2026-12-08" + "09:30" in tz → the real moment */
export function zonedToUtc(date: string, time: string, tz: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const o1 = offsetMin(new Date(guess), tz);
  let ts = guess - o1 * 60000;
  const o2 = offsetMin(new Date(ts), tz);
  if (o2 !== o1) ts = guess - o2 * 60000;
  return new Date(ts);
}

/** The calendar date ("YYYY-MM-DD") of a moment, in tz */
export function dateKey(d: Date, tz: string): string {
  const q = parts(d, tz);
  return `${q.y}-${String(q.m).padStart(2, "0")}-${String(q.d).padStart(2, "0")}`;
}

/** 0 = Sunday … 6 = Saturday, for a "YYYY-MM-DD" date */
export function weekday(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return t.toISOString().slice(0, 10);
}

export const fmtTime = (iso: string | Date, tz: string) =>
  new Date(iso).toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" });
export const fmtDate = (iso: string | Date, tz: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" }) =>
  new Date(iso).toLocaleDateString("en-US", { timeZone: tz, ...opts });
/** Format a "YYYY-MM-DD" date (no time) for display */
export const fmtDay = (date: string, opts: Intl.DateTimeFormatOptions = { weekday: "long", month: "long", day: "numeric" }) =>
  zonedToUtc(date, "12:00", "UTC").toLocaleDateString("en-US", { timeZone: "UTC", ...opts });
