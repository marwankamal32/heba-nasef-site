import type { Metadata, Viewport } from "next";
import "@fontsource/ibm-plex-sans-arabic/arabic-400.css";
import "@fontsource/ibm-plex-sans/latin-400.css";
import Script from "next/script";
import "./globals.css";
import { SITE_URL } from "@/lib/site";

const title = "Heba Nasef Sultan | Sculptor · هبة ناصف سلطان | نحاتة";
// Both languages, so a search in Arabic finds her as well as one in English.
const description = "Sculptor and visual artist working in clay, wood, bronze patina and scrap metal. نحاتة وفنانة تشكيلية تعمل بالطين والخشب والتبتين البرونزي والخردة المعدنية.";
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  applicationName: "Heba Nasef Sultan",
  authors: [{ name: "Heba Nasef Sultan" }],
  keywords: ["Heba Nasef Sultan", "هبة ناصف سلطان", "sculptor", "نحاتة", "Alexandria", "الإسكندرية", "sculpture", "نحت", "clay", "patina", "scrap metal sculpture"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Heba Nasef Sultan", title: "Heba Nasef Sultan | Sculptor", description, url: "/", locale: "en_US", alternateLocale: ["ar_EG"] },
  twitter: { card: "summary_large_image", title: "Heba Nasef Sultan | Sculptor", description },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#1b1917" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>
        {children}
        {/* Vercel Web Analytics: visitor counts and where they came from. Turn it on in the project's Analytics tab. */}
        {process.env.VERCEL && <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />}
      </body>
    </html>
  );
}
