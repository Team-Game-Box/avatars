# TGB Avatars

SVG avatars from a nickname. The same name always gives the same picture, so there is nothing to store: put the URL in an `<img>`. No sign-up and no API key. The project runs as Vercel functions and is a part of [TGB](https://tgb.kovalev.app) (Team Game Box).

**Beta:** the `animals` style may change at any time, so do not rely on stable images: the same URL may return a different picture tomorrow.

Try it in the [playground](https://avatars.kovalev.app).

## Examples

![Croco](https://avatars.kovalev.app/animals/Croco.svg?size=80&shape=square) ![Alex](https://avatars.kovalev.app/animals/Alex.svg?size=80&shape=rounded) ![Maria](https://avatars.kovalev.app/animals/Maria.svg?size=80&shape=squircle) ![Аня](https://avatars.kovalev.app/animals/%D0%90%D0%BD%D1%8F.svg?size=80&shape=circle)

```html
<img src="https://avatars.kovalev.app/animals/Croco.svg?size=80&shape=rounded" width="80" height="80" alt="" />
```

```js
const avatar = (name, shape = "square") =>
  `https://avatars.kovalev.app/animals/${encodeURIComponent(name)}.svg?shape=${shape}`;
```

## API

| Address                                                    | Answer                                                                       |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `GET /{style}/{name}.svg?size=128&shape=square`            | the picture, `image/svg+xml`                                                 |
| `GET /v1/avatars/{style}/{name}.svg?size=128&shape=square` | the same, compatible with the TGB API                                        |
| `GET /v1/avatars`                                          | the lists: `{"styles":["animals"],"beta":["animals"],"shapes":["square",…]}` |

- `style`: `animals` draws one of nine animals with one of seven expressions on a coloured background.
- `name`: 1 to 100 characters, URL-encoded. Case and surrounding spaces do not matter. `.svg` at the end is optional.
- `size`: width and height in pixels, 16 to 512, 128 by default. Values out of range are clamped, and anything but a whole number means the default.
- `shape`: what the background fills; outside of it the picture is transparent. An unknown shape means the default.
  - `square` (default): straight corners;
  - `rounded`: a square with rounded corners;
  - `squircle`: a superellipse, with rounded corners and slightly convex sides, like iOS icons;
  - `circle`.

Pictures have an `ETag` and are cached for a day by browsers and for a year by the CDN. Any site may request them (CORS is open).

Errors are JSON, such as `{"error":"unknown_style","message":"unknown avatar style: robots"}`:

| Status | `error`         | Meaning                       |
| ------ | --------------- | ----------------------------- |
| 404    | `unknown_style` | there is no such style        |
| 400    | `bad_name`      | the name is empty or too long |

## Local development

```sh
pnpm install
pnpm dev # http://localhost:7997, set PORT to change it
pnpm run ci # formatting, lint, types and tests
pnpm format # fix formatting
```

## Layout

- `api/` - Vercel functions: the picture and the lists of styles and shapes
- `lib/` - the name, size, seed and shape rules, HTTP answers
- `lib/styles/` - one file per style
- `public/` - the playground
- `test/fixtures.json` - pictures that must never change

### Adding a style

1. Create `lib/styles/<name>.ts` that exports a `Style`: a `version` and a `draw(seed)` function that returns a background colour and SVG elements in a 64×64 field. Keep them inside the circle of radius 32, so that no shape cuts them. Take every choice from `seed`, never from `Math.random()`.
2. Add a line to `STYLES` in `lib/styles/index.ts`. The API and the playground pick it up from there.

Changing an existing drawing changes avatars that people already have. If you do it on purpose, raise the `version` of the style and update the fixtures.

## License

[MIT](LICENSE)
