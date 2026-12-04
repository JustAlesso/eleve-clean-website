"use client";
// What the website and admin dashboard call. In demo mode everything runs in
// the browser on sample data; in live mode public actions go through the
// server and admin actions use the signed-in admin's database access.
import { LIVE } from "./mode";
import * as core from "./data/core";
import { demoRepo, resetDemo } from "./data/demoRepo";
import { supabaseRepo } from "./data/supabaseRepo";
import { browserSupabase } from "./supabase/browser";
import type { Repo } from "./data/repo";
import { manageAvailabilityFor } from "./manageServer";
import type { NewBooking, QuoteRequest } from "./data/types";
import type { EstimateInput } from "@/config/pricing";
import type { PayInfo, Payment } from "./payments";
export type { PayInfo };

async function post<T>(path: string, body: unknown): Promise<T> {
  try {
    const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return (await res.json()) as T;
  } catch {
    return { ok: false, error: "We couldn't reach the server. Please try again, or call or text us." } as T;
  }
}

// ── Public website ─────────────────────────────────────────────
type ManageViewResult = Awaited<ReturnType<typeof core.manageView>> & { payment?: PayInfo };
export const publicApi = {
  config: () => (LIVE ? post<Awaited<ReturnType<typeof core.publicConfig>>>("/api/public", { action: "config" }) : core.publicConfig(demoRepo)),
  availability: (service: EstimateInput) =>
    LIVE ? post<Awaited<ReturnType<typeof core.availability>>>("/api/public", { action: "availability", service }) : core.availability(demoRepo, service),
  book: (b: NewBooking) => (LIVE ? post<Awaited<ReturnType<typeof core.createBooking>>>("/api/public", { action: "book", booking: b }) : core.createBooking(demoRepo, b)),
  quote: (q: QuoteRequest) => (LIVE ? post<Awaited<ReturnType<typeof core.createQuote>>>("/api/public", { action: "quote", quote: q }) : core.createQuote(demoRepo, q)),
  message: (m: Parameters<typeof core.createMessage>[1]) =>
    LIVE ? post<Awaited<ReturnType<typeof core.createMessage>>>("/api/public", { action: "message", message: m }) : core.createMessage(demoRepo, m),
  /** `paid` = the Stripe checkout id when the customer comes back from paying */
  manageView: (ref: string, token: string, paid = "") =>
    LIVE ? post<ManageViewResult>("/api/public", { action: "manageView", ref, token, paid }) : (core.manageView(demoRepo, ref, token) as Promise<ManageViewResult>),
  payStart: (ref: string, token: string) =>
    LIVE ? post<{ ok: true; url: string } | { ok: false; error: string }>("/api/public", { action: "payStart", ref, token }) : Promise.resolve({ ok: false as const, error: "Card payments work on the live site only." }),
  manageAvailability: (ref: string, token: string) =>
    LIVE
      ? post<{ ok: boolean; days?: Awaited<ReturnType<typeof core.adminAvailability>>; error?: string }>("/api/public", { action: "manageAvailability", ref, token })
      : manageAvailabilityDemo(ref, token),
  manageReschedule: (ref: string, token: string, start: string) =>
    LIVE ? post<Awaited<ReturnType<typeof core.manageReschedule>>>("/api/public", { action: "manageReschedule", ref, token, start }) : core.manageReschedule(demoRepo, ref, token, start),
  manageCancel: (ref: string, token: string) =>
    LIVE ? post<Awaited<ReturnType<typeof core.manageCancel>>>("/api/public", { action: "manageCancel", ref, token }) : core.manageCancel(demoRepo, ref, token),
};

const manageAvailabilityDemo = (ref: string, token: string) => manageAvailabilityFor(demoRepo, ref, token);

// ── Admin dashboard ────────────────────────────────────────────
export function adminRepo(): Repo {
  return LIVE ? supabaseRepo(browserSupabase()) : demoRepo;
}

export const DEMO_ADMIN = { email: "owner@demo", password: "demo" };
const DEMO_SESSION = "eleve-demo-admin";

