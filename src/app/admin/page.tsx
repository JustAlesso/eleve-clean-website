"use client";
import AdminShell from "@/components/admin/AdminShell";
import { Card, Empty, BookingRow, useLoad, quoteStatus, Badge } from "@/components/admin/ui";
import { adminRepo } from "@/lib/api";
import { dateKey, addDays, fmtDay } from "@/lib/time";
import { money } from "@/config/pricing";

export default function AdminToday() {
  const { data } = useLoad(async () => {
    const r = adminRepo();
    const [bookings, quotes, messages, cfg] = await Promise.all([r.listBookings(), r.listQuotes(), r.listMessages(), r.getConfig()]);
    return { bookings, quotes, messages, tz: cfg.schedule.timezone };
  });
  return (
    <AdminShell title="Today">
      {!data ? <p className="text-muted">Loading…</p> : <Dashboard {...data} />}
    </AdminShell>
  );
}

function Dashboard({ bookings, quotes, messages, tz }: { bookings: import("@/lib/data/types").Booking[]; quotes: import("@/lib/data/types").Quote[]; messages: import("@/lib/data/types").ContactMessage[]; tz: string }) {
  const today = dateKey(new Date(), tz);
  const weekEnd = addDays(today, 7);
  const onDay = (d: string) => bookings.filter((b) => dateKey(new Date(b.start), tz) === d && b.status !== "cancelled").sort((a, b) => a.start.localeCompare(b.start));
  const todays = onDay(today);
  const tomorrow = onDay(addDays(today, 1));
  const toConfirm = bookings.filter((b) => b.status === "requested" && b.start >= new Date().toISOString()).sort((a, b) => a.start.localeCompare(b.start));
  const week = bookings.filter((b) => { const d = dateKey(new Date(b.start), tz); return d >= today && d < weekEnd && b.status !== "cancelled"; });
  const weekValue = week.reduce((s, b) => s + (b.finalPrice ?? b.estimate?.total ?? 0), 0);
  const openQuotes = quotes.filter((q) => q.status === "new" || q.status === "reviewing");
  const openMsgs = messages.filter((m) => !m.handled);
  const stats = [
    { label: "Jobs today", value: String(todays.length), href: "/admin/calendar/" },
    { label: "Need confirming", value: String(toConfirm.length), href: "/admin/bookings/?f=requested", hot: toConfirm.length > 0 },
    { label: "Quotes to review", value: String(openQuotes.length), href: "/admin/quotes/", hot: openQuotes.length > 0 },
    { label: "Next 7 days (est.)", value: money(weekValue), href: "/admin/calendar/" },
  ];
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3"><p className="text-muted">{fmtDay(today)}</p><a href="/admin/new/" className="btn-brand min-h-[40px] px-4 text-sm">+ New booking</a></div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <a key={s.label} href={s.href} className={`rounded-2xl p-4 ${s.hot ? "bg-citrus" : "border border-ink/10 bg-white"}`}>
            <p className="text-sm font-semibold text-ink/70">{s.label}</p>
            <p className="mt-1 font-display text-3xl font-black tabular-nums">{s.value}</p>
          </a>
        ))}
      </div>
      {toConfirm.length > 0 && (
        <Card title="Booking requests to confirm" action={<a href="/admin/bookings/?f=requested" className="text-sm font-semibold text-brand-dark">All</a>}>
          <div className="space-y-2">{toConfirm.slice(0, 5).map((b) => <BookingRow key={b.id} b={b} tz={tz} showDate />)}</div>
        </Card>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Today's jobs">{todays.length ? <div className="space-y-2">{todays.map((b) => <BookingRow key={b.id} b={b} tz={tz} />)}</div> : <Empty>No jobs today.</Empty>}</Card>
        <Card title="Tomorrow">{tomorrow.length ? <div className="space-y-2">{tomorrow.map((b) => <BookingRow key={b.id} b={b} tz={tz} />)}</div> : <Empty>Nothing booked tomorrow.</Empty>}</Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Commercial quote requests" action={<a href="/admin/quotes/" className="text-sm font-semibold text-brand-dark">All</a>}>
          {openQuotes.length ? (
            <div className="space-y-2">{openQuotes.slice(0, 4).map((q) => (
              <a key={q.id} href={`/admin/quote/?id=${q.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 p-3 hover:border-brand">
                <span className="min-w-0"><span className="block truncate font-bold">{q.request.business}</span><span className="block truncate text-sm text-muted">{q.request.facilityType} · {q.request.city}</span></span>
                <Badge {...quoteStatus[q.status]} />
              </a>))}</div>
          ) : <Empty>No quotes waiting.</Empty>}
        </Card>
        <Card title="Messages & callbacks" action={<a href="/admin/messages/" className="text-sm font-semibold text-brand-dark">All</a>}>
          {openMsgs.length ? (
            <div className="space-y-2">{openMsgs.slice(0, 4).map((m) => (
              <a key={m.id} href="/admin/messages/" className="block rounded-xl border border-ink/10 p-3 hover:border-brand">
                <span className="flex justify-between gap-2"><span className="font-bold">{m.name}</span>{m.callback && <Badge label="Call back" cls="bg-citrus text-ink" />}</span>
                <span className="block truncate text-sm text-muted">{m.body}</span>
              </a>))}</div>
          ) : <Empty>All caught up.</Empty>}
        </Card>
      </div>
    </div>
  );
}
