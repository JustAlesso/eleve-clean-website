// Business rules for bookings, quotes and messages. Storage-agnostic.
import { estimate, jobMinutes, type EstimateInput } from "@/config/pricing";
import { checkSlot, upcomingDays, canSelfManage } from "../scheduling";
import { zonedToUtc, addDays, dateKey } from "../time";
import { newId, newRef, newToken, type Repo } from "./repo";
import type { Booking, ContactMessage, Customer, NewBooking, Quote, QuoteRequest, Schedule } from "./types";

const MIN = 60_000;
export type Fail = { ok: false; error: string; code?: "slot_taken" | "not_found" | "too_late" | "invalid" };

const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((s || "").trim());
const digits = (s: string) => (s || "").replace(/\D/g, "");

function cleanCustomer(c: Customer, needEmail = true): Customer | null {
  const out = {
    name: String(c?.name ?? "").trim().slice(0, 120),
    email: String(c?.email ?? "").trim().toLowerCase().slice(0, 200),
    phone: String(c?.phone ?? "").trim().slice(0, 40),
    street: String(c?.street ?? "").trim().slice(0, 200),
    city: String(c?.city ?? "").trim().slice(0, 80),
    zip: String(c?.zip ?? "").trim().slice(0, 10),
    whatsapp: Boolean(c?.whatsapp),
  };
  if (!out.name || (needEmail || out.email ? !isEmail(out.email) : false) || digits(out.phone).length < 10 || !out.street || !/^\d{5}$/.test(out.zip)) return null;
  return out;
}

async function bookingsAround(repo: Repo, startIso: string, days = 2) {
  const t = Date.parse(startIso);
  return repo.bookingsBetween(new Date(t - days * 86400_000).toISOString(), new Date(t + days * 86400_000).toISOString());
}

export async function publicConfig(repo: Repo) {
  const { pricing, schedule } = await repo.getConfig();
  // time-off labels are private
  return { pricing, schedule: { ...schedule, blocked: schedule.blocked.map((b) => ({ ...b, label: "" })) } };
}

export async function availability(repo: Repo, service: EstimateInput, now = new Date(), count = 21) {
  const { pricing, schedule } = await repo.getConfig();
  const minutes = jobMinutes(service, pricing);
  const today = dateKey(now, schedule.timezone);
  const bookings = await repo.bookingsBetween(zonedToUtc(today, "00:00", schedule.timezone).toISOString(), zonedToUtc(addDays(today, schedule.maxDaysAhead + 1), "00:00", schedule.timezone).toISOString());
  return { minutes, days: upcomingDays(minutes, schedule, bookings, now, count), timezone: schedule.timezone };
}

export async function createBooking(repo: Repo, input: NewBooking, now = new Date(), source: Booking["source"] = "web", quoteId: string | null = null, overrideMinutes?: number, finalPrice: number | null = null): Promise<{ ok: true; booking: Booking } | Fail> {
  const customer = cleanCustomer(input.customer, source === "web");
  if (!customer) return { ok: false, code: "invalid", error: source === "web" ? "Please check your name, email, phone, address and ZIP code." : "Please check the name, phone (with area code), street address and 5-digit ZIP. Email is optional, but must be valid if given." };
  const { pricing, schedule } = await repo.getConfig();
  const service = input.service;
  const minutes = overrideMinutes ?? jobMinutes(service, pricing);
  const existing = await bookingsAround(repo, input.start);
  // admins may book inside the lead time; customers may not
  const slot = checkSlot(input.start, minutes, source === "web" ? schedule : { ...schedule, leadHours: 0 }, existing, now);
  if (!slot) return { ok: false, code: "slot_taken", error: "Sorry, that time was just taken or is no longer available. Please choose another time." };
  const est = estimate(service, pricing);
  const b: Booking = {
    id: newId(),
    ref: newRef("B"),
    manageToken: newToken(),
    status: source === "web" ? "requested" : "confirmed",
    createdAt: now.toISOString(),
    start: slot.start,
    end: slot.end,
    blockEnd: new Date(Date.parse(slot.end) + schedule.bufferMinutes * MIN).toISOString(),
    crew: slot.crew,
    customer,
    service,
    estimate: source !== "quote" && est.kind === "estimate" ? { low: est.low, high: est.high, total: est.total } : null,
    finalPrice,
    access: String(input.access ?? "").slice(0, 300),
    notes: String(input.notes ?? "").slice(0, 2000),
    adminNotes: "",
    source,
    quoteId,
  };
  const r = await repo.insertBooking(b);
  if (r === "conflict") return { ok: false, code: "slot_taken", error: "Sorry, that time was just taken. Please choose another time." };
  return { ok: true, booking: b };
}

