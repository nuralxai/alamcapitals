"use client";
import Hero from "@/components/Hero";

/** Shown when a page fails to load. Details stay in the server log. */
export default function PageError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Hero scene="lotus" title="Something went wrong" full>
      <p>This page could not be shown. Please try again in a moment.</p>
      <div className="actions"><button type="button" className="btn" onClick={reset}>Try again</button><a className="btn secondary" href="/">Go to Home</a></div>
    </Hero>
  );
}
