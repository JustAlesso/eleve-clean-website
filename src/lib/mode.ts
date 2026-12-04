// "live" once Supabase keys are set (see README); otherwise "demo" with sample data in the browser.
// SUPABASE_PUBLIC_URL / SUPABASE_PUBLIC_KEY are filled in at build time by next.config from whichever names Vercel has.
export const LIVE = Boolean(process.env.SUPABASE_PUBLIC_URL && process.env.SUPABASE_PUBLIC_KEY);
