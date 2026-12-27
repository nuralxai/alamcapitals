import Link from "next/link";
import Lotus from "@/components/Lotus";
import TowerLights from "@/components/TowerLights";
import { WhatsAppCta } from "@/components/WhatsApp";
import { offerOpen, site } from "@/lib/content";

export default function Footer() {
  return (
    <footer className="footer">
      <TowerLights />
      <div className="container footer-grid">
        <div>
          <Lotus id="foot" word stem="#f4faef" className="foot-logo" />
          <h2>{site.name}</h2>
          <p className="strap">{site.strapline}</p>
          <p>{site.summary}</p>
        </div>
        <nav aria-label="Quick links">
          <h2>Quick Links</h2>
          <ul>{site.nav.map((n) => <li key={n.href}><Link href={n.href}>{n.label}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Corporate">
          <h2>Corporate</h2>
          <ul>
            {process.env.NEXT_PUBLIC_CAREERS_URL ? <li><a href={process.env.NEXT_PUBLIC_CAREERS_URL}>Careers</a></li> : null}
            <li><Link href="/contact-us">Partnerships</Link></li>
            <li><Link href="/products#dengue">Research &amp; Innovation</Link></li>
            {offerOpen ? <li><Link href="/investors">Proposed Share Offering</Link></li> : null}
            <li><a href="/contact-us#privacy">Privacy Policy</a></li>
            <li><a href="/contact-us#terms">Terms of Use</a></li>
          </ul>
        </nav>
        <div className="foot-hq">
          <h2>Corporate Headquarters</h2>
          <address>{site.address.map((l) => <span key={l}>{l}</span>)}</address>
          <p><WhatsAppCta plain /></p>
        </div>
      </div>
      <div className="container copyright">© 2026 {site.name}. All rights reserved. <button type="button" className="linkbtn" data-motion-toggle hidden>Pause animation</button></div>
    </footer>
  );
}
