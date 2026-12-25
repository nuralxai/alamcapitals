import type { Metadata } from "next";
import Link from "next/link";
import Hero from "@/components/Hero";

export const metadata: Metadata = { title: "Page not found", description: "The page you were looking for does not exist or has moved." };

export default function NotFound() {
  return (
    <Hero scene="lotus" title="Page not found" full>
      <p>The page you were looking for doesn&rsquo;t exist or has moved.</p>
      <div className="actions"><Link className="btn" href="/">Go to Home</Link><Link className="btn secondary" href="/contact-us">Contact Us</Link></div>
    </Hero>
  );
}
