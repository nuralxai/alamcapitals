import type { Metadata } from "next";
import { notFound } from "next/navigation";
import picture from "@/components/share-offering.jpg";
import ShareOffering from "@/components/ShareOffering";
import { allocation, offer, offerOpen, percent, site, usd } from "@/lib/content";

const title = `Calling Angel Investors: ${offer.company}, from ${usd(offer.step)}`;
const description = `Investments of ${usd(offer.step)} and multiples of that. ${percent(allocation(offer.step))} allocation per ${usd(offer.step)}, ${percent(offer.dilution)} available for dilution. Subject to legal and regulatory confirmation.`;
const images = [{ url: picture.src, width: picture.width, height: picture.height, type: "image/jpeg", alt: `${offer.company} is calling angel investors: investments of ${usd(offer.step)} and multiples of that, ${percent(allocation(offer.step))} allocation per ${usd(offer.step)}, ${percent(offer.dilution)} available for dilution, ${usd(offer.raise)} total fundraising target.` }];

// Closed, the page is a plain 404 that says nothing about the offering. That is why its picture is not an opengraph-image file.
export const metadata: Metadata = !offerOpen ? {} : {
  title: { absolute: title }, description,
  alternates: { canonical: "/investors" },
  openGraph: { siteName: site.name, type: "website", locale: "en_MY", url: "/investors", title, description, images },
  twitter: { card: "summary_large_image", title, description, images },
};

export default function Invest() {
  if (!offerOpen) notFound();
  return <ShareOffering />;
}
