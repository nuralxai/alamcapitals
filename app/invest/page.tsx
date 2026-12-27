import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ShareOffering, { count, minimum, total } from "@/components/ShareOffering";
import { offer, offerOpen, usd } from "@/lib/content";

export const metadata: Metadata = {
  title: { absolute: `${offer.company}: ${usd(offer.price)} / Share, Proposed Share Offering` },
  description: `${minimum} minimum investment. ${count} shares offered for ${offer.equity} proposed equity. ${total} total fundraising target. Subject to legal and regulatory confirmation.`,
  alternates: { canonical: "/invest" },
  // Reached by its link and from the lower part of the site, not from search.
  robots: { index: false, follow: true },
};

export default function Invest() {
  if (!offerOpen) notFound();
  return <ShareOffering />;
}
