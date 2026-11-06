import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Search engines read the site, but not the dashboard.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/keystatic", "/api/"] }, sitemap: `${SITE_URL}/sitemap.xml` };
}
