/** @type {import('next').NextConfig} */
const isExport = process.env.STATIC_EXPORT === "1";
const nextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  ...(isExport ? { output: "export", images: { unoptimized: true } } : {}),
  // Used only to build the shareable preview (see scripts/make-preview.mjs)
  ...(process.env.PREVIEW_ASSET_PREFIX ? { assetPrefix: process.env.PREVIEW_ASSET_PREFIX } : {}),
};
export default nextConfig;
