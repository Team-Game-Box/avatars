import type { Seed } from "../seed.js";
import { animals } from "./animals.js";

export interface Style {
  /** Part of the ETag: raise it when the drawing changes. */
  version: number;
  /** Returns an SVG that is `size` pixels wide and high. */
  draw: (seed: Seed, size: number) => string;
}

/** All styles by their name in the URL. A new style is a new file and a line here. */
export const STYLES = new Map<string, Style>([["animals", animals]]);
