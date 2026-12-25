import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Motion from "@/components/Motion";
import { WhatsAppButton } from "@/components/WhatsApp";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PolicyDialogs from "@/components/PolicyDialogs";
import { site } from "@/lib/content";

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
  robots: process.env.NOINDEX === "1" ? { index: false, follow: false } : undefined,
};
export const viewport: Viewport = { themeColor: "#04170c" };

/** Company details for search engines, including the logo. */
const organization = {
  "@context": "https://schema.org", "@type": "Organization", name: site.name, url: site.origin, logo: `${site.origin}/logo.png`,
  address: { "@type": "PostalAddress", streetAddress: site.address.slice(0, 2).join(", "), addressLocality: site.address[2], addressRegion: site.address[3], addressCountry: "MY" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
        <a href="#main" className="skip">Skip to main content</a>
        <Motion />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <aside aria-label="Chat"><WhatsAppButton /></aside>
        <PolicyDialogs />
      </body>
    </html>
  );
}