export const adminAuth = {
  async current(): Promise<{ email: string } | null> {
    if (!LIVE) {
      try {
        return sessionStorage.getItem(DEMO_SESSION) ? { email: DEMO_ADMIN.email } : null;
      } catch {
        return null;
      }
    }
    const sb = browserSupabase();
    const { data } = await sb.auth.getUser();
    if (!data.user) return null;
    const { data: row } = await sb.from("admins").select("email").eq("user_id", data.user.id).maybeSingle();
    return row ? { email: data.user.email ?? "" } : null;
  },
  async signIn(email: string, password: string): Promise<string | null> {
    if (!LIVE) {
      if (password !== DEMO_ADMIN.password) return "Wrong password. In the demo the password is: demo";
      try { sessionStorage.setItem(DEMO_SESSION, "1"); } catch {}
      return null;
    }
    const sb = browserSupabase();
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) return "Email or password is incorrect.";
    if (!(await adminAuth.current())) {
      await sb.auth.signOut();
      return "This account is not an admin.";
    }
    return null;
  },
  async signOut() {
    if (!LIVE) {
      try { sessionStorage.removeItem(DEMO_SESSION); } catch {}
      return;
    }
    await browserSupabase().auth.signOut();
  },
  resetDemo,
};

/** After the owner changes a booking, email the customer (live mode only). Returns a short note for the screen. */
export async function adminNotify(bookingId: string, kind: "confirmed" | "rescheduled" | "cancelled" | "payment"): Promise<string> {
  if (!LIVE) return "In the live site the customer would be emailed now.";
  try {
    const { data } = await browserSupabase().auth.getSession();
    const res = await fetch("/api/admin/notify", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session?.access_token ?? ""}` }, body: JSON.stringify({ bookingId, kind }) });
    const r = (await res.json()) as { ok: boolean; status?: string; error?: string };
    if (!r.ok && r.error) return r.error;
    return ({
      sent: "The customer has been emailed.",
      off: "Emails aren't switched on yet, so please let the customer know yourself.",
      no_address: "No email on file, so please let the customer know by phone or text.",
    } as Record<string, string>)[r.status ?? ""] ?? "The email couldn't be sent. Please let the customer know yourself.";
  } catch {
    return "The email couldn't be sent. Please let the customer know yourself.";
  }
}

export type EmailLogRow = { created_at: string; kind: string; recipient: string; status: string };
export async function emailLog(bookingId: string): Promise<EmailLogRow[]> {
  if (!LIVE) return [];
  const { data } = await browserSupabase().from("email_log").select("created_at,kind,recipient,status").eq("booking_id", bookingId).order("created_at", { ascending: false }).limit(20);
  return (data as EmailLogRow[]) ?? [];
}

// ── Payments (admin) ───────────────────────────────────────────
export type AdminPayment = Payment;
export async function adminPayments(bookingId: string): Promise<Payment[]> {
  if (!LIVE) return [];
  const { data, error } = await browserSupabase().from("payments").select("*").eq("booking_id", bookingId).order("created_at");
  if (error) return [];
  return (data as Record<string, unknown>[]).map((r) => ({
    id: r.id as string, createdAt: r.created_at as string, bookingId: r.booking_id as string, kind: r.kind as Payment["kind"], method: r.method as Payment["method"],
    amount: Number(r.amount), status: r.status as Payment["status"], paidAt: (r.paid_at as string) ?? null, note: (r.note as string) ?? "",
  }));
}
export async function recordPayment(bookingId: string, amount: number, method: "cash" | "check" | "other", note: string): Promise<string | null> {
  if (!LIVE) return "Recording payments works on the live site only.";
  if (!(amount > 0)) return "Enter the amount received.";
  const { error } = await browserSupabase().from("payments").insert({ booking_id: bookingId, kind: "manual", method, amount, status: "paid", paid_at: new Date().toISOString(), note: note.slice(0, 200) });
  return error ? (/payments/.test(error.message) && /exist|schema/.test(error.message) ? "The payments table isn't set up yet (run 0004_payments.sql in Supabase)." : "Couldn't save the payment.") : null;
}
export async function removePayment(id: string): Promise<boolean> {
  if (!LIVE) return false;
  const { error } = await browserSupabase().from("payments").delete().eq("id", id);
  return !error;
}
