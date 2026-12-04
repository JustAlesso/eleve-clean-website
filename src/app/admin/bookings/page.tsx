"use client";
import { useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { BookingRow, Empty, useLoad } from "@/components/admin/ui";
import { adminRepo } from "@/lib/api";

const filters = [
  { id: "upcoming", label: "Upcoming" },
  { id: "requested", label: "Need confirming" },
  { id: "past", label: "Past" },
  { id: "cancelled", label: "Cancelled" },
] as const;

export default function BookingsPage() {
  const { data } = useLoad(async () => { const r = adminRepo(); const [bookings, cfg] = await Promise.all([r.listBookings(), r.getConfig()]); return { bookings, tz: cfg.schedule.timezone }; });
  const [f, setF] = useState<(typeof filters)[number]["id"]>("upcoming");
  const [q, setQ] = useState("");
  useEffect(() => { const p = new URLSearchParams(location.search).get("f"); if (p && filters.some((x) => x.id === p)) setF(p as typeof f); }, []);
  const now = new Date().toISOString();
  const list = (data?.bookings ?? [])
    .filter((b) => f === "upcoming" ? b.end >= now && b.status !== "cancelled" : f === "requested" ? b.status === "requested" : f === "past" ? b.end < now && b.status !== "cancelled" : b.status === "cancelled")
    .filter((b) => !q || `${b.customer.name} ${b.customer.email} ${b.customer.phone} ${b.ref} ${b.customer.city}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (f === "past" || f === "cancelled" ? b.start.localeCompare(a.start) : a.start.localeCompare(b.start)));
  return (
    <AdminShell title="Bookings">
      <a href="/admin/new/" className="btn-brand mb-3 min-h-[40px] px-4 text-sm">+ New booking (phone or WhatsApp)</a>
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {filters.map((x) => <button key={x.id} onClick={() => setF(x.id)} className={`chip shrink-0 ${f === x.id ? "chip-on" : ""}`}>{x.label}</button>)}
      </div>
      <input className="input mb-4" placeholder="Search name, phone, town or reference" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search bookings" />
      {!data ? <p className="text-muted">Loading…</p> : list.length ? <div className="space-y-2">{list.map((b) => <BookingRow key={b.id} b={b} tz={data.tz} showDate />)}</div> : <Empty>No bookings here.</Empty>}
    </AdminShell>
  );
}
