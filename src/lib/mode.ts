// "live" once Supabase keys are set (see README); otherwise "demo" with sample data in the browser.
export const LIVE = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
