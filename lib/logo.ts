// Geometry of the ALAM lotus, measured from the supplied logo artwork (672 x 646 px space).
// The same data draws the SVG mark and the 3D lotus, so both always match the logo.

export type Petal = {
  id: string; base: [number, number]; tip: [number, number];
  /** Offsets either side of the base-to-tip axis, at even steps. */
  l: number[]; r: number[]; from: string; to: string;
  /** Exact outline, fitted to the logo artwork. */
  d: string;
};

const outer = [0, 14.5, 22.6, 29.2, 34.6, 38.8, 41.9, 44, 45.3, 45.7, 45.5, 44.5, 42.9, 40.7, 37.7, 34.1, 29.7, 24.4, 18.4, 11.4, 0];
const inner = [0, 18.7, 28.1, 35.5, 41.5, 46.2, 49.8, 52.3, 53.9, 54.6, 54.5, 53.5, 51.8, 49.3, 45.8, 41.5, 36.3, 30.1, 22.8, 14.3, 0];
const midIn = [0, 23.7, 33.5, 40.6, 46, 50.2, 53.2, 55.3, 56.5, 56.8, 56.2, 54.8, 52.6, 49.5, 45.6, 40.8, 35.2, 28.8, 21.5, 13.4, 0];
const midOut = [0, 18.1, 28.2, 36.4, 42.7, 47.5, 50.9, 52.9, 53.9, 53.9, 53.1, 51.6, 49.4, 46.6, 43, 38.7, 33.6, 27.6, 20.6, 12.7, 0];
const top = [26, 41, 48.5, 54, 58, 61, 63.3, 64.6, 65, 64.3, 63.2, 61.7, 59, 55, 49.5, 44, 38.5, 31, 22, 12, 0];
const neg = (a: number[]) => a.map((x) => -x);

/** Back to front, as layered in the logo. */
export const PETALS: Petal[] = [
  { id: "yellow", base: [332, 299], tip: [332, 90], l: neg(top), r: top, from: "#feed2b", to: "#fdf032",
    d: "M332.0 322.0C225.9 260.8 267.2 147.7 332.0 90.5C376.2 127.0 453.1 247.3 332.0 322.0Z" },
  { id: "green", base: [323, 317], tip: [152, 150], l: neg(midIn), r: midOut, from: "#5bc940", to: "#6ad050",
    d: "M321.5 317.5C198.7 349.3 141.9 192.9 152.3 149.5C251.2 149.2 350.2 230.9 321.5 317.5Z" },
  { id: "orange", base: [341, 317], tip: [515, 151], l: neg(midOut), r: midIn, from: "#ff9a10", to: "#fea92a",
    d: "M342.5 317.0C312.0 223.5 429.8 151.1 515.3 151.0C515.9 230.1 441.1 349.1 342.5 317.0Z" },
  { id: "blue", base: [307, 325], tip: [80, 271], l: neg(inner), r: outer, from: "#1257d8", to: "#2f88ec",
    d: "M307.0 326.0C245.4 387.8 124.0 357.6 80.0 271.5C154.2 227.2 276.0 249.7 307.0 326.0Z" },
  { id: "red", base: [357, 325], tip: [585, 274], l: neg(outer), r: inner, from: "#e2000b", to: "#f9221f",
    d: "M356.7 326.0C388.0 246.0 509.2 236.6 585.3 274.0C549.6 332.2 442.5 402.5 356.7 326.0Z" },
];

/** Darker tones where two petals overlap: [lower, upper, colour]. */
export const OVERLAPS: [string, string, string][] = [
  ["yellow", "green", "#3bad17"], ["yellow", "orange", "#ff9201"], ["green", "blue", "#037d4e"], ["orange", "red", "#f43103"],
];

/** Seeds above each petal: centre, half-length, half-width, angle in degrees. */
export const DOTS: { id: string; c: [number, number]; a: number; b: number; ang: number; fill: string }[] = [
  { id: "yellow", c: [332, 51], a: 28, b: 14.5, ang: 90, fill: "#fdf032" },
  { id: "green", c: [118, 118], a: 28, b: 16, ang: 42, fill: "#60cd4c" },
  { id: "orange", c: [552, 124], a: 28, b: 16, ang: -43, fill: "#fca11c" },
  { id: "blue", c: [49, 270], a: 23, b: 12.5, ang: 3, fill: "#1f65de" },
  { id: "red", c: [617, 270], a: 23, b: 12.5, ang: -3, fill: "#fc1c1c" },
];

