import { NextResponse, type NextRequest } from "next/server";
import { PREVIEW_COOKIE, PREVIEW_PARAM, TOKEN_MIN, digest, same } from "@/lib/launch";

// Pages carry `no-transform` so a CDN in front (Cloudflare) does not inject its own analytics script into the HTML.
// no-transform also stops the CDN compressing, so the origin must compress: see deploy/route.traefik.tmpl.yaml.
const CACHE = "private, no-cache, no-store, max-age=0, must-revalidate, no-transform";
const PREVIEW_DAYS = 14;

/**
 * `?preview=<token>`: a right token stores its digest in an httpOnly cookie, a wrong one changes nothing. Either way the
 * visitor lands on the same address without the parameter, so the token never stays in the address bar or in history.
 */
export async function proxy(request: NextRequest) {
  const given = request.nextUrl.searchParams.get(PREVIEW_PARAM);
  if (given === null) {
    const response = NextResponse.next();
    response.headers.set("Cache-Control", CACHE);
    return response;
  }
  const params = new URLSearchParams(request.nextUrl.searchParams);
  params.delete(PREVIEW_PARAM);
  const query = params.toString();
  // Next needs an absolute Location. Behind the proxy the public host and scheme come from the forwarded headers.
  const https = request.headers.get("x-forwarded-proto") === "https" || request.nextUrl.protocol === "https:";
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? request.nextUrl.host;
  const target = new URL(`${request.nextUrl.pathname}${query ? `?${query}` : ""}`, `${https ? "https" : "http"}://${host}`);
  const response = NextResponse.redirect(target, 303);
  response.headers.set("Cache-Control", CACHE);
  const token = process.env.PREVIEW_TOKEN;
  if (token && token.length >= TOKEN_MIN && same(await digest(given), await digest(token))) {
    response.cookies.set(PREVIEW_COOKIE, await digest(token), {
      httpOnly: true,
      sameSite: "lax",
      secure: https,
      path: "/",
      maxAge: PREVIEW_DAYS * 24 * 60 * 60,
    });
  }
  return response;
}

export const config = {
  // pages only: skip Next internals and anything with a file extension (fonts, images, icons)
  matcher: ["/((?!_next/|.*\\..*).*)"],
};