export async function createQuote(repo: Repo, req: QuoteRequest, now = new Date()): Promise<{ ok: true; quote: Quote } | Fail> {
  const r: QuoteRequest = Object.fromEntries(Object.entries(req ?? {}).map(([k, v]) => [k, typeof v === "string" ? v.trim().slice(0, 2000) : Boolean(v)])) as QuoteRequest;
  if (!r.business || !r.street || !/^\d{5}$/.test(r.zip ?? "") || !r.contactName || !isEmail(r.email) || digits(r.phone).length < 10)
    return { ok: false, code: "invalid", error: "Please fill in the required fields." };
  r.email = r.email.toLowerCase();
  const q: Quote = { id: newId(), ref: newRef("Q"), status: "new", createdAt: now.toISOString(), request: r, lines: [], discount: 0, validUntil: null, adminNotes: "", bookingId: null };
  await repo.insertQuote(q);
  return { ok: true, quote: q };
}

export async function createMessage(repo: Repo, m: { name: string; email: string; phone?: string; message: string; callback?: boolean }, now = new Date()): Promise<{ ok: true; message: ContactMessage } | Fail> {
  if (!m?.name?.trim() || !isEmail(m.email) || !m.message?.trim()) return { ok: false, code: "invalid", error: "Please add your name, a valid email and a message." };
  const msg: ContactMessage = { id: newId(), ref: newRef("M"), createdAt: now.toISOString(), name: m.name.trim().slice(0, 120), email: m.email.trim().toLowerCase(), phone: (m.phone ?? "").slice(0, 40), body: m.message.trim().slice(0, 4000), callback: Boolean(m.callback), handled: false };
  await repo.insertMessage(msg);
  return { ok: true, message: msg };
}

// ── Customer self-service (link in confirmation email) ──────────────
async function managed(repo: Repo, ref: string, token: string) {
  const b = await repo.findBookingByRef(String(ref || "").toUpperCase());
  if (!b || !token || b.manageToken !== token) return null;
  return b;
}

export async function manageView(repo: Repo, ref: string, token: string, now = new Date()) {
  const b = await managed(repo, ref, token);
  if (!b) return { ok: false as const, code: "not_found" as const, error: "We couldn't find that booking. Please check your link." };
  const { schedule, pricing } = await repo.getConfig();
  return { ok: true as const, booking: b, canChange: canSelfManage(b, schedule, now), cancelHours: schedule.cancelHours, minutes: jobMinutes(b.service, pricing), timezone: schedule.timezone };
}

export async function manageReschedule(repo: Repo, ref: string, token: string, newStart: string, now = new Date()): Promise<{ ok: true; booking: Booking } | Fail> {
  const b = await managed(repo, ref, token);
  if (!b) return { ok: false, code: "not_found", error: "Booking not found." };
  const { schedule } = await repo.getConfig();
  if (!canSelfManage(b, schedule, now)) return { ok: false, code: "too_late", error: `Changes within ${schedule.cancelHours} hours of your appointment need a quick call or message.` };
  return moveBooking(repo, b, newStart, schedule, now, false);
}

export async function manageCancel(repo: Repo, ref: string, token: string, now = new Date()): Promise<{ ok: true; booking: Booking } | Fail> {
  const b = await managed(repo, ref, token);
  if (!b) return { ok: false, code: "not_found", error: "Booking not found." };
  const { schedule } = await repo.getConfig();
  if (!canSelfManage(b, schedule, now)) return { ok: false, code: "too_late", error: `Cancellations within ${schedule.cancelHours} hours of your appointment need a quick call or message.` };
  await repo.updateBooking(b.id, { status: "cancelled" });
  return { ok: true, booking: { ...b, status: "cancelled" } };
}

