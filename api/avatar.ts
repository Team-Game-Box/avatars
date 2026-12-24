import { parseSize, render } from "../lib/avatar.js";
import { parseTarget, svgResponse } from "../lib/http.js";

export const GET = (request: Request): Response => {
  const url = new URL(request.url);
  return svgResponse(request, () => {
    const { style, name } = parseTarget(url);
    return render(style, name, parseSize(url.searchParams.get("size")));
  });
};

// Vercel answers 405 to a method that is not exported; it drops the body of a HEAD answer by itself
export const HEAD = GET;
