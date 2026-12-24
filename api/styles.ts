import { jsonResponse } from "../lib/http.js";
import { STYLES } from "../lib/styles/index.js";

export const GET = (): Response => jsonResponse({ styles: [...STYLES.keys()] });

export const HEAD = GET;