/** The "A" beneath the petals: two edges per ribbon, same number of points. */
type Edge = [number, number][];
const legA: Edge = [[332, 309], [321, 333], [299, 366], [278, 395], [255, 415], [219, 448], [188, 474], [152, 500], [110, 515.5]];
const legB: Edge = [[332, 311], [327, 330], [314, 362], [297, 391], [274, 423], [240, 456], [205, 483], [160, 506], [110, 516.5]];
const mir = (e: Edge): Edge => e.map(([x, y]) => [665 - x, y]);
export const RIBBONS: [Edge, Edge][] = [
  [legA, legB], [mir(legA), mir(legB)],
  [[[152, 477], [175, 453], [210, 431], [255, 414], [297, 406.5], [332, 404], [368, 406.5], [410, 413.5], [455, 431], [490, 453], [516, 481]],
   [[152, 477], [178, 454], [212, 435], [255, 420], [297, 412.5], [332, 411], [368, 412.5], [410, 420], [453, 436], [487, 456], [516, 481]]],
];

const f = (n: number) => n.toFixed(1);
/** Smooth open path through points (Catmull-Rom to cubic). */
function smooth(p: [number, number][], move: boolean) {
  let d = `${move ? "M" : "L"}${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] ?? p[i], b = p[i], c = p[i + 1], e = p[i + 2] ?? c;
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d;
}
export const ribbonPath = ([a, b]: [Edge, Edge]) => `${smooth(a, true)}${smooth([...b].reverse(), false)}Z`;
/** Visible part of a petal behind the overlaps, as an SVG clip shape: petals end cleanly above the stem. */
export const PETAL_CLIP: Record<string, string> = {
  yellow: "M0 0H672V299H0Z",
  green: "M0 0H672V330H321.5V317.5L295.6 287L280 330H0Z",
  orange: "M0 0H672V330H384L369 287L342.5 317V330H0Z",
};

/** "alam" lettering. */
export const WORDMARK = "M182.8 599.6C185.4 598.3 189.2 595.6 191.2 593.6C195.9 589.1 195.6 589 196.5 595.5C197 600 197.5 601 199.1 601.0C200.9 601 201 600.1 201.1 585.8C201.3 546.1 201.3 545.5 199.1 545.2C197.5 544.9 197 545.6 196.5 549.4L195.8 553.8L189.9 549.2C176.3 538.7 156.2 543.8 145.1 560.5C141.4 566.2 141.2 581.4 144.9 587.5C153.4 601.7 169 606.6 182.8 599.6ZM349.1 599.6C352.1 598.2 356.1 595.5 358 593.5L361.4 590.0L362.7 593.1C363.4 594.8 364 597.3 364 598.6C364 600.3 364.6 601 366 601.0C367.9 601 368 600.3 368.2 582.0C368.7 543.6 368.8 545.5 366.3 545.2C364.4 544.9 364 545.5 363.4 548.9C362.6 553.8 363 553.8 357.6 549.6C339.2 535.6 310.7 548.6 309.2 571.6C307.7 594.8 328.5 609.4 349.1 599.6ZM266.8 600.2C267 599.5 266.3 599 265.1 599.0C264 599 261.8 597.9 260.3 596.6C257.5 594.2 257.5 594.2 257.2 552.1C257 518.9 256.7 510 255.7 510.0C252.1 510 252 511.7 252 553.9C252 595.3 252 595.3 254.6 598.7C257.3 602.3 265.7 603.4 266.8 600.2ZM428.3 584.2C429 564.4 430.4 558.3 435.9 552.9C444.2 544.6 457 547.6 462.4 559.0C464.3 563.1 464.5 565.3 464.4 582.2C464.4 601 464.4 601 466.7 601.0C469 601 469 600.9 469 586.8C469 560.4 472.8 551.2 484.7 549.0C491.8 547.8 503 552.3 503 556.4C503 557 503.8 558.9 504.7 560.5C506.1 563 506.4 566.6 506.4 582.2C506.5 601 506.5 601 508.8 601.0C512.7 601 511.8 563.2 507.8 555.0C503.5 546.3 500.4 544.5 489.5 544.5C479.6 544.5 477.6 545.4 470.6 552.6C466.6 556.8 466.9 556.8 464.6 552.5C460.4 544.8 444.9 541.4 437.5 546.5C429.6 552.1 429 552.3 429 549.0C429 545.5 427.7 544.5 426 546.5C424.7 548.1 422.4 598.3 423.6 600.1C423.9 600.6 424.9 601 425.9 601.0C427.5 601 427.8 599.5 428.3 584.2ZM332 596.6C313.9 591.8 308 569.6 321.2 556.1C333.4 543.6 355.8 547.9 361.5 563.9C368.3 583.1 351.4 601.8 332 596.6ZM162.5 595.8C153.7 592.6 147 582.8 147 573.1C147.1 547.7 182.4 539.6 194.1 562.2C196.4 566.7 196.7 578.4 194.6 583.3C190.3 593.6 174.1 599.9 162.5 595.8Z";
