import { NextResponse, type NextRequest } from "next/server";

const ROOT_DOMAIN = (
  process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? "localhost:3000"
).toLowerCase();

const RESERVED_SUBDOMAINS = new Set(["www", "app", "api", "admin"]);

function getCleanHost(request: NextRequest): string {
  const rawHost =
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    "";

  return rawHost.split(",")[0].trim().toLowerCase();
}

function extractTenant(host: string): string | null {
  if (!host) return null;

  if (host === ROOT_DOMAIN || host === `www.${ROOT_DOMAIN}`) {
    return null;
  }

  const rootSuffix = `.${ROOT_DOMAIN}`;

  if (host.endsWith(rootSuffix)) {
    const subdomain = host.slice(0, -rootSuffix.length);
    if (!subdomain || RESERVED_SUBDOMAINS.has(subdomain)) {
      return null;
    }
    return subdomain;
  }

  return host.replace(/^www\./, "");
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = getCleanHost(request);
  const tenant = extractTenant(host);
  console.log(request);
  if (!tenant) {
    if (pathname.startsWith("/sites")) {
      return NextResponse.rewrite(new URL("/not-found", request.url));
    }
    return NextResponse.next();
  }

  // টেন্যান্ট পাওয়া গেছে!
  // ব্রাউজারে URL থাকবে mango.localhost:3000/?utm_source=fb
  // কিন্তু Next.js ভেতরে রেন্ডার করবে /sites/mango/?utm_source=fb
  const rewritePath = `/sites/${tenant}${pathname === "/" ? "" : pathname}`;
  const rewriteUrl = new URL(`${rewritePath}${search}`, request.url);

  const response = NextResponse.rewrite(rewriteUrl);
  // পরের Server Component-এ সহজে পড়ার জন্য কাস্টম হেডার (অপশনাল)
  response.headers.set("x-tenant-domain", tenant);
  return response;
}
export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
