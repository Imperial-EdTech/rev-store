import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySession } from "@/lib/auth/session";

/**
 * Admin pages redirect to /admin/login when there's no valid admin session.
 * (This is for navigation only. Data is protected by requireAdmin() in every
 * admin API route, so the pages hold nothing sensitive by themselves.)
 */

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isAdminPage =
    (pathname.startsWith("/admin") && pathname !== "/admin/login") || pathname.startsWith("/revlearn/admin");
  if (isAdminPage) {
    const session = await verifySession(request.cookies.get(ADMIN_COOKIE)?.value);
    if (session?.role !== "admin") {
      const login = new URL("/admin/login", request.url);
      login.searchParams.set("next", pathname + search);
      return NextResponse.redirect(login);
    }
  }

  return NextResponse.next();
}

export const config = {
  // Node.js runtime, like the API routes: both then read the same environment.
  // On the Edge runtime, the dev server kept the AUTH_SESSION_SECRET it started
  // with while sign-in picked up edits to .env.local, so a valid sign-in was
  // bounced back to /admin/login.
  runtime: "nodejs",
  matcher: ["/admin/:path*", "/revlearn/admin/:path*"],
};
