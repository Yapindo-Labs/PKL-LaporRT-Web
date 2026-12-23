import { NextResponse, type NextRequest } from "next/server";
import {
  AUTH_ROLE_COOKIE,
  AUTH_TOKEN_COOKIE,
  CLEAR_COOKIE_OPTIONS,
  getHomePathByRole,
  resolveSessionFromCookies,
} from "@/lib/auth-session";

const WARGA_PREFIXES = ["/aduan", "/profil"];
const ADMIN_PREFIX = "/admin";
const AUTH_ROUTES = ["/login", "/register"];

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get(AUTH_TOKEN_COOKIE)?.value;
  const roleCookie = request.cookies.get(AUTH_ROLE_COOKIE)?.value;
  const session = resolveSessionFromCookies(token, roleCookie);

  const isWargaRoute = WARGA_PREFIXES.some((prefix) =>
    matchesPrefix(pathname, prefix)
  );
  const isAdminRoute = matchesPrefix(pathname, ADMIN_PREFIX);
  const isAuthRoute = AUTH_ROUTES.some((route) =>
    matchesPrefix(pathname, route)
  );

  // 1. Belum login mencoba akses halaman warga atau admin -> lempar ke /login
  if ((isWargaRoute || isAdminRoute) && !session.isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    const response = NextResponse.redirect(loginUrl);
    if (session.isExpired) {
      response.cookies.set(AUTH_TOKEN_COOKIE, "", CLEAR_COOKIE_OPTIONS);
      response.cookies.set(AUTH_ROLE_COOKIE, "", CLEAR_COOKIE_OPTIONS);
    }
    return response;
  }

  // 2. Warga mencoba akses halaman admin -> lempar ke /aduan
  if (isAdminRoute && session.role !== "admin") {
    return NextResponse.redirect(new URL("/aduan", request.url));
  }

  // 3. Admin mencoba akses halaman khusus warga -> lempar ke /admin/aduan
  if (isWargaRoute && session.role === "admin") {
    return NextResponse.redirect(new URL("/admin/aduan", request.url));
  }

  // 4. Sudah login membuka /login atau /register -> arahkan sesuai role
  if (isAuthRoute && session.isAuthenticated && session.role) {
    return NextResponse.redirect(
      new URL(getHomePathByRole(session.role), request.url)
    );
  }

  // 5. Halaman utama "/" -> arahkan sesuai status login & role
  if (pathname === "/") {
    const target =
      session.isAuthenticated && session.role
        ? getHomePathByRole(session.role)
        : "/login";
    return NextResponse.redirect(new URL(target, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/register",
    "/aduan/:path*",
    "/profil/:path*",
    "/admin/:path*",
  ],
};