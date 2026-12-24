/**
 * The `animals` style: an animal's face on a coloured circle.
 *
 * The seed picks the animal, its fur, the background and the expression, in this order.
 * The order and the lists are part of the result: changing them changes everyone's avatar.
 * Coordinates are in a 64×64 field. The SVG has no ids or gradients, so many avatars can share a page.
 */
import type { Seed } from "../seed.js";
import type { Style } from "./index.js";

/** Outlines and eyes. */
const INK = "#1a0b3d";
/** Nose, tongue, inner ears and cheeks. */
const PINK = "#ff7aa8";
const OUTLINE = 2.4;

const BACKGROUNDS = ["#ff3d8b", "#2fd897", "#ffd23f", "#5b8cff", "#9a7bff", "#ff9d47", "#3ad1e0", "#ff6f7d"];

/** Where the eyes and the mouth are; expressions are drawn around these points. */
interface Face {
  eyeY: number;
  /** Half the distance between the eyes. */
  eyeDx: number;
  mouthY: number;
  /** Relative to the usual mouth. */
  mouthWidth: number;
  /** The panda has light eyes on dark patches. */
  eyeInk: string;
  cheeks: boolean;
  /** The owl has a beak: its mouth is drawn only when open. */
  beak: boolean;
}

const FACE: Face = { eyeY: 35, eyeDx: 8, mouthY: 45, mouthWidth: 1, eyeInk: INK, cheeks: true, beak: false };

interface Animal {
  furs: string[];
  /** Indexes of the backgrounds on which the animal is hard to see. */
  avoidBackgrounds: number[];
  face: Face;
  head: (fur: string) => string;
}

const ANIMALS: Animal[] = [
  { furs: ["#ffa65c", "#d9d2f0", "#fff0d6"], avoidBackgrounds: [5], face: FACE, head: cat },
  {
    furs: ["#e3a874", "#f5dcb8", "#c98b5c"],
    avoidBackgrounds: [],
    face: { ...FACE, eyeY: 33, eyeDx: 7.5, mouthY: 47.5 },
    head: dog,
  },
  {
    furs: ["#ff8a3d", "#f06b2c"],
    avoidBackgrounds: [5, 7],
    face: { ...FACE, eyeY: 33, mouthY: 50.5, mouthWidth: 0.8 },
    head: fox,
  },
  { furs: ["#fbf8ff"], avoidBackgrounds: [], face: { ...FACE, mouthY: 46.5, eyeInk: "#ffffff" }, head: panda },
  {
    furs: ["#5fd36e", "#9be36a"],
    avoidBackgrounds: [1],
    face: { ...FACE, eyeY: 22.5, eyeDx: 11, mouthY: 44, mouthWidth: 1.55 },
    head: frog,
  },
  {
    furs: ["#a77b5a", "#8a70d6"],
    avoidBackgrounds: [],
    face: { ...FACE, eyeY: 33, mouthY: 50.5, mouthWidth: 0.6, cheeks: false, beak: true },
    head: owl,
  },
  {
    furs: ["#b5835a", "#d8a56f"],
    avoidBackgrounds: [],
    face: { ...FACE, eyeY: 34, eyeDx: 8.5, mouthY: 47.5 },
    head: bear,
  },
  {
    furs: ["#f6f1ff", "#ecd8c4"],
    avoidBackgrounds: [],
    face: { ...FACE, eyeY: 37, eyeDx: 7.5, mouthY: 47 },
    head: rabbit,
  },
  {
    furs: ["#c9c2dd", "#e7e2f2"],
    avoidBackgrounds: [],
    face: { ...FACE, eyeY: 37, eyeDx: 7, mouthY: 48.5, mouthWidth: 0.85 },
    head: mouse,
  },
];

/** The points of a face that an expression needs. */
interface Spots {
  leftX: number;
  rightX: number;
  eyeY: number;
  mouthY: number;
  halfWidth: number;
  eyeInk: string;
  beak: boolean;
}

