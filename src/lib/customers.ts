import type { Booking, Quote } from "./data/types";
export type CustomerSummary = { key: string; email: string; name: string; phone: string; town: string; bookings: Booking[]; quotes: Quote[]; spent: number; lastVisit: string | null; nextVisit: string | null; commercial: boolean };

/** One customer = one email address, or one phone number for customers booked without an email. */
export const customerKey = (c: { email: string; phone: string }) => (c.email ? c.email.toLowerCase() : "tel:" + c.phone.replace(/\D/g, "").slice(-10));

/** Customers are grouped by email address (or phone) across bookings and quotes. */
export function summarize(bookings: Booking[], quotes: Quote[], now = new Date().toISOString()): CustomerSummary[] {
  const map = new Map<string, CustomerSummary>();
  const get = (email: string, name: string, phone: string, town: string, commercial: boolean) => {
    const k = customerKey({ email, phone });
    if (!map.has(k)) map.set(k, { key: k, email: email.toLowerCase(), name, phone, town, bookings: [], quotes: [], spent: 0, lastVisit: null, nextVisit: null, commercial });
    return map.get(k)!;
  };
  for (const b of bookings) {
    const c = get(b.customer.email, b.customer.name, b.customer.phone, b.customer.city, b.source === "quote");
    c.bookings.push(b);
    if (b.status === "completed") c.spent += b.finalPrice ?? b.estimate?.total ?? 0;
    if (b.status !== "cancelled" && b.start < now && (!c.lastVisit || b.start > c.lastVisit)) c.lastVisit = b.start;
    if ((b.status === "confirmed" || b.status === "requested") && b.start >= now && (!c.nextVisit || b.start < c.nextVisit)) c.nextVisit = b.start;
  }
  for (const q of quotes) get(q.request.email, `${q.request.contactName} (${q.request.business})`, q.request.phone, q.request.city, true).quotes.push(q);
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}
