import { NextRequest, NextResponse } from "next/server";

const ROOT_DOMAIN = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "quinta.app";

export function middleware(request: NextRequest) {
  const hostname = request.headers.get("host") || "";
  const pathname = request.nextUrl.pathname;

  // Skip Next.js internals, static files, and non-menu API routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/q/") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/staff") ||
    pathname.startsWith("/onboarding") ||
    pathname.startsWith("/order") ||
    pathname.startsWith("/favicon")
  ) {
    return NextResponse.next();
  }

  // Strip port for comparison
  const host = hostname.split(":")[0];

  // Check if it's a subdomain of the root domain (e.g. burger-house.quinta.app)
  if (host !== ROOT_DOMAIN && host !== `www.${ROOT_DOMAIN}` && host.endsWith(`.${ROOT_DOMAIN}`)) {
    const slug = host.replace(`.${ROOT_DOMAIN}`, "");
    if (slug) {
      const url = request.nextUrl.clone();
      // Rewrite "/" to "/menu/{slug}", preserve any sub-paths (e.g. /menu/item)
      url.pathname = pathname === "/" ? `/menu/${slug}` : `/menu/${slug}${pathname}`;
      return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon\\.png|apple-icon\\.png).*)"],
};
