import type { Seed } from "../seed.js";
import { animals } from "./animals.js";

export interface Drawing {
  /** The colour that fills the shape behind the drawing. */
  background: string;
  /** SVG elements in a 64×64 field. They must stay inside the circle that fills it, see `lib/shapes.ts`. */
  content: string;
}

export interface Style {
  /** Part of the ETag: raise it when the drawing changes. */
  version: number;
  draw: (seed: Seed) => Drawing;
}

/** All styles by their name in the URL. A new style is a new file and a line here. */
export const STYLES = new Map<string, Style>([["animals", animals]]);
