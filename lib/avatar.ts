import { SHAPES } from "./shapes.js";
import { hashName, Seed } from "./seed.js";
import { STYLES } from "./styles/index.js";

export const DEFAULT_SIZE = 128;
const MIN_SIZE = 16;
const MAX_SIZE = 512;
const MAX_NAME_CHARS = 100;
const MAX_U32 = 0xffffffff;

export class AvatarError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export const badName = () => new AvatarError(400, "bad_name", `name must be 1 to ${MAX_NAME_CHARS} characters`);

export interface Avatar {
  svg: string;
  etag: string;
}

/** Case and surrounding spaces do not matter. Not `trim()`: it treats U+0085 and U+FEFF differently from Unicode. */
const normalize = (name: string) => name.replace(/^\p{White_Space}+|\p{White_Space}+$/gu, "").toLowerCase();

/** A size that is not a whole number falls back to the default: a picture in `<img>` matters more than strictness. */
export function parseSize(text: string | null): number {
  if (!text || !/^\+?\d+$/.test(text)) return DEFAULT_SIZE;
  const size = Number(text);
  return size > MAX_U32 ? DEFAULT_SIZE : Math.min(MAX_SIZE, Math.max(MIN_SIZE, size));
}

/**
 * Draws an avatar. Nothing is random or stored: the name becomes a number, and the number picks the parts.
 * @param size The width and height in pixels, as returned by `parseSize`
 * @param shape A key of `SHAPES`, as returned by `parseShape`
 */
export function render(styleName: string, name: string, size: number, shape: string): Avatar {
  const style = STYLES.get(styleName);
  if (!style) throw new AvatarError(404, "unknown_style", `unknown avatar style: ${styleName}`);

  const normalized = normalize(name);
  const length = [...normalized].length;
  if (length === 0 || length > MAX_NAME_CHARS) throw badName();

  const hash = hashName(normalized);
  const { background, content } = style.draw(new Seed(hash));
  return {
    svg:
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">` +
      `${SHAPES.get(shape)!(background)}${content}</svg>`,
    etag: `"${styleName}-${style.version}-${hash.toString(16).padStart(8, "0")}-${size}-${shape}"`,
  };
}
