import type { Metadata, Viewport } from "next";
import "@fontsource/ibm-plex-sans-arabic/arabic-400.css";
import "@fontsource/ibm-plex-sans/latin-400.css";
import "./globals.css";
const description = "Sculptor and visual artist working in clay, wood, bronze patina and scrap metal.";
export const metadata: Metadata = {
  metadataBase: new URL("https://heba-nasef.vercel.app"),
  title: "Heba Nasef Sultan | Sculptor",
  description,
  openGraph: { type: "website", siteName: "Heba Nasef Sultan", title: "Heba Nasef Sultan | Sculptor", description },
  twitter: { card: "summary_large_image" },
  robots: { index: false, follow: false },
}; // Remove robots when Heba approves the launch.
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" dir="ltr"><body>{children}</body></html>;
}
