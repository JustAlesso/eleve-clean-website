import type { MetadataRoute } from "next";
export const dynamic = "force-static";
const base = process.env.NEXT_PUBLIC_SITE_URL || "https://www.example.com";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "residential/", "commercial/", "pricing/", "about/", "book/", "quote/", "reviews/", "faq/", "contact/"].map((p) => ({ url: `${base}/${p}`, changeFrequency: "monthly", priority: p === "" ? 1 : 0.7 }));
}
