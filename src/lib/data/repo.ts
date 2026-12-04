// The low-level storage operations. Two implementations:
//  - demoRepo: this browser's storage (preview / demo mode, sample data)
//  - supabaseRepo: the real database
// Business rules live in core.ts and run the same way on both.
import type { Booking, ContactMessage, Pricing, Quote, Schedule } from "./types";

export type WriteResult = "ok" | "conflict";

export interface Repo {
  getConfig(): Promise<{ pricing: Pricing; schedule: Schedule }>;
  saveConfig(key: "pricing", value: Pricing): Promise<void>;
  saveConfig(key: "schedule", value: Schedule): Promise<void>;
  bookingsBetween(fromIso: string, toIso: string): Promise<Booking[]>;
  listBookings(): Promise<Booking[]>;
  getBooking(id: string): Promise<Booking | null>;
  findBookingByRef(ref: string): Promise<Booking | null>;
  insertBooking(b: Booking): Promise<WriteResult>;
  updateBooking(id: string, patch: Partial<Booking>): Promise<WriteResult>;
  listQuotes(): Promise<Quote[]>;
  getQuote(id: string): Promise<Quote | null>;
  insertQuote(q: Quote): Promise<void>;
  updateQuote(id: string, patch: Partial<Quote>): Promise<void>;
  listMessages(): Promise<ContactMessage[]>;
  insertMessage(m: ContactMessage): Promise<void>;
  updateMessage(id: string, patch: Partial<ContactMessage>): Promise<void>;
}

const rand = (n: number) => {
  const a = new Uint8Array(n);
  globalThis.crypto.getRandomValues(a);
  return a;
};
export const newId = () => globalThis.crypto.randomUUID();
export const newToken = () => Array.from(rand(16), (b) => b.toString(16).padStart(2, "0")).join("");
const ALPH = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const newRef = (prefix: string) => `${prefix}-${Array.from(rand(6), (b) => ALPH[b % ALPH.length]).join("")}`;