async function moveBooking(repo: Repo, b: Booking, newStart: string, schedule: Schedule, now: Date, admin: boolean): Promise<{ ok: true; booking: Booking } | Fail> {
  const minutes = Math.round((Date.parse(b.end) - Date.parse(b.start)) / MIN);
  const existing = await bookingsAround(repo, newStart);
  const slot = checkSlot(newStart, minutes, admin ? { ...schedule, leadHours: 0 } : schedule, existing, now, b.id);
  if (!slot) return { ok: false, code: "slot_taken", error: "That time isn't available. Please choose another." };
  const patch = { start: slot.start, end: slot.end, blockEnd: new Date(Date.parse(slot.end) + schedule.bufferMinutes * MIN).toISOString(), crew: slot.crew };
  const r = await repo.updateBooking(b.id, patch);
  if (r === "conflict") return { ok: false, code: "slot_taken", error: "That time was just taken." };
  return { ok: true, booking: { ...b, ...patch } };
}

// ── Admin actions ────────────────────────────────────────────────
export async function adminReschedule(repo: Repo, id: string, newStart: string, now = new Date()) {
  const b = await repo.getBooking(id);
  if (!b) return { ok: false as const, error: "Booking not found." };
  const { schedule } = await repo.getConfig();
  return moveBooking(repo, b, newStart, schedule, now, true);
}

export async function adminAvailability(repo: Repo, minutes: number, now = new Date(), ignoreId?: string) {
  const { schedule } = await repo.getConfig();
  const today = dateKey(now, schedule.timezone);
  const all = await repo.bookingsBetween(zonedToUtc(today, "00:00", schedule.timezone).toISOString(), zonedToUtc(addDays(today, schedule.maxDaysAhead + 1), "00:00", schedule.timezone).toISOString());
  const bookings = ignoreId ? all.filter((x) => x.id !== ignoreId) : all;
  return upcomingDays(minutes, { ...schedule, leadHours: 0 }, bookings, now, 21);
}

export const quoteTotal = (q: Pick<Quote, "lines" | "discount">) => Math.max(0, q.lines.reduce((s, l) => s + (Number(l.amount) || 0), 0) - (Number(q.discount) || 0));

/** Turn an accepted commercial quote into a booked first visit. */
export async function convertQuote(repo: Repo, quoteId: string, start: string, minutes: number, now = new Date()) {
  const q = await repo.getQuote(quoteId);
  if (!q) return { ok: false as const, error: "Quote not found." };
  const r = q.request;
  const res = await createBooking(
    repo,
    {
      start,
      customer: { name: `${r.contactName} (${r.business})`, email: r.email, phone: r.phone, street: r.street, city: r.city, zip: r.zip, whatsapp: r.whatsapp },
      service: { type: "standard", sizeBand: "m", bedrooms: 1, bathrooms: 1, frequency: "once", extras: [] },
      access: "",
      notes: `Commercial: ${r.facilityType}, ${r.sqft || "?"} sq ft, ${r.restrooms} restrooms, ${r.frequency}. ${r.requirements}`.trim(),
    },
    now,
    "quote",
    q.id,
    minutes,
    quoteTotal(q),
  );
  if (res.ok) await repo.updateQuote(q.id, { status: "accepted", bookingId: res.booking.id });
  return res;
}

// ── Bookings the owner enters (phone, WhatsApp, in person) ──────────
export type AdminBookingInput = NewBooking & { minutes?: number; finalPrice?: number | null; channel?: string };
export async function createAdminBooking(repo: Repo, input: AdminBookingInput, now = new Date()) {
  const minutes = input.minutes && input.minutes >= 30 ? Math.round(input.minutes / 15) * 15 : undefined;
  const price = input.finalPrice != null && Number.isFinite(input.finalPrice) && input.finalPrice >= 0 ? input.finalPrice : null;
  const r = await createBooking(repo, input, now, "admin", null, minutes, price);
  if (r.ok && input.channel) {
    const adminNotes = `Booked by ${input.channel}.`;
    await repo.updateBooking(r.booking.id, { adminNotes });
    return { ok: true as const, booking: { ...r.booking, adminNotes } };
  }
  return r;
}
