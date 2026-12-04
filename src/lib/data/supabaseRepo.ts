// Real database storage (Supabase / Postgres). Used by the server API routes
// (with the service key) and by the admin dashboard (signed-in admin user).
import type { SupabaseClient } from "@supabase/supabase-js";
import { defaultPricing } from "@/config/pricing";
import { defaultSchedule, type Booking, type ContactMessage, type Quote } from "./types";
import type { Repo, WriteResult } from "./repo";

type Row = Record<string, unknown>;
const toBooking = (r: Row): Booking => ({
  id: r.id as string, ref: r.ref as string, manageToken: r.manage_token as string, status: r.status as Booking["status"], createdAt: r.created_at as string,
  start: new Date(r.start_at as string).toISOString(), end: new Date(r.end_at as string).toISOString(), blockEnd: new Date(r.block_end_at as string).toISOString(),
  crew: r.crew as number, customer: r.customer as Booking["customer"], service: r.service as Booking["service"], estimate: (r.estimate as Booking["estimate"]) ?? null,
  finalPrice: r.final_price == null ? null : Number(r.final_price), access: (r.access as string) ?? "", notes: (r.notes as string) ?? "", adminNotes: (r.admin_notes as string) ?? "",
  source: r.source as Booking["source"], quoteId: (r.quote_id as string) ?? null,
});
const bookingMap: Record<string, string> = { manageToken: "manage_token", createdAt: "created_at", start: "start_at", end: "end_at", blockEnd: "block_end_at", finalPrice: "final_price", adminNotes: "admin_notes", quoteId: "quote_id" };
const fromBooking = (b: Partial<Booking>) => Object.fromEntries(Object.entries(b).map(([k, v]) => [bookingMap[k] ?? k, v]));

const toQuote = (r: Row): Quote => ({
  id: r.id as string, ref: r.ref as string, status: r.status as Quote["status"], createdAt: r.created_at as string, request: r.request as Quote["request"],
  lines: (r.lines as Quote["lines"]) ?? [], discount: Number(r.discount ?? 0), validUntil: (r.valid_until as string) ?? null, adminNotes: (r.admin_notes as string) ?? "", bookingId: (r.booking_id as string) ?? null,
});
const quoteMap: Record<string, string> = { createdAt: "created_at", validUntil: "valid_until", adminNotes: "admin_notes", bookingId: "booking_id" };
const fromQuote = (q: Partial<Quote>) => Object.fromEntries(Object.entries(q).map(([k, v]) => [quoteMap[k] ?? k, v]));
const toMessage = (r: Row): ContactMessage => ({ id: r.id as string, ref: r.ref as string, createdAt: r.created_at as string, name: r.name as string, email: r.email as string, phone: (r.phone as string) ?? "", body: r.body as string, callback: Boolean(r.callback), handled: Boolean(r.handled) });
const fromMessage = (m: Partial<ContactMessage>) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k === "createdAt" ? "created_at" : k, v]));

const must = <T,>(res: { data: T; error: { message: string } | null }) => {
  if (res.error) throw new Error(res.error.message);
  return res.data;
};
// 23P01 = the database's "no_double_booking" rule refused an overlap
const write = (res: { error: { code?: string; message: string } | null }): WriteResult => {
  if (res.error?.code === "23P01") return "conflict";
  if (res.error) throw new Error(res.error.message);
  return "ok";
};

export function supabaseRepo(db: SupabaseClient): Repo {
  return {
    async getConfig() {
      const rows = must(await db.from("settings").select("key,value")) as Row[];
      const get = (k: string) => rows.find((r) => r.key === k)?.value;
      return { pricing: { ...defaultPricing, ...(get("pricing") as object) }, schedule: { ...defaultSchedule, ...(get("schedule") as object) } };
    },
    async saveConfig(key: string, value: unknown) {
      must(await db.from("settings").upsert({ key, value, updated_at: new Date().toISOString() }));
    },
    async bookingsBetween(a, z) {
      return (must(await db.from("bookings").select("*").lt("start_at", z).gt("block_end_at", a).order("start_at")) as Row[]).map(toBooking);
    },
    async listBookings() {
      return (must(await db.from("bookings").select("*").order("start_at").limit(2000)) as Row[]).map(toBooking);
    },
    async getBooking(id) {
      const r = must(await db.from("bookings").select("*").eq("id", id).maybeSingle()) as Row | null;
      return r ? toBooking(r) : null;
    },
    async findBookingByRef(ref) {
      const r = must(await db.from("bookings").select("*").eq("ref", ref).maybeSingle()) as Row | null;
      return r ? toBooking(r) : null;
    },
    async insertBooking(b) { return write(await db.from("bookings").insert(fromBooking(b))); },
    async updateBooking(id, patch) { return write(await db.from("bookings").update(fromBooking(patch)).eq("id", id)); },
    async listQuotes() { return (must(await db.from("quotes").select("*").order("created_at", { ascending: false }).limit(1000)) as Row[]).map(toQuote); },
    async getQuote(id) { const r = must(await db.from("quotes").select("*").eq("id", id).maybeSingle()) as Row | null; return r ? toQuote(r) : null; },
    async insertQuote(q) { must(await db.from("quotes").insert(fromQuote(q))); },
    async updateQuote(id, patch) { must(await db.from("quotes").update(fromQuote(patch)).eq("id", id)); },
    async listMessages() { return (must(await db.from("messages").select("*").order("created_at", { ascending: false }).limit(1000)) as Row[]).map(toMessage); },
    async insertMessage(m) { must(await db.from("messages").insert(fromMessage(m))); },
    async updateMessage(id, patch) { must(await db.from("messages").update(fromMessage(patch)).eq("id", id)); },
  };
}
