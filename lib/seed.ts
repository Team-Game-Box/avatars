/** FNV-1a over code points, 32 bits. */
export function hashName(name: string): number {
  let hash = 0x811c9dc5;
  for (const char of name) {
    hash = Math.imul(hash ^ char.codePointAt(0)!, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * The source of choices for a drawing. Every pick mixes the number again (as in MurmurHash3),
 * so similar names give different pictures and the parts of a picture do not depend on each other.
 */
export class Seed {
  #state: number;

  constructor(hash: number) {
    this.#state = hash;
  }

  /** The next number from 0 to `count - 1`. */
  pick(count: number): number {
    let value = (this.#state + 0x9e3779b9) | 0;
    value = Math.imul(value ^ (value >>> 16), 0x85ebca6b);
    value = Math.imul(value ^ (value >>> 13), 0xc2b2ae35);
    this.#state = (value ^ (value >>> 16)) >>> 0;
    return this.#state % count;
  }

  /** The next item of a non-empty list. */
  choose<T>(items: readonly T[]): T {
    return items[this.pick(items.length)]!;
  }
}
