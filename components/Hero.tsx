import type { ReactNode } from "react";
import Lotus from "./Lotus";
import Words from "./Words";

/** Opening scene of every page: a see-through section over the light field. */
export default function Hero({ scene, title, children, full = false }: { scene: string; title: string; children?: ReactNode; full?: boolean }) {
  return (
    <section className={`scene hero${full ? " full" : ""}`} data-scene={scene}>
      {/* Shown when WebGL is unavailable. */}
      <div className="still" aria-hidden="true"><Lotus id={`still-${scene}`} stem="#9fdc8f" /></div>
      <div className="container"><div className="hero-copy">
        <h1 tabIndex={-1}><Words text={title} /></h1>
        {children}
      </div></div>
    </section>
  );
}
