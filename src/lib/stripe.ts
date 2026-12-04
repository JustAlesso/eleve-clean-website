// Server-only: card payments through Stripe Checkout (stripe.com), using plain
// fetch so no extra packages are needed. With no STRIPE_SECRET_KEY, card
// payments are simply hidden on the site.
import { createHmac, timingSafeEqual } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Booking } from "./data/types";
import type { Due, Payment } from "./payments";

export const stripeSettings = () => {
  const key = (process.env.STRIPE_SECRET_KEY || "").trim();
  const webhookSecret = (process.env.STRIPE_WEBHOOK_SECRET || "").trim();
  return { key, webhookSecret, on: key.startsWith("sk_") || key.startsWith("rk_"), testMode: key.startsWith("sk_test_") || key.startsWith("rk_test_") };
};

/** Flattens {a: {b: 1}} into Stripe's form encoding: a[b]=1 */
export function formEncode(obj: Record<string, unknown>, prefix = ""): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === "") continue;
    const key = prefix ? `${prefix}[${k}]` : k;
    if (typeof v === "object") out.push(...formEncode(v as Record<string, unknown>, key));
    else out.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`);
  }
  return out;
}

async function stripe<T>(method: "GET" | "POST", path: string, body?: Record<string, unknown>, idempotencyKey?: string): Promise<T> {
  const { key } = stripeSettings();
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded", ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}) },
    body: body ? formEncode(body).join("&") : undefined,
    signal: AbortSignal.timeout(10000),
  });
  const json = (await res.json()) as T & { error?: { message?: string } };
  if (!res.ok) throw new Error(`Stripe ${res.status}: ${json.error?.message ?? "error"}`);
  return json;
}

export type CheckoutSession = { id: string; url: string | null; status: string; payment_status: string; payment_intent: string | null; amount_total: number | null; metadata: Record<string, string> };

export function checkoutParams(b: Booking, due: Due, paymentId: string, what: string, manageUrl: string) {
  const sep = manageUrl.includes("?") ? "&" : "?";
  return {
    mode: "payment",
    line_items: { 0: { quantity: 1, price_data: { currency: "usd", unit_amount: Math.round(due.amount * 100), product_data: { name: `${due.label}: ${what}`, description: `Booking ${b.ref}` } } } },
    customer_email: b.customer.email || undefined,
    client_reference_id: paymentId,
    metadata: { payment_id: paymentId, booking_id: b.id, booking_ref: b.ref, kind: due.kind },
    payment_intent_data: { description: `${due.label} for booking ${b.ref}`, metadata: { payment_id: paymentId, booking_ref: b.ref } },
    success_url: `${manageUrl}${sep}paid={CHECKOUT_SESSION_ID}`,
    cancel_url: manageUrl,
  };
}

export const createCheckout = (params: Record<string, unknown>, paymentId: string) => stripe<CheckoutSession>("POST", "checkout/sessions", params, paymentId);
export const getCheckout = (id: string) => stripe<CheckoutSession>("GET", `checkout/sessions/${encodeURIComponent(id)}`);

/** Checks the Stripe-Signature header (so nobody can fake a "paid" message). */
export function verifyWebhook(raw: string, header: string, secret: string, now = Date.now(), toleranceSec = 300): boolean {
  if (!secret || !header) return false;
  const parts = header.split(",").map((p) => p.split("=") as [string, string]);
  const t = parts.find(([k]) => k === "t")?.[1];
  const sigs = parts.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!t || !sigs.length || Math.abs(now / 1000 - Number(t)) > toleranceSec) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${raw}`).digest();
  return sigs.some((s) => {
    const got = Buffer.from(s, "hex");
    return got.length === expected.length && timingSafeEqual(got, expected);
  });
}

// ── The payments table ──────────────────────────────────────────
type Row = Record<string, unknown>;
export const toPayment = (r: Row): Payment => ({
  id: r.id as string, createdAt: r.created_at as string, bookingId: r.booking_id as string, kind: r.kind as Payment["kind"], method: r.method as Payment["method"],
  amount: Number(r.amount), status: r.status as Payment["status"], paidAt: (r.paid_at as string) ?? null, note: (r.note as string) ?? "",
});

export async function bookingPayments(db: SupabaseClient, bookingId: string): Promise<Payment[]> {
  const { data, error } = await db.from("payments").select("*").eq("booking_id", bookingId).order("created_at");
  if (error) throw new Error(error.message);
  return (data as Row[]).map(toPayment);
}

/** Marks a checkout as paid. Returns the payment only the FIRST time (so alerts go out once). */
export async function markPaid(db: SupabaseClient, s: CheckoutSession): Promise<Payment | null> {
  if (s.payment_status !== "paid") return null;
  const { data, error } = await db
    .from("payments")
    .update({ status: "paid", paid_at: new Date().toISOString(), stripe_payment_intent: s.payment_intent ?? null })
    .eq("stripe_session_id", s.id)
    .neq("status", "paid")
    .select("*");
  if (error) throw new Error(error.message);
  const row = (data as Row[])[0];
  return row ? toPayment(row) : null;
}
