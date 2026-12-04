import type { EstimateInput, Pricing } from "@/config/pricing";

export type BookingStatus = "requested" | "confirmed" | "completed" | "cancelled";
export type QuoteStatus = "new" | "reviewing" | "sent" | "accepted" | "rejected";

export type Customer = { name: string; email: string; phone: string; street: string; city: string; zip: string; whatsapp: boolean };

export type Booking = {
  id: string;
  ref: string;
  manageToken: string;
  status: BookingStatus;
  createdAt: string;
  start: string; // ISO
  end: string; // ISO
  blockEnd: string; // ISO, end + buffer
  crew: number;
  customer: Customer;
  service: EstimateInput;
  estimate: { low: number; high: number; total: number } | null;
  finalPrice: number | null;
  access: string;
  notes: string;
  adminNotes: string;
  source: "web" | "admin" | "quote";
  quoteId: string | null;
};

export type QuoteRequest = {
  business: string; facilityType: string; street: string; city: string; zip: string; sqft: string; restrooms: string;
  frequency: string; timing: string; requirements: string; contactName: string; email: string; phone: string; inspectionDate: string; whatsapp: boolean;
};

export type Quote = {
  id: string;
  ref: string;
  status: QuoteStatus;
  createdAt: string;
  request: QuoteRequest;
  lines: { label: string; amount: number }[];
  discount: number;
  validUntil: string | null;
  adminNotes: string;
  bookingId: string | null;
};

export type ContactMessage = { id: string; ref: string; createdAt: string; name: string; email: string; phone: string; body: string; callback: boolean; handled: boolean };

export type DayHours = { open: string; close: string } | null; // null = closed

export type Schedule = {
  timezone: string;
  hours: DayHours[]; // index 0 = Sunday
  slotMinutes: number; // spacing between offered start times
  bufferMinutes: number; // travel / reset time after each job
  leadHours: number; // earliest booking = now + leadHours
  maxDaysAhead: number;
  crews: number; // teams that can work at the same time
  holidays: { date: string; label: string }[];
  blocked: { start: string; end: string; label: string }[]; // ISO ranges (time off, etc.)
  cancelHours: number; // free reschedule/cancel up to this many hours before
};

export const defaultSchedule: Schedule = {
  timezone: "America/New_York",
  hours: [null, { open: "08:00", close: "17:00" }, { open: "08:00", close: "17:00" }, { open: "08:00", close: "17:00" }, { open: "08:00", close: "17:00" }, { open: "08:00", close: "17:00" }, { open: "09:00", close: "14:00" }],
  slotMinutes: 30,
  bufferMinutes: 30,
  leadHours: 24,
  maxDaysAhead: 60,
  crews: 1,
  holidays: [
    { date: "2026-12-25", label: "Christmas Day" },
    { date: "2027-01-01", label: "New Year's Day" },
  ],
  blocked: [],
  cancelHours: 48,
};

export type Slot = { start: string; end: string; crew: number };

export type NewBooking = {
  start: string;
  customer: Customer;
  service: EstimateInput;
  access: string;
  notes: string;
};

export type { Pricing };
