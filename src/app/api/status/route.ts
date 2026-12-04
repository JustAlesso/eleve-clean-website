// Setup check: says only WHICH settings this deployment can see (yes/no), never their values.
import { NextResponse } from "next/server";
import { LIVE } from "@/lib/mode";
import { emailSettings } from "@/lib/email/send";
import { stripeSettings } from "@/lib/stripe";
import { chatSettings } from "@/lib/chat/assistant";
export const dynamic = "force-dynamic";
const NAMES = [
  "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_ANON_KEY", "SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY",
];
export async function GET() {
  const seen = Object.fromEntries(NAMES.map((n) => [n, Boolean(process.env[n]?.trim())]));
  let database = "not checked";
  try {
    const { serverRepo } = await import("@/lib/supabase/server");
    await serverRepo().getConfig();
    database = "ok";
  } catch (e) {
    database = e instanceof Error && e.message.includes("not configured") ? "missing keys" : "could not connect";
  }
  const e = emailSettings();
  const emails = { RESEND_API_KEY: Boolean(e.key), EMAIL_FROM: Boolean(e.from), OWNER_EMAIL: Boolean(e.owner), CRON_SECRET: Boolean(process.env.CRON_SECRET), on: e.on };
  const st = stripeSettings();
  let paymentsTable = "not checked";
  try {
    const { serverDb } = await import("@/lib/supabase/server");
    const { error } = await serverDb().from("payments").select("id").limit(1);
    paymentsTable = error ? (error.code === "42P01" || /does not exist|schema cache/.test(error.message) ? "missing: run 0004_payments.sql" : "could not read") : "ok";
  } catch { paymentsTable = "could not read"; }
  const payments = { STRIPE_SECRET_KEY: Boolean(st.key), STRIPE_WEBHOOK_SECRET: Boolean(st.webhookSecret), on: st.on, testMode: st.testMode, paymentsTable };
  const c = chatSettings();
  const chat = { ANTHROPIC_API_KEY: c.on, model: c.model };
  return NextResponse.json({ liveModeBuilt: LIVE, settingsSeen: seen, database, emails, payments, chat }, { headers: { "cache-control": "no-store" } });
}
