// Server-only: sends email through Resend (resend.com) when it is set up, and
// records every attempt. With no RESEND_API_KEY / EMAIL_FROM, nothing is sent
// and the attempt is logged as "off", so the site works the same without it.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Booking } from "@/lib/data/types";
import type { Email } from "./templates";

export const emailSettings = () => {
  const key = (process.env.RESEND_API_KEY || "").trim();
  const from = (process.env.EMAIL_FROM || "").trim(); // e.g. ÉLEVÉ Clean & Co. <hello@eleveclean.com>
  const owner = (process.env.OWNER_EMAIL || "").trim(); // where new-booking alerts go
  const replyTo = (process.env.EMAIL_REPLY_TO || owner || "").trim();
  return { key, from, owner, replyTo, on: Boolean(key && from) };
};

/** The public address of the site, for links inside emails. */
export function siteBase(req?: Request) {
  const env = process.env.NEXT_PUBLIC_SITE_URL;
  if (env && !env.includes("example.com")) return env.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (req) return new URL(req.url).origin;
  return "";
}

export type SendResult = "sent" | "off" | "no_address" | "failed";

export async function sendEmail(db: SupabaseClient | null, to: string, email: Email, meta: { kind: string; bookingId?: string | null }): Promise<SendResult> {
  const s = emailSettings();
  let status: SendResult = "sent";
  let error = "";
  if (!to) status = "no_address";
  else if (!s.on) status = "off";
  else {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${s.key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: s.from, to: [to], subject: email.subject, html: email.html, text: email.text, ...(s.replyTo ? { reply_to: s.replyTo } : {}) }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) { status = "failed"; error = `${res.status} ${(await res.text()).slice(0, 300)}`; }
    } catch (e) {
      status = "failed";
      error = e instanceof Error ? e.message.slice(0, 300) : "unknown";
    }
  }
  if (db) {
    try {
      await db.from("email_log").insert({ booking_id: meta.bookingId ?? null, kind: meta.kind, recipient: to, subject: email.subject.slice(0, 300), status, error });
    } catch { /* logging must never break a booking */ }
  }
  if (status === "failed") console.error("email failed", meta.kind, error);
  return status;
}

/** Email the customer about their booking (skipped quietly if they gave no email). */
export const toCustomer = (db: SupabaseClient | null, b: Booking, email: Email, kind: string) => sendEmail(db, b.customer.email, email, { kind, bookingId: b.id });
