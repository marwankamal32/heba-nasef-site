/*
 * The site's public address. Set NEXT_PUBLIC_SITE_URL in Vercel when Heba gets her own domain;
 * links shared on WhatsApp, Google results and the sitemap then all use it.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://heba-nasef.vercel.app").replace(/\/$/, "");
