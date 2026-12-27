import type { Metadata } from "next";
import { notFound } from "next/navigation";
import picture from "@/components/share-offering.jpg";
import ShareOffering, { count, minimum, total } from "@/components/ShareOffering";
import { offer, offerOpen, site, usd } from "@/lib/content";

const title = `${offer.company}: ${usd(offer.price)} / Share, Proposed Share Offering`;
const description = `${minimum} minimum investment. ${count} shares offered for ${offer.equity} proposed equity. ${total} total fundraising target. Subject to legal and regulatory confirmation.`;
const images = [{ url: picture.src, width: picture.width, height: picture.height, type: "image/jpeg", alt: `${offer.company}, proposed share offering: ${usd(offer.price)} per share, ${minimum} minimum investment, ${count} shares offered, ${offer.equity} proposed equity, ${total} total fundraising target.` }];

// Closed, the page is a plain 404 that says nothing about the offering. That is why its picture is not an opengraph-image file.
export const metadata: Metadata = !offerOpen ? {} : {
  title: { absolute: title }, description,
  alternates: { canonical: "/invest" },
  openGraph: { siteName: site.name, type: "website", locale: "en_MY", url: "/invest", title, description, images },
  twitter: { card: "summary_large_image", title, description, images },
  // Reached by its link and from the lower part of the site, not from search.
  robots: { index: false, follow: true },
};

export default function Invest() {
  if (!offerOpen) notFound();
  return <ShareOffering />;
}
