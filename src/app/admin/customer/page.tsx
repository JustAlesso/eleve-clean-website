"use client";
import { useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { Badge, BookingRow, Card, ContactButtons, Empty, quoteStatus, useLoad } from "@/components/admin/ui";
import { adminRepo } from "@/lib/api";
import { summarize } from "@/lib/customers";
import { money } from "@/config/pricing";

export default function CustomerPage() {
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => setEmail((new URLSearchParams(location.search).get("email") ?? "").toLowerCase()), []);
  const { data } = useLoad(async () => {
    if (email === null) return null;
    const r = adminRepo();
    const [b, q, cfg] = await Promise.all([r.listBookings(), r.listQuotes(), r.getConfig()]);
    return { c: summarize(b, q).find((x) => x.key === email) ?? null, tz: cfg.schedule.timezone };
  }, [email]);
  const c = data?.c;
  return (
    <AdminShell title="Customer" back="/admin/customers/">
      {!data ? <p className="text-muted">Loading…</p> : !c ? <Empty>Customer not found.</Empty> : (
        <div className="space-y-4">
          <Card>
            <h2 className="font-display text-2xl font-extrabold">{c.name}</h2>
            <p className="text-muted">{[c.email, c.phone, c.town].filter(Boolean).join(" · ")}</p>
            <div className="mt-3"><ContactButtons phone={c.phone} email={c.email} name={c.name} /></div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-brand-light p-3"><p className="text-xs font-semibold text-muted">Bookings</p><p className="text-xl font-extrabold">{c.bookings.length}</p></div>
              <div className="rounded-xl bg-brand-light p-3"><p className="text-xs font-semibold text-muted">Completed value</p><p className="text-xl font-extrabold tabular-nums">{money(c.spent)}</p></div>
              <div className="rounded-xl bg-brand-light p-3"><p className="text-xs font-semibold text-muted">Quotes</p><p className="text-xl font-extrabold">{c.quotes.length}</p></div>
            </div>
          </Card>
          <Card title="Booking history">{c.bookings.length ? <div className="space-y-2">{[...c.bookings].sort((a, b) => b.start.localeCompare(a.start)).map((b) => <BookingRow key={b.id} b={b} tz={data.tz} showDate />)}</div> : <Empty>No bookings.</Empty>}</Card>
          {c.quotes.length > 0 && <Card title="Quotes"><div className="space-y-2">{c.quotes.map((q) => <a key={q.id} href={`/admin/quote/?id=${q.id}`} className="flex justify-between rounded-xl border border-ink/10 p-3"><span>{q.ref} · {q.request.business}</span><Badge {...quoteStatus[q.status]} /></a>)}</div></Card>}
          <p className="text-sm text-muted">Email and WhatsApp message history will appear here once automatic messages are switched on in the next phase.</p>
        </div>
      )}
    </AdminShell>
  );
}
