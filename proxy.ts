import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Public routes that do not require authentication.
 * The bid route uses a path prefix match so all /bid/* tokens are permitted.
 */
const PUBLIC_PATHS = new Set(["/login", "/register", "/terms", "/privacy"]);

function isPublicPath(pathname: string): boolean {
  if (PUBLIC_PATHS.has(pathname)) return true;
  // Allow all vendor bid submission routes: /bid/<token>
  if (pathname.startsWith("/bid/")) return true;
  return false;
}

export async function proxy(request: NextRequest) {
  if (isPublicPath(request.nextUrl.pathname)) {
    return NextResponse.next();
  }

  // Check session via NextAuth auth() helper
  const session = await auth();

  // Unauthenticated users are redirected to /login with a callbackUrl
  if (!session) {
    const loginUrl = new URL("/login", request.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const proxyConfig = {
  /*
   * Match all request paths except:
   * - _next/static  (static assets)
   * - _next/image   (image optimisation)
   * - favicon.ico
   * - public files with common extensions
   */
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)",
  ],
};
