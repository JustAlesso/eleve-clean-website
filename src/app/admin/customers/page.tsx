"use client";
import { useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { Badge, Empty, useLoad } from "@/components/admin/ui";
import { adminRepo } from "@/lib/api";
import { summarize } from "@/lib/customers";
import { money } from "@/config/pricing";
import { fmtDate } from "@/lib/time";

export default function CustomersPage() {
  const { data } = useLoad(async () => { const r = adminRepo(); const [b, q, cfg] = await Promise.all([r.listBookings(), r.listQuotes(), r.getConfig()]); return { list: summarize(b, q), tz: cfg.schedule.timezone }; });
  const [q, setQ] = useState("");
  const list = (data?.list ?? []).filter((c) => !q || `${c.name} ${c.email} ${c.phone} ${c.town}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <AdminShell title="Customers" back="/admin/more/">
      <input className="input mb-4" placeholder="Search customers" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" />
      {!data ? <p className="text-muted">Loading…</p> : list.length ? (
        <div className="space-y-2">{list.map((c) => (
          <a key={c.email} href={`/admin/customer/?email=${encodeURIComponent(c.email)}`} className="flex items-center gap-3 rounded-xl border border-ink/10 bg-white p-3 hover:border-brand">
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{c.name} {c.commercial && <Badge label="Commercial" cls="bg-sky-100 text-sky-900" />}</p>
              <p className="truncate text-sm text-muted">{c.town} · {c.phone}</p>
              <p className="text-xs text-muted">{c.nextVisit ? `Next: ${fmtDate(c.nextVisit, data.tz)}` : c.lastVisit ? `Last: ${fmtDate(c.lastVisit, data.tz)}` : "No visits yet"}</p>
            </div>
            <div className="shrink-0 text-right text-sm"><p className="font-semibold tabular-nums">{money(c.spent)}</p><p className="text-muted">{c.bookings.length} booking{c.bookings.length === 1 ? "" : "s"}</p></div>
          </a>))}</div>
      ) : <Empty>No customers yet.</Empty>}
    </AdminShell>
  );
}
