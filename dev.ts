import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { GET as avatar } from "./api/avatar.js";
import { GET as styles } from "./api/styles.js";

const PORT = Number(process.env.PORT) || 7997;
const HOST = "127.0.0.1";

const functions = new Map<string, (request: Request) => Response>([
  ["/api/avatar", avatar],
  ["/api/styles", styles],
]);

// The same rewrites as on Vercel, so that a mistake in vercel.json shows up here
const config = JSON.parse(await readFile(new URL("./vercel.json", import.meta.url), "utf8")) as {
  rewrites: { source: string; destination: string }[];
};
const rewrites = config.rewrites.map(({ source, destination }) => ({
  pattern: new RegExp(`^${source.replace(/:\w+/g, "[^/]+")}$`),
  path: destination.split("?")[0]!,
}));

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://${HOST}:${PORT}`);
  if (url.pathname === "/") {
    const page = await readFile(new URL("./public/index.html", import.meta.url));
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(page);
    return;
  }

  const path = functions.has(url.pathname)
    ? url.pathname
    : rewrites.find(({ pattern }) => pattern.test(url.pathname))?.path;
  const handler = functions.get(path ?? "");
  if (!handler) {
    res.writeHead(404).end("Not found");
    return;
  }
  const headers = { "If-None-Match": req.headers["if-none-match"] ?? "" };
  const response = handler(new Request(url, { headers }));
  res.writeHead(response.status, Object.fromEntries(response.headers)).end(await response.text());
}).listen(PORT, HOST, () => console.log(`Listening on http://${HOST}:${PORT}`));
