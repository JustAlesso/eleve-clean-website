// Demo storage: keeps everything in this browser so the preview works with no
// server. Starts with clearly-labelled sample data. Not used once Supabase is connected.
import { defaultPricing } from "@/config/pricing";
import { defaultSchedule, type Booking, type ContactMessage, type Quote, type Pricing, type Schedule } from "./types";
import type { Repo, WriteResult } from "./repo";
import { newId, newToken } from "./repo";
import { zonedToUtc, addDays, dateKey } from "../time";

type DB = { v: number; bookings: Booking[]; quotes: Quote[]; messages: ContactMessage[]; pricing: Pricing; schedule: Schedule };
const KEY = "eleve-demo-db";
const VERSION = 1;
let memory: DB | null = null;

const MIN = 60_000;
function seed(now = new Date()): DB {
  const tz = defaultSchedule.timezone;
  const today = dateKey(now, tz);
  // next weekdays from today
  const days: string[] = [];
  for (let i = 0; days.length < 6; i++) {
    const d = addDays(today, i);
    const wd = new Date(d + "T12:00:00Z").getUTCDay();
    if (wd >= 1 && wd <= 5) days.push(d);
  }
  const mk = (n: number, date: string, time: string, minutes: number, status: Booking["status"], name: string, town: string, type: Booking["service"]["type"], beds: number, baths: number, freq: Booking["service"]["frequency"], low: number, high: number, total: number): Booking => {
    const start = zonedToUtc(date, time, tz);
    const end = new Date(start.getTime() + minutes * MIN);
    return {
      id: newId(), ref: `B-SAMPL${n}`, manageToken: newToken(), status, createdAt: new Date(now.getTime() - (7 - n) * 86400_000).toISOString(),
      start: start.toISOString(), end: end.toISOString(), blockEnd: new Date(end.getTime() + defaultSchedule.bufferMinutes * MIN).toISOString(), crew: 1,
      customer: { name, email: `${name.split(" ")[0].toLowerCase()}@example.com`, phone: "(610) 555-01" + (20 + n), street: `${100 + n * 7} Sample St`, city: town, zip: "19460", whatsapp: n % 2 === 0 },
      service: { type, sizeBand: "m", bedrooms: beds, bathrooms: baths, frequency: freq, extras: n === 2 ? ["oven", "fridge"] : [] },
      estimate: { low, high, total }, finalPrice: status === "completed" ? total : null, access: n % 2 ? "Lockbox on side door" : "Customer home", notes: n === 3 ? "Two cats, please keep the basement door closed." : "", adminNotes: "", source: "web", quoteId: null,
    };
  };
  const bookings = [
    mk(1, days[0], "09:00", 150, "confirmed", "Sample Customer A", "Phoenixville", "standard", 3, 2, "biweekly", 160, 200, 182),
    mk(2, days[0], "13:00", 210, "confirmed", "Sample Customer B", "Collegeville", "deep", 4, 3, "once", 305, 375, 339),
    mk(3, days[1], "10:00", 135, "requested", "Sample Customer C", "Royersford", "standard", 2, 1, "weekly", 125, 160, 142),
    mk(4, days[2], "08:30", 240, "requested", "Sample Customer D", "Malvern", "move", 3, 2, "once", 280, 345, 312),
    mk(5, days[3], "11:00", 120, "confirmed", "Sample Customer E", "Phoenixville", "standard", 2, 2, "monthly", 140, 175, 157),
  ];
  const quotes: Quote[] = [
    { id: newId(), ref: "Q-SAMPL1", status: "new", createdAt: new Date(now.getTime() - 3600_000 * 5).toISOString(), lines: [], discount: 0, validUntil: null, adminNotes: "", bookingId: null,
      request: { business: "Sample Dental Office", facilityType: "Medical / dental office", street: "200 Sample Ave", city: "Phoenixville", zip: "19460", sqft: "2,800", restrooms: "2", frequency: "2–3 times a week", timing: "After hours", requirements: "Waiting room, 4 operatories, staff kitchen.", contactName: "Sample Contact", email: "office@example.com", phone: "(610) 555-0177", inspectionDate: days[2], whatsapp: false } },
    { id: newId(), ref: "Q-SAMPL2", status: "sent", createdAt: new Date(now.getTime() - 86400_000 * 3).toISOString(), lines: [{ label: "Weekly office cleaning (per visit)", amount: 240 }, { label: "Restroom restocking", amount: 25 }], discount: 15, validUntil: addDays(today, 27), adminNotes: "Walkthrough done.", bookingId: null,
      request: { business: "Sample Fitness Studio", facilityType: "Gym / fitness studio", street: "45 Sample Rd", city: "Oaks", zip: "19456", sqft: "4,000", restrooms: "3", frequency: "Weekly", timing: "Early morning", requirements: "Mats and mirrors.", contactName: "Sample Owner", email: "studio@example.com", phone: "(610) 555-0188", inspectionDate: "", whatsapp: true } },
  ];
  const messages: ContactMessage[] = [
    { id: newId(), ref: "M-SAMPL1", createdAt: new Date(now.getTime() - 3600_000 * 2).toISOString(), name: "Sample Visitor", email: "visitor@example.com", phone: "(610) 555-0199", body: "Do you clean inside windows on the second floor?", callback: true, handled: false },
  ];
  return { v: VERSION, bookings, quotes, messages, pricing: defaultPricing, schedule: defaultSchedule };
}

