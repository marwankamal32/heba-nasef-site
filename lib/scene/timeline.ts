export const ss = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Scroll windows for each caption, in story progress 0..1. */
export const SCENES: [number, number][] = [[-1, .066], [.084, .174], [.198, .3], [.324, .402], [.426, .54], [.605, .7], [.765, .85], [.915, 2]];
/** [progress, camera x y z, look x y z]. x is written for Arabic, where the text sits right. */
export const CAMERA: number[][] = [
  [0, -.5, 2.1, 9.4, 1.1, 1.95, 0], [.066, -.3, 2.1, 9, 1.1, 1.95, 0],
  [.096, -.6, 2.9, 11.5, 1.05, 3.1, -2], [.174, -.4, 2.9, 11, 1.05, 3.05, -2],
  [.204, -.7, 2.2, 8.2, 1.15, 2, 0], [.3, -.2, 2.1, 7.5, 1.15, 2, 0],
  [.33, .3, 2.1, 7.4, 1.15, 2, 0], [.402, .6, 2.05, 7.2, 1.15, 2, 0],
  [.432, 0, 2.1, 7.6, 1.1, 2, 0], [.54, .3, 2.05, 7, 1.1, 2, 0],
  [.58, -.5, 2.3, 8.2, 1, 2.05, 0], [.625, -.4, 2.1, 7.4, 1, 2.05, 0], [.7, .3, 2.05, 7, 1, 2.05, 0],
  [.74, .5, 2.3, 8.2, 1, 2.1, 0], [.785, -.4, 2.2, 8, 1, 2.2, 0], [.85, .3, 2.15, 7.6, 1, 2.2, 0],
  [.89, -.5, 2.3, 8.4, 1, 2.1, 0], [.935, -.4, 2.15, 7.8, 1, 2.2, 0], [1, .3, 2.1, 7.2, 1, 2.2, 0],
];
export const SKETCH = (p: number) => ss(.072, .096, p) * (1 - ss(.174, .204, p));
/** The windows in which each work stands fully formed and can be turned by dragging. */
export const HOLDS: [number, number][] = [[.456, .54], [.635, .7], [.79, .85], [.94, 1.01]];
export const isHold = (p: number) => HOLDS.some(([a, b]) => p >= a && p < b);
/** Every work melts back into the same lump of clay, and the next one forms out of it. */
export type Piece = "fish" | "horse" | "ghan" | "scrap";
export const WINDOWS: { name: Piece; from: number; formed: number; melt: number; gone: number }[] = [
  { name: "fish", from: -1, formed: -.5, melt: .54, gone: .58 },
  { name: "horse", from: .58, formed: .625, melt: .7, gone: .74 },
  { name: "ghan", from: .74, formed: .785, melt: .85, gone: .89 },
  { name: "scrap", from: .89, formed: .935, melt: 2, gone: 3 },
];
export const FISH = {
  lump: (p: number) => 1 - ss(.198, .282, p),
  plaster: (p: number) => ss(.324, .354, p),
  reveal: (p: number) => ss(.42, .474, p),
};
