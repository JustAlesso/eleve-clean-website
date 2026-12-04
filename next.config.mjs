/** @type {import('next').NextConfig} */
const isExport = process.env.STATIC_EXPORT === "1";
// Supabase's own "Connect to Vercel" button and the older manual setup use different names
// for the same two public values. Accept any of them and expose one pair to the app.
const pick = (...names) => names.map((n) => process.env[n]).find((v) => v && v.trim())?.trim() || "";
const nextConfig = {
  reactStrictMode: true,
  env: {
    SUPABASE_PUBLIC_URL: pick("NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_URL"),
    SUPABASE_PUBLIC_KEY: pick("NEXT_PUBLIC_SUPABASE_ANON_KEY", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_ANON_KEY", "SUPABASE_PUBLISHABLE_KEY"),
  },
  trailingSlash: true,
  ...(isExport ? { output: "export", images: { unoptimized: true } } : {}),
  // Used only to build the shareable preview (see scripts/make-preview.mjs)
  ...(process.env.PREVIEW_ASSET_PREFIX ? { assetPrefix: process.env.PREVIEW_ASSET_PREFIX } : {}),
};
export default nextConfig;
