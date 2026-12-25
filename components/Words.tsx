import { Fragment, type CSSProperties } from "react";

/** Splits text into words that CSS can animate one after another. Reads as normal text. */
export default function Words({ text }: { text: string }) {
  const w = text.split(" ");
  return <>{w.map((x, i) => <Fragment key={i}><span className="w"><span style={{ "--i": i } as CSSProperties}>{x}</span></span>{i < w.length - 1 ? " " : ""}</Fragment>)}</>;
}