const EXPRESSIONS: ((spots: Spots) => string)[] = [smile, surprised, sly, tongue, sleepy, laugh, wink];

function draw(seed: Seed, size: number): string {
  const { furs, avoidBackgrounds, face, head } = seed.choose(ANIMALS);
  const fur = seed.choose(furs);
  const background = seed.choose(BACKGROUNDS.filter((_, index) => !avoidBackgrounds.includes(index)));
  const expression = seed.choose(EXPRESSIONS);
  const spots: Spots = {
    leftX: 32 - face.eyeDx,
    rightX: 32 + face.eyeDx,
    eyeY: face.eyeY,
    mouthY: face.mouthY,
    halfWidth: 5 * face.mouthWidth,
    eyeInk: face.eyeInk,
    beak: face.beak,
  };
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">` +
    `<circle cx="32" cy="32" r="32" fill="${background}"/>` +
    `${head(fur)}${face.cheeks ? cheeks(face) : ""}${expression(spots)}</svg>`
  );
}

export const animals: Style = { version: 1, draw };

// Helpers

/** Rounds a coordinate to two decimal places. */
const n = (value: number) => Math.round(value * 100) / 100;

/** Attributes of an outlined shape. */
const filled = (fill: string, width: number) =>
  `fill="${fill}" stroke="${INK}" stroke-width="${width}" stroke-linejoin="round"`;

const line = (d: string, width: number, color: string) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Multiplies the brightness of a colour: `#rrggbb` to `rgb(r g b)`. */
function shade(hex: string, factor: number): string {
  const value = Number.parseInt(hex.slice(1), 16);
  const channels = [16, 8, 0].map((shift) => Math.min(255, Math.round(((value >> shift) & 255) * factor)));
  return `rgb(${channels.join(" ")})`;
}

function whiskers(y: number): string {
  const y2 = n(y + 4.5);
  return `<path d="M10 ${y} h8 M10.5 ${y2} l7.5 -2 M54 ${y} h-8 M53.5 ${y2} l-7.5 -2" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`;
}

function cheeks({ eyeY, eyeDx }: Face): string {
  const cheek = (x: number) =>
    `<ellipse cx="${n(x)}" cy="${n(eyeY + 6.5)}" rx="3.2" ry="2" fill="${PINK}" opacity=".5"/>`;
  return cheek(32 - eyeDx - 5.5) + cheek(32 + eyeDx + 5.5);
}

// Heads

function cat(fur: string): string {
  const style = filled(fur, OUTLINE);
  return (
    `<path d="M14 31 L16.5 11 L29 22 Z M50 31 L47.5 11 L35 22 Z" ${style}/>` +
    `<path d="M17.5 24 L18.6 15.5 L24 20 Z M46.5 24 L45.4 15.5 L40 20 Z" fill="${PINK}"/>` +
    `<ellipse cx="32" cy="38" rx="19.5" ry="17" ${style}/>` +
    `<path d="M30 40.5 h4 l-2 2.4 z" ${filled(PINK, 1.4)}/>` +
    whiskers(41)
  );
}

function dog(fur: string): string {
  return (
    `<ellipse cx="32" cy="37" rx="17" ry="17.5" ${filled(fur, OUTLINE)}/>` +
    `<ellipse cx="32" cy="45" rx="9.5" ry="7" ${filled("#fff4e4", 1.8)}/>` +
    `<path d="M16 20 C8 22 6 37 10.5 44 C14.5 47 18.5 41 18.5 31 Z M48 20 C56 22 58 37 53.5 44 C49.5 47 45.5 41 45.5 31 Z" ${filled(shade(fur, 0.72), OUTLINE)}/>` +
    `<ellipse cx="32" cy="41" rx="3.6" ry="2.6" fill="${INK}"/>`
  );
}

