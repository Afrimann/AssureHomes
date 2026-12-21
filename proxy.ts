// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedProviderSections = new Set([
  "dashboard",
  "ads",
  "analytics",
  "inquiries",
  "faq",
  "addbank",
  "change-password",
  "post",
  "verification",
]);

export default function proxy(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  const path = req.nextUrl.pathname;
  const providerSegments = path.split("/").filter(Boolean);
  const providerToken = providerSegments[1]?.toLowerCase();
  // Public token pages share this prefix with protected provider routes.
  const isPublicProviderRoute =
    providerSegments[0] === "provider" &&
    !!providerToken &&
    !protectedProviderSections.has(providerToken) &&
    (providerSegments.length === 2 ||
      (providerSegments.length === 3 &&
        providerSegments[2]?.toLowerCase() === "ads"));

  if (isPublicProviderRoute) {
    return NextResponse.next();
  }

  // If there's no token, redirect to login
  if (!token) {
    if (
      // path.startsWith('/dashboard') ||
      path.startsWith("/provider") ||
      path.startsWith("/workspace") || path.startsWith("/messages")
    ) {
      return NextResponse.redirect(new URL("/auth/login", req.url));
    }
    return NextResponse.next();
  }

  // Extract role from token (if encoded) or store in cookie
  const userRole = req.cookies.get("role")?.value;
  if (path.startsWith("/provider") && userRole !== "service_provider") {
    return NextResponse.redirect(new URL("/unauthorized", req.url));
  }

  if (path.startsWith("/workspace") && userRole !== "admin") {
    return NextResponse.redirect(new URL("/unauthorized", req.url));
  }
  if (path.startsWith("/messages") && userRole !== "customer") {
    return NextResponse.redirect(new URL("/unauthorized", req.url));
  }

  return NextResponse.next();
}

// Apply middleware to specific routes
export const config = {
  matcher: [
    // '/dashboard/:path*',
    "/provider/:path*",
    "/workspace/:path*",
    "/messages/:path*",
    "/favourites/:path*",
  ],
};
