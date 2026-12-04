import type { MetadataRoute } from "next";
export const dynamic = "force-static";
import { site } from "@/config/site";
const base = site.url;
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/admin/" }, sitemap: `${base}/sitemap.xml` };
}