function fox(fur: string): string {
  const style = filled(fur, OUTLINE);
  return (
    `<path d="M13 31 L15 8.5 L28.5 21 Z M51 31 L49 8.5 L35.5 21 Z" ${style}/>` +
    `<path d="M16.5 24 L17 14 L23.5 20 Z M47.5 24 L47 14 L40.5 20 Z" fill="#7a2e12"/>` +
    `<path d="M12.5 31 C12.5 22 22 19 32 19 C42 19 51.5 22 51.5 31 C51.5 42 40 54 32 56.5 C24 54 12.5 42 12.5 31 Z" ${style}/>` +
    `<path d="M14 35 C21 36 27 42 32 49.5 C37 42 43 36 50 35 C48 45 40 53.5 32 55.5 C24 53.5 16 45 14 35 Z" fill="#fff4e8"/>` +
    `<ellipse cx="32" cy="47" rx="2.8" ry="2.1" fill="${INK}"/>`
  );
}

function panda(fur: string): string {
  const dark = filled("#2a2140", OUTLINE);
  return (
    `<circle cx="17" cy="21" r="6.5" ${dark}/>` +
    `<circle cx="47" cy="21" r="6.5" ${dark}/>` +
    `<ellipse cx="32" cy="38" rx="19.5" ry="17" ${filled(fur, OUTLINE)}/>` +
    `<ellipse cx="24" cy="35.5" rx="5.6" ry="7" transform="rotate(35 24 35.5)" fill="#2a2140"/>` +
    `<ellipse cx="40" cy="35.5" rx="5.6" ry="7" transform="rotate(-35 40 35.5)" fill="#2a2140"/>` +
    `<ellipse cx="32" cy="42.5" rx="3.2" ry="2.2" fill="${INK}"/>`
  );
}

function frog(fur: string): string {
  const style = filled(fur, OUTLINE);
  return (
    `<circle cx="21" cy="23" r="8.5" ${style}/>` +
    `<circle cx="43" cy="23" r="8.5" ${style}/>` +
    `<ellipse cx="32" cy="40.5" rx="21.5" ry="15" ${style}/>` +
    `<circle cx="21" cy="23" r="5.4" fill="#fff"/>` +
    `<circle cx="43" cy="23" r="5.4" fill="#fff"/>` +
    `<circle cx="29" cy="37" r="1" fill="${INK}"/>` +
    `<circle cx="35" cy="37" r="1" fill="${INK}"/>`
  );
}

function owl(fur: string): string {
  const disc = filled("#f7ecdb", 2);
  return (
    `<path d="M12 35 C12 23 15.5 15 19.5 11.5 L25 20 C29.5 19 34.5 19 39 20 L44.5 11.5 C48.5 15 52 23 52 35 C52 48 43 57 32 57 C21 57 12 48 12 35 Z" ${filled(fur, OUTLINE)}/>` +
    `<path d="M26 50 q2 2 4 0 M34 50 q2 2 4 0 M30 54 q2 2 4 0" fill="none" stroke="${INK}" stroke-width="1.3" stroke-linecap="round" opacity=".45"/>` +
    `<circle cx="24" cy="33" r="8.6" ${disc}/>` +
    `<circle cx="40" cy="33" r="8.6" ${disc}/>` +
    `<path d="M29 40 L35 40 L32 45.5 Z" ${filled("#ffb43c", 1.8)}/>`
  );
}

function bear(fur: string): string {
  const style = filled(fur, OUTLINE);
  const inner = shade(fur, 0.75);
  return (
    `<circle cx="16.5" cy="22" r="7" ${style}/>` +
    `<circle cx="47.5" cy="22" r="7" ${style}/>` +
    `<circle cx="16.5" cy="22" r="3.4" fill="${inner}"/>` +
    `<circle cx="47.5" cy="22" r="3.4" fill="${inner}"/>` +
    `<ellipse cx="32" cy="38" rx="19.5" ry="17" ${style}/>` +
    `<ellipse cx="32" cy="45.5" rx="9" ry="6.5" ${filled("#f3dcc0", 1.8)}/>` +
    `<ellipse cx="32" cy="42" rx="3.4" ry="2.4" fill="${INK}"/>`
  );
}

