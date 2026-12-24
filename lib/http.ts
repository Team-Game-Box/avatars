import { AvatarError, badName, type Avatar } from "./avatar.js";

/** Games on any site may load the pictures. */
const CORS = { "Access-Control-Allow-Origin": "*" };

/**
 * A picture depends only on its URL, so the CDN keeps it for a year. A new deployment starts with an empty
 * CDN cache; browsers check again after a day, so a redrawn style reaches everyone.
 */
const CACHE = "public, max-age=86400, s-maxage=31536000";

/**
 * Finds the style and the file name in `/animals/Dima.svg` or `/v1/avatars/animals/Dima.svg`.
 * After a rewrite the request may carry the function's own path; then they are in the query.
 */
export function parseTarget(url: URL): { style: string; name: string } {
  let style: string;
  let file: string;
  if (url.pathname.startsWith("/api/")) {
    style = url.searchParams.get("style") ?? "";
    file = url.searchParams.get("file") ?? "";
  } else {
    const parts = url.pathname.split("/").slice(-2);
    try {
      [style = "", file = ""] = parts.map(decodeURIComponent);
    } catch {
      throw badName(); // broken percent-encoding
    }
  }
  return { style, name: file.replace(/\.svg$/, "") };
}

/** Compares weakly: a CDN that compresses the picture turns the ETag into `W/"..."`. */
function isKnown(etag: string, ifNoneMatch: string | null): boolean {
  return (ifNoneMatch ?? "").split(",").some((tag) => tag.trim().replace(/^W\//, "") === etag);
}

export function svgResponse(request: Request, draw: () => Avatar): Response {
  let avatar: Avatar;
  try {
    avatar = draw();
  } catch (error) {
    if (!(error instanceof AvatarError)) throw error;
    const { status, code, message } = error;
    return Response.json({ error: code, message }, { status, headers: { ...CORS, "Cache-Control": "no-store" } });
  }

  const headers = { ...CORS, "Cache-Control": CACHE, ETag: avatar.etag };
  if (isKnown(avatar.etag, request.headers.get("If-None-Match"))) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(avatar.svg, { headers: { ...headers, "Content-Type": "image/svg+xml" } });
}

export const jsonResponse = (body: unknown): Response =>
  Response.json(body, { headers: { ...CORS, "Cache-Control": "public, max-age=300, s-maxage=31536000" } });
