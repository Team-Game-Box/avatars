/**
 * The shape of the background, in the same 64×64 field as the drawing. Outside of it the picture is transparent.
 *
 * Nothing is clipped, so the SVG needs no ids that could clash on a page. This works because every style keeps
 * its drawing inside the circle, and the circle fits inside all the other shapes.
 */
type Shape = (fill: string) => string;

/**
 * The superellipse |x|⁴ + |y|⁴ = 32⁴ around the centre: rounded corners and slightly convex sides.
 * Eight curves, each at most 0.01 away from the exact line.
 */
const SQUIRCLE =
  "M64 32 C64 44.43 64.28 53.54 58.91 58.91 C53.54 64.28 44.43 64 32 64 " +
  "C19.57 64 10.46 64.28 5.09 58.91 C-0.28 53.54 0 44.43 0 32 " +
  "C0 19.57 -0.28 10.46 5.09 5.09 C10.46 -0.28 19.57 0 32 0 " +
  "C44.43 0 53.54 -0.28 58.91 5.09 C64.28 10.46 64 19.57 64 32 Z";

/** All shapes by their name in the URL. */
export const SHAPES = new Map<string, Shape>([
  ["square", (fill) => `<rect width="64" height="64" fill="${fill}"/>`],
  ["rounded", (fill) => `<rect width="64" height="64" rx="12" fill="${fill}"/>`],
  ["squircle", (fill) => `<path d="${SQUIRCLE}" fill="${fill}"/>`],
  ["circle", (fill) => `<circle cx="32" cy="32" r="32" fill="${fill}"/>`],
]);

const DEFAULT_SHAPE = "square";

/** An unknown shape falls back to the default, like a bad size. */
export const parseShape = (text: string | null): string => (text && SHAPES.has(text) ? text : DEFAULT_SHAPE);
