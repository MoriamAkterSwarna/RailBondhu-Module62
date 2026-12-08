import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

const apiUrl =
  process.env.API_UPSTREAM_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:5000";

type Role = "passenger" | "operator" | "admin";

const dashboardRole = (pathname: string): Role | null => {
  const match = pathname.match(
    /^\/dashboard\/(passenger|operator|admin)(?:\/|$)/,
  );
  return match ? (match[1] as Role) : null;
};

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const requiredRole = dashboardRole(pathname);

  if (requiredRole) {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    const role = session.user.role as Role | undefined;
    if (role !== requiredRole) {
      return NextResponse.redirect(
        new URL(`/dashboard/${role ?? "passenger"}`, request.url),
      );
    }
    return NextResponse.next();
  }

  const target = new URL(apiUrl);
  target.pathname = pathname;
  target.search = search;
  return NextResponse.rewrite(target);
}

export const config = {
  matcher: ["/api/((?!auth).*)", "/dashboard/:path*"],
};
