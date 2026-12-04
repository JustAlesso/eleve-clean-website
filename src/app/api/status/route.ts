// Setup check: says only WHICH settings this deployment can see (yes/no), never their values.
import { NextResponse } from "next/server";
import { LIVE } from "@/lib/mode";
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
  return NextResponse.json({ liveModeBuilt: LIVE, settingsSeen: seen, database }, { headers: { "cache-control": "no-store" } });
}
