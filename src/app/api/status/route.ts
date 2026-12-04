// Setup check: says only WHICH settings this deployment can see (yes/no), never their values.
import { NextResponse } from "next/server";
import { LIVE } from "@/lib/mode";
import { emailSettings } from "@/lib/email/send";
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
  return NextResponse.json({ liveModeBuilt: LIVE, settingsSeen: seen, database, emails }, { headers: { "cache-control": "no-store" } });
}
