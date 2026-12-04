"use client";
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
let client: SupabaseClient | null = null;
export function browserSupabase() {
  if (!client) client = createBrowserClient(process.env.SUPABASE_PUBLIC_URL!, process.env.SUPABASE_PUBLIC_KEY!);
  return client;
}
