"use client";
import { useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { BookingRow, Empty, useLoad } from "@/components/admin/ui";
import { adminRepo } from "@/lib/api";
import { addDays, dateKey, fmtDay, weekday } from "@/lib/time";
import { dayInfo } from "@/lib/scheduling";

export default function CalendarPage() {
  const { data } = useLoad(async () => { const r = adminRepo(); const [bookings, cfg] = await Promise.all([r.listBookings(), r.getConfig()]); return { bookings, schedule: cfg.schedule }; });
  const [start, setStart] = useState<string | null>(null);
  useEffect(() => {
    if (data && !start) { const t = dateKey(new Date(), data.schedule.timezone); setStart(addDays(t, -((weekday(t) + 6) % 7))); } // Monday
  }, [data, start]);
  return (
    <AdminShell title="Calendar">
      {!data || !start ? <p className="text-muted">Loading…</p> : (
        <>
          <div className="mb-4 flex items-center justify-between gap-2">
            <button className="chip" onClick={() => setStart(addDays(start, -7))}>‹ Prev</button>
            <p className="text-center font-bold">{fmtDay(start, { month: "short", day: "numeric" })} – {fmtDay(addDays(start, 6), { month: "short", day: "numeric" })}</p>
            <button className="chip" onClick={() => setStart(addDays(start, 7))}>Next ›</button>
          </div>
          <div className="space-y-4">
            {Array.from({ length: 7 }, (_, i) => addDays(start, i)).map((d) => {
              const tz = data.schedule.timezone;
              const list = data.bookings.filter((b) => b.status !== "cancelled" && dateKey(new Date(b.start), tz) === d).sort((a, b) => a.start.localeCompare(b.start));
              const closed = dayInfo(d, data.schedule).closedReason;
              const isToday = d === dateKey(new Date(), tz);
              return (
                <section key={d}>
                  <h2 className={`mb-2 flex items-center gap-2 font-bold ${isToday ? "text-brand" : ""}`}>{fmtDay(d, { weekday: "long", month: "short", day: "numeric" })}{isToday && <span className="rounded-full bg-brand px-2 text-xs text-white">Today</span>}{closed && <span className="text-sm font-normal text-muted">· {closed}</span>}</h2>
                  {list.length ? <div className="space-y-2">{list.map((b) => <BookingRow key={b.id} b={b} tz={tz} />)}</div> : <Empty>{closed ? "Closed" : "No jobs"}</Empty>}
                </section>
              );
            })}
          </div>
        </>
      )}
    </AdminShell>
  );
}