function rabbit(fur: string): string {
  const style = filled(fur, OUTLINE);
  return (
    `<path d="M19.5 27 C15 17 15.5 4 21.5 3 C27.5 2.5 28.5 16 27 27 Z M44.5 27 C49 17 48.5 4 42.5 3 C36.5 2.5 35.5 16 37 27 Z" ${style}/>` +
    `<path d="M21.5 23 C19.5 16 20 8 22 7.5 C24.5 7.5 25 16 24.5 23 Z M42.5 23 C44.5 16 44 8 42 7.5 C39.5 7.5 39 16 39.5 23 Z" fill="${PINK}"/>` +
    `<ellipse cx="32" cy="40.5" rx="17.5" ry="15.5" ${style}/>` +
    `<path d="M30.2 42.5 h3.6 l-1.8 2.2 z" ${filled(PINK, 1.3)}/>`
  );
}

function mouse(fur: string): string {
  const style = filled(fur, OUTLINE);
  return (
    `<circle cx="15.5" cy="24" r="10" ${style}/>` +
    `<circle cx="48.5" cy="24" r="10" ${style}/>` +
    `<circle cx="15.5" cy="24" r="6" fill="${PINK}" opacity=".8"/>` +
    `<circle cx="48.5" cy="24" r="6" fill="${PINK}" opacity=".8"/>` +
    `<ellipse cx="32" cy="41" rx="16.5" ry="15" ${style}/>` +
    `<circle cx="32" cy="44.5" r="2.3" ${filled(PINK, 1.3)}/>` +
    whiskers(45)
  );
}

// Expressions

/** A round eye; dark ones get a glint. */
function dotEye(x: number, y: number, ink: string): string {
  const glint = ink === INK ? `<circle cx="${n(x + 1)}" cy="${n(y - 1.1)}" r="0.95" fill="#fff"/>` : "";
  return `<circle cx="${n(x)}" cy="${n(y)}" r="2.9" fill="${ink}"/>${glint}`;
}

/** An arched, cheerful eye: ^ */
const happyEye = (x: number, y: number, ink: string) =>
  line(`M${n(x - 3.6)} ${n(y + 1.2)} Q${n(x)} ${n(y - 3.6)} ${n(x + 3.6)} ${n(y + 1.2)}`, 2.3, ink);

function smileMouth({ mouthY: y, halfWidth: w, beak }: Spots): string {
  if (beak) return "";
  return line(`M${n(32 - w)} ${n(y - 0.5)} Q32 ${n(y + 4.5)} ${n(32 + w)} ${n(y - 0.5)}`, 2.2, INK);
}

function smile(s: Spots): string {
  return dotEye(s.leftX, s.eyeY, s.eyeInk) + dotEye(s.rightX, s.eyeY, s.eyeInk) + smileMouth(s);
}

function wink(s: Spots): string {
  return dotEye(s.leftX, s.eyeY, s.eyeInk) + happyEye(s.rightX, s.eyeY, s.eyeInk) + smileMouth(s);
}

function surprised({ leftX: l, rightX: r, eyeY: y, mouthY, eyeInk, beak }: Spots): string {
  const eye = (x: number) =>
    `<circle cx="${n(x)}" cy="${n(y)}" r="4.2" fill="#fff" stroke="${INK}" stroke-width="1.6"/>` +
    `<circle cx="${n(x)}" cy="${n(y + 0.4)}" r="2" fill="${INK}"/>`;
  const brows =
    `M${n(l - 3.5)} ${n(y - 7)} Q${n(l)} ${n(y - 9.5)} ${n(l + 3.5)} ${n(y - 7.5)} ` +
    `M${n(r - 3.5)} ${n(y - 7.5)} Q${n(r)} ${n(y - 9.5)} ${n(r + 3.5)} ${n(y - 7)}`;
  const mouth = beak ? "" : `<ellipse cx="32" cy="${n(mouthY + 1)}" rx="2.6" ry="3.3" fill="${INK}"/>`;
  return eye(l) + eye(r) + line(brows, 1.8, eyeInk) + mouth;
}