function load(): DB {
  if (memory) return memory;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const db = JSON.parse(raw) as DB;
      if (db.v === VERSION) return (memory = db);
    }
  } catch {}
  memory = seed();
  save();
  return memory;
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
  } catch {}
}
export function resetDemo() {
  memory = seed();
  save();
}

const clone = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
const active = (b: Booking) => b.status === "requested" || b.status === "confirmed";
const clash = (a: Booking, others: Booking[]) =>
  active(a) && others.some((o) => o.id !== a.id && active(o) && o.crew === a.crew && Date.parse(a.start) < Date.parse(o.blockEnd) && Date.parse(o.start) < Date.parse(a.blockEnd));
const tick = () => new Promise((r) => setTimeout(r, 120));

export const demoRepo: Repo = {
  async getConfig() { await tick(); const db = load(); return clone({ pricing: db.pricing, schedule: db.schedule }); },
  async saveConfig(key: "pricing" | "schedule", value: unknown) { const db = load(); (db as Record<string, unknown>)[key] = clone(value); save(); },
  async bookingsBetween(a, z) { await tick(); return clone(load().bookings.filter((b) => b.start < z && b.blockEnd > a)); },
  async listBookings() { await tick(); return clone(load().bookings); },
  async getBooking(id) { return clone(load().bookings.find((b) => b.id === id) ?? null); },
  async findBookingByRef(ref) { await tick(); return clone(load().bookings.find((b) => b.ref === ref) ?? null); },
  async insertBooking(b): Promise<WriteResult> { const db = load(); if (clash(b, db.bookings)) return "conflict"; db.bookings.push(clone(b)); save(); return "ok"; },
  async updateBooking(id, patch): Promise<WriteResult> {
    const db = load(); const i = db.bookings.findIndex((b) => b.id === id); if (i < 0) return "ok";
    const next = { ...db.bookings[i], ...clone(patch) }; if (clash(next, db.bookings)) return "conflict";
    db.bookings[i] = next; save(); return "ok";
  },
  async listQuotes() { await tick(); return clone(load().quotes); },
  async getQuote(id) { return clone(load().quotes.find((q) => q.id === id) ?? null); },
  async insertQuote(q) { const db = load(); db.quotes.push(clone(q)); save(); },
  async updateQuote(id, patch) { const db = load(); const i = db.quotes.findIndex((q) => q.id === id); if (i >= 0) { db.quotes[i] = { ...db.quotes[i], ...clone(patch) }; save(); } },
  async listMessages() { await tick(); return clone(load().messages); },
  async insertMessage(m) { const db = load(); db.messages.push(clone(m)); save(); },
  async updateMessage(id, patch) { const db = load(); const i = db.messages.findIndex((m) => m.id === id); if (i >= 0) { db.messages[i] = { ...db.messages[i], ...clone(patch) }; save(); } },
};
