import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  if (/^\/(EN|NL)(\/|$)/i.test(pathname)) {
    const target = request.nextUrl.clone();
    target.pathname = pathname.replace(/^\/(?:EN|NL)(?=\/|$)/i, "/FR");
    return NextResponse.redirect(target, 307);
  }

  if (pathname === "/") {
    return NextResponse.redirect(new URL("/FR/demande-pret", request.url), 307);
  }

  const locale = pathname.startsWith("/DE") ? "de" : pathname.startsWith("/ES") ? "es" : "fr";
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-cbg-locale", locale);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/", "/FR/:path*", "/DE/:path*", "/ES/:path*", "/EN/:path*", "/NL/:path*"],
};
