"use client";
import { useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { Badge, Empty, quoteStatus, useLoad } from "@/components/admin/ui";
import { adminRepo } from "@/lib/api";
import { quoteTotal } from "@/lib/data/core";
import { money } from "@/config/pricing";
import { fmtDate } from "@/lib/time";
import type { Quote } from "@/lib/data/types";

const filters: { id: string; label: string; match: (q: Quote) => boolean }[] = [
  { id: "open", label: "To do", match: (q) => q.status === "new" || q.status === "reviewing" },
  { id: "sent", label: "Sent", match: (q) => q.status === "sent" },
  { id: "done", label: "Accepted / declined", match: (q) => q.status === "accepted" || q.status === "rejected" },
  { id: "all", label: "All", match: () => true },
];

export default function QuotesPage() {
  const { data } = useLoad(async () => { const r = adminRepo(); const [quotes, cfg] = await Promise.all([r.listQuotes(), r.getConfig()]); return { quotes, tz: cfg.schedule.timezone }; });
  const [f, setF] = useState("open");
  const list = (data?.quotes ?? []).filter(filters.find((x) => x.id === f)!.match).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <AdminShell title="Quotes">
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">{filters.map((x) => <button key={x.id} onClick={() => setF(x.id)} className={`chip shrink-0 ${f === x.id ? "chip-on" : ""}`}>{x.label}</button>)}</div>
      {!data ? <p className="text-muted">Loading…</p> : list.length ? (
        <div className="space-y-2">{list.map((q) => (
          <a key={q.id} href={`/admin/quote/?id=${q.id}`} className="flex items-center gap-3 rounded-xl border border-ink/10 bg-white p-3 hover:border-brand">
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{q.request.business}</p>
              <p className="truncate text-sm text-muted">{q.request.facilityType} · {q.request.sqft || "?"} sq ft · {q.request.frequency}</p>
              <p className="text-xs text-muted">{q.ref} · received {fmtDate(q.createdAt, data.tz)}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1"><Badge {...quoteStatus[q.status]} />{q.lines.length > 0 && <span className="text-sm font-semibold tabular-nums">{money(quoteTotal(q))}</span>}</div>
          </a>))}</div>
      ) : <Empty>Nothing here.</Empty>}
    </AdminShell>
  );
}