function sly({ leftX, rightX, eyeY: y, mouthY, halfWidth: w, eyeInk, beak }: Spots): string {
  // The lower half of the eye and the eyelid above it
  const eye = (x: number) =>
    `<path d="M${n(x - 3.8)} ${n(y - 0.6)} A3.8 3.4 0 0 0 ${n(x + 3.8)} ${n(y - 0.6)} Z" fill="${eyeInk}"/>` +
    line(`M${n(x - 4.6)} ${n(y - 1.2)} L${n(x + 4.6)} ${n(y - 0.2)}`, 2, eyeInk);
  const raisedBrow = line(`M${n(rightX - 3.5)} ${n(y - 6.5)} L${n(rightX + 3.5)} ${n(y - 8.5)}`, 1.8, eyeInk);
  const smirk = `M${n(32 - w)} ${n(mouthY + 1)} Q${n(32 + w * 0.2)} ${n(mouthY + 3.2)} ${n(32 + w)} ${n(mouthY - 2)}`;
  return eye(leftX) + eye(rightX) + raisedBrow + (beak ? "" : line(smirk, 2.2, INK));
}

function tongue({ leftX, rightX, eyeY, mouthY: y, halfWidth: w, eyeInk }: Spots): string {
  const mouth = `M${n(32 - w - 0.5)} ${n(y - 1)} Q32 ${n(y + 6.5)} ${n(32 + w + 0.5)} ${n(y - 1)} Z`;
  return (
    happyEye(leftX, eyeY, eyeInk) +
    happyEye(rightX, eyeY, eyeInk) +
    `<path d="${mouth}" ${filled(INK, 1.6)}/>` +
    `<path d="M30.6 ${n(y + 1.2)} h5 v3.2 a2.5 2.5 0 0 1 -5 0 z" ${filled(PINK, 1.4)}/>`
  );
}

function sleepy({ leftX, rightX, eyeY: y, mouthY, eyeInk, beak }: Spots): string {
  const lid = (x: number) => `M${n(x - 3.6)} ${n(y - 0.5)} Q${n(x)} ${n(y + 3)} ${n(x + 3.6)} ${n(y - 0.5)}`;
  const mouth = beak ? "" : `<ellipse cx="32" cy="${n(mouthY + 0.5)}" rx="1.8" ry="1.5" fill="${INK}"/>`;
  const zzz = line("M43.5 9.5 h5 l-5 5.5 h5", 1.8, "#fff");
  return line(`${lid(leftX)} ${lid(rightX)}`, 2.2, eyeInk) + mouth + zzz;
}

function laugh({ leftX: l, rightX: r, eyeY: y, mouthY, halfWidth: w, eyeInk }: Spots): string {
  // Eyes squeezed shut: > <
  const eyes =
    `M${n(l - 3)} ${n(y - 2.8)} L${n(l + 2)} ${n(y)} L${n(l - 3)} ${n(y + 2.8)} ` +
    `M${n(r + 3)} ${n(y - 2.8)} L${n(r - 2)} ${n(y)} L${n(r + 3)} ${n(y + 2.8)}`;
  const left = n(32 - w - 1.5);
  const right = n(32 + w + 1.5);
  const top = n(mouthY - 2);
  const bottom = n(mouthY + 7);
  const mouth = `M${left} ${top} H${right} Q${right} ${bottom} 32 ${bottom} Q${left} ${bottom} ${left} ${top} Z`;
  return (
    line(eyes, 2.3, eyeInk) +
    `<path d="${mouth}" ${filled(INK, 1.4)}/>` +
    `<ellipse cx="32" cy="${n(mouthY + 4.6)}" rx="${n(w * 0.6)}" ry="2" fill="${PINK}"/>`
  );
}
