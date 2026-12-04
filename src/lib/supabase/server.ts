// Server-only: full database access for the public website's API routes.
// The service key must never be sent to the browser.
import { createClient } from "@supabase/supabase-js";
import { supabaseRepo } from "../data/supabaseRepo";
export function serverRepo() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase is not configured on the server");
  return supabaseRepo(createClient(url, key, { auth: { persistSession: false } }));
}
