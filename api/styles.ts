import { jsonResponse } from "../lib/http.js";
import { SHAPES } from "../lib/shapes.js";
import { STYLES, betaStyles } from "../lib/styles/index.js";

export const GET = (): Response =>
  jsonResponse({ styles: [...STYLES.keys()], beta: betaStyles(STYLES), shapes: [...SHAPES.keys()] });

export const HEAD = GET;
