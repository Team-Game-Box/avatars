import { parseSize, render } from "../lib/avatar.js";
import { parseTarget, svgResponse } from "../lib/http.js";

export const GET = (request: Request): Response => {
  const url = new URL(request.url);
  return svgResponse(request, () => {
    const { style, name } = parseTarget(url);
    return render(style, name, parseSize(url.searchParams.get("size")));
  });
};
