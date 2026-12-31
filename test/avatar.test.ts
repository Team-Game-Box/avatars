import assert from "node:assert";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { GET as avatar, HEAD as avatarHead } from "../api/avatar.js";
import { betaStyles } from "../lib/styles/index.js";
import { GET as styles, HEAD as stylesHead } from "../api/styles.js";

const get = (path: string, headers?: HeadersInit) => avatar(new Request(`http://localhost${path}`, { headers }));
const svg = (path: string) => get(path).text();

/** Pictures from the first implementation, which had only circles: they must not change. */
const fixtures = JSON.parse(await readFile(new URL("./fixtures.json", import.meta.url), "utf8")) as {
  path: string;
  etag: string;
  svg: string;
}[];

test("pictures are the same byte for byte", async () => {
  for (const fixture of fixtures) {
    const response = get(fixture.path);
    assert.strictEqual(response.headers.get("ETag"), fixture.etag, fixture.path);
    assert.strictEqual(await response.text(), fixture.svg, fixture.path);
  }
});

test("all addresses of a picture give the same picture", async () => {
  const picture = await svg("/animals/Croco.svg?size=64");
  for (const path of [
    "/v1/avatars/animals/Croco.svg?size=64",
    "/api/avatar?style=animals&file=Croco.svg&size=64",
    "/animals/Croco?size=64",
    "/animals/%20cROCO%20.svg?size=64",
  ]) {
    assert.strictEqual(await svg(path), picture, path);
  }
  assert.notStrictEqual(await svg("/animals/Croco.svg.svg?size=64"), picture);
});

test("size is clamped, and a bad one means the default", async () => {
  const sizes = { "": 128, "?size=big": 128, "?size=64.5": 128, "?size=-5": 128, "?size=1": 16, "?size=9999": 512 };
  for (const [query, size] of Object.entries(sizes)) {
    assert.ok((await svg(`/animals/Croco.svg${query}`)).includes(` width="${size}" height="${size}">`), query);
  }
});

test("the shape changes only the background", async () => {
  const shapes = ["square", "rounded", "squircle", "circle"];
  const pictures = await Promise.all(shapes.map((shape) => svg(`/animals/Croco.svg?shape=${shape}`)));
  const etags = shapes.map((shape) => get(`/animals/Croco.svg?shape=${shape}`).headers.get("ETag"));
  assert.strictEqual(new Set(pictures).size, shapes.length);
  assert.strictEqual(new Set(etags).size, shapes.length);

  const withoutBackground = pictures.map((picture) => picture.replace(/(<svg[^>]*>)<[^>]*>/, "$1"));
  assert.strictEqual(new Set(withoutBackground).size, 1);
  for (const picture of pictures) assert.doesNotMatch(picture, / id=/);
});

test("no shape or an unknown one means a square", async () => {
  const square = await svg("/animals/Croco.svg?shape=square");
  assert.match(square, /<rect width="64" height="64" fill="#[0-9a-f]{6}"\/>/);
  for (const query of ["", "?shape=", "?shape=star", "?shape=__proto__"]) {
    assert.strictEqual(await svg(`/animals/Croco.svg${query}`), square, query);
  }
});

test("pictures are cached and open to any site", async () => {
  const response = get("/animals/Croco.svg");
  assert.strictEqual(response.headers.get("Content-Type"), "image/svg+xml");
  assert.strictEqual(response.headers.get("Cache-Control"), "public, max-age=86400, s-maxage=31536000");
  assert.strictEqual(response.headers.get("Access-Control-Allow-Origin"), "*");

  const etag = response.headers.get("ETag")!;
  for (const known of [etag, `W/${etag}`, `"other", ${etag}`]) {
    const again = get("/animals/Croco.svg", { "If-None-Match": known });
    assert.strictEqual(again.status, 304);
    assert.strictEqual(await again.text(), "");
  }
  assert.strictEqual(get("/animals/Croco.svg", { "If-None-Match": '"other"' }).status, 200);
});

test("errors are JSON and are not cached", async () => {
  const badName = { error: "bad_name", message: "name must be 1 to 100 characters" };
  const cases: [path: string, status: number, body: object][] = [
    ["/robots/Croco.svg", 404, { error: "unknown_style", message: "unknown avatar style: robots" }],
    ["/__proto__/Croco.svg", 404, { error: "unknown_style", message: "unknown avatar style: __proto__" }],
    ["/animals/%20.svg", 400, badName],
    ["/animals/.svg", 400, badName],
    ["/animals/%FF.svg", 400, badName],
    [`/animals/${"a".repeat(101)}.svg`, 400, badName],
  ];
  for (const [path, status, body] of cases) {
    const response = get(path);
    assert.strictEqual(response.status, status, path);
    assert.strictEqual(response.headers.get("Cache-Control"), "no-store");
    assert.strictEqual(response.headers.get("Access-Control-Allow-Origin"), "*");
    assert.deepStrictEqual(await response.json(), body);
  }
  assert.strictEqual(get(`/animals/${encodeURIComponent("🐸".repeat(100))}.svg`).status, 200);
});

test("the list of styles", async () => {
  assert.deepStrictEqual(await styles().json(), {
    styles: ["animals"],
    beta: ["animals"],
    shapes: ["square", "rounded", "squircle", "circle"],
  });
});

test("only a style with the beta flag is listed as beta", () => {
  const draw = () => ({ background: "#000000", content: "" });
  const styles = new Map([
    ["new", { version: 1, beta: true, draw }],
    ["old", { version: 1, draw }],
    ["off", { version: 1, beta: false, draw }],
  ]);
  assert.deepStrictEqual(betaStyles(styles), ["new"]);
  assert.deepStrictEqual(betaStyles(new Map()), []);
});

test("HEAD answers like GET", () => {
  const head = avatarHead(new Request("http://localhost/animals/Croco.svg", { method: "HEAD" }));
  assert.strictEqual(head.status, 200);
  assert.deepStrictEqual([...head.headers], [...get("/animals/Croco.svg").headers]);
  assert.strictEqual(stylesHead().status, 200);
});
