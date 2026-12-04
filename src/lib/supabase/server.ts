// Server-only: full database access for the public website's API routes.
// The service key must never be sent to the browser.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseRepo } from "../data/supabaseRepo";

let cached: SupabaseClient | null = null;
export function serverDb(): SupabaseClient {
  if (cached) return cached;
  const url = process.env.SUPABASE_PUBLIC_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || "").trim();
  if (!url || !key) throw new Error("Supabase is not configured on the server");
  cached = createClient(url, key, { auth: { persistSession: false } });
  return cached;
}
export function serverRepo() {
  return supabaseRepo(serverDb());
}
