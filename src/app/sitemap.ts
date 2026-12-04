import type { MetadataRoute } from "next";
export const dynamic = "force-static";
import { site } from "@/config/site";
import { areas } from "@/config/areas";
const base = site.url;
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "residential/", "commercial/", "pricing/", "about/", "book/", "quote/", "reviews/", "faq/", "contact/", "areas/"];
  return [
    ...pages.map((p) => ({ url: `${base}/${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 })),
    ...areas.map((a) => ({ url: `${base}/areas/${a.slug}/`, changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
