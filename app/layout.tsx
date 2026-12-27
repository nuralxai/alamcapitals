import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Chrome from "@/components/Chrome";
import Motion from "@/components/Motion";
import { WhatsAppButton } from "@/components/WhatsApp";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PolicyDialogs from "@/components/PolicyDialogs";
import JsonLd from "@/components/JsonLd";
import { site } from "@/lib/content";
import { siteGraph } from "@/lib/seo";

const display = localFont({ src: "./fonts/outfit-latin-wght-normal.woff2", weight: "100 900", variable: "--display", display: "swap" });
const text = localFont({ src: "./fonts/figtree-latin-wght-normal.woff2", weight: "300 900", variable: "--text", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  title: { default: "ALAM CAPITALS LIMITED | Technology. Innovation. Execution. Value.", template: "%s | ALAM CAPITALS LIMITED" },
  description: site.summary,
  applicationName: site.name,
  appleWebApp: { title: "ALAM Capitals" },
  openGraph: { siteName: site.name, type: "website", locale: "en_MY", url: "./" },
  twitter: { card: "summary_large_image" },
  authors: [{ name: site.name, url: site.origin }], creator: site.name, publisher: site.name, category: "technology",
  formatDetection: { telephone: false, email: false, address: false },
  icons: { icon: [{ url: "/favicon.ico?v=3", sizes: "48x48" }, { url: "/icon.svg?v=3", type: "image/svg+xml" }, { url: "/icon-192.png?v=3", sizes: "192x192", type: "image/png" }], apple: "/apple-icon.png?v=3" },
  robots: process.env.NOINDEX === "1" ? { index: false, follow: false } : undefined,
};
export const viewport: Viewport = { themeColor: "#04170c" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <Chrome
          before={<><JsonLd data={siteGraph} /><a href="#main" className="skip">Skip to main content</a><Motion /><Header /></>}
          after={<><Footer /><aside aria-label="Chat"><WhatsAppButton /></aside><PolicyDialogs /></>}
        >{children}</Chrome>
      </body>
    </html>
  );
}
