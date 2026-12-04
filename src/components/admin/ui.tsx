"use client";
import { useCallback, useEffect, useState } from "react";
import type { Booking, Quote } from "@/lib/data/types";
import { defaultPricing, money } from "@/config/pricing";
import { fmtTime, fmtDate } from "@/lib/time";

export function useLoad<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const reload = useCallback(() => {
    fn().then(setData).catch((e) => setError(String(e?.message ?? e)));
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { reload(); }, [reload]);
  return { data, error, reload };
}

export const bookingStatus: Record<Booking["status"], { label: string; cls: string }> = {
  requested: { label: "Needs confirming", cls: "bg-citrus text-ink" },
  confirmed: { label: "Confirmed", cls: "bg-brand text-white" },
  completed: { label: "Completed", cls: "bg-ink/10 text-ink" },
  cancelled: { label: "Cancelled", cls: "bg-red-100 text-red-800" },
};
export const quoteStatus: Record<Quote["status"], { label: string; cls: string }> = {
  new: { label: "New", cls: "bg-citrus text-ink" },
  reviewing: { label: "Reviewing", cls: "bg-sky-100 text-sky-900" },
  sent: { label: "Quote sent", cls: "bg-brand-light text-brand-dark" },
  accepted: { label: "Accepted", cls: "bg-brand text-white" },
  rejected: { label: "Declined", cls: "bg-ink/10 text-ink" },
};
export const Badge = ({ label, cls }: { label: string; cls: string }) => <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold ${cls}`}>{label}</span>;

export const typeName = (id: string) => defaultPricing.cleaningTypes.find((t) => t.id === id)?.name ?? id;
export const priceText = (b: Booking) => (b.finalPrice != null ? money(b.finalPrice) : b.estimate ? `${money(b.estimate.low)}–${money(b.estimate.high)}` : "Quote");

export function BookingRow({ b, tz, showDate = false }: { b: Booking; tz: string; showDate?: boolean }) {
  const st = bookingStatus[b.status];
  return (
    <a href={`/admin/booking/?id=${b.id}`} className="grid grid-cols-[72px_minmax(0,1fr)] gap-3 rounded-xl border border-ink/10 bg-white p-3 hover:border-brand">
      <div className="text-center">
        {showDate && <p className="whitespace-nowrap text-xs font-semibold text-muted">{fmtDate(b.start, tz)}</p>}
        <p className="whitespace-nowrap text-[15px] font-extrabold tabular-nums">{fmtTime(b.start, tz)}</p>
        <p className="whitespace-nowrap text-xs text-muted tabular-nums">to {fmtTime(b.end, tz)}</p>
      </div>
      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate font-bold">{b.customer.name}</p>
          <span className="shrink-0 whitespace-nowrap text-sm font-semibold tabular-nums">{priceText(b)}</span>
        </div>
        <p className="truncate text-sm text-muted">{b.source === "quote" ? "Commercial" : typeName(b.service.type)} · {b.customer.city} · Crew {b.crew}</p>
        <div className="mt-1"><Badge {...st} /></div>
      </div>
    </a>
  );
}

export const Card = ({ title, action, children, className = "" }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) => (
  <section className={`rounded-2xl border border-ink/10 bg-white p-4 sm:p-5 ${className}`}>
    {(title || action) && <div className="mb-3 flex items-center justify-between gap-3"><h2 className="font-display text-lg font-extrabold">{title}</h2>{action}</div>}
    {children}
  </section>
);

export const Empty = ({ children }: { children: React.ReactNode }) => <p className="rounded-xl bg-ink/[0.03] px-4 py-6 text-center text-muted">{children}</p>;

export function ContactButtons({ phone, email, name }: { phone: string; email: string; name: string }) {
  const digits = phone.replace(/\D/g, "");
  const wa = digits.length === 10 ? "1" + digits : digits;
  return (
    <div className="flex flex-wrap gap-2">
      <a className="btn min-h-[40px] border-2 border-brand px-4 text-sm text-brand-dark" href={`tel:${phone}`}>Call</a>
      <a className="btn min-h-[40px] bg-[#1f9d55] px-4 text-sm text-white" href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hi ${name.split(" ")[0]}, `)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
      {email && <a className="btn min-h-[40px] border-2 border-ink/20 px-4 text-sm" href={`mailto:${email}`}>Email</a>}
    </div>
  );
}
