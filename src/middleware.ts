import { NextRequest, NextResponse } from "next/server";
import { ADMIN_BASE_PATH } from "@/lib/admin-path";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Block direct access to internal CMS routes
  if (pathname === "/cms-internal" || pathname.startsWith("/cms-internal/")) {
    return NextResponse.rewrite(new URL("/not-found", request.url));
  }

  // Rewrite configurable private admin path -> /cms-internal
  if (pathname === ADMIN_BASE_PATH || pathname.startsWith(`${ADMIN_BASE_PATH}/`)) {
    const suffix = pathname.slice(ADMIN_BASE_PATH.length);
    const target = new URL(`/cms-internal${suffix}`, request.url);
    target.search = request.nextUrl.search;
    return NextResponse.rewrite(target);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|assets/|evidence/).*)"],
};
