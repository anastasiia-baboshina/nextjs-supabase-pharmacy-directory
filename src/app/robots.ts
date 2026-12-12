import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/env";

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/search"] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
