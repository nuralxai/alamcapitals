import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import ShareOffering from "@/components/ShareOffering";
import { offer, offerOpen } from "@/lib/content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { absolute: `Draft for review: ${offer.company} Proposed Share Offering` },
  description: "Draft for regulatory review. This offering is not open.",
  robots: { index: false, follow: false, noarchive: true },
};

/** The share offering for reviewers, before it opens. Only the address with OFFER_REVIEW_KEY shows it. */
export default async function OfferReview({ params }: { params: Promise<{ key: string }> }) {
  const key = process.env.OFFER_REVIEW_KEY;
  if (!key || key.length < 16 || (await params).key !== key) notFound();
  // Once open, the draft would wrongly say that the offering is closed.
  if (offerOpen) redirect("/investors");
  return <ShareOffering review />;
}
