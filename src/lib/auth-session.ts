import type { UserRole } from "@/types/api";

export const AUTH_TOKEN_COOKIE = "lapor_rt_token";
export const AUTH_ROLE_COOKIE = "lapor_rt_role";

const TWENTY_FOUR_HOURS_SECONDS = 60 * 60 * 24;

export const AUTH_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: TWENTY_FOUR_HOURS_SECONDS,
};

export const CLEAR_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 0,
};

interface JwtPayload {
  exp?: number;
  role?: string;
}

function decodeBase64Url(input: string): string {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(
    base64.length + ((4 - (base64.length % 4)) % 4),
    "="
  );
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function parseJwtPayload(token: string): JwtPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3 || !parts[1]) {
      return null;
    }
    const decoded = decodeBase64Url(parts[1]);
    return JSON.parse(decoded) as JwtPayload;
  } catch {
    return null;
  }
}

export function isValidUserRole(value: unknown): value is UserRole {
  return value === "resident" || value === "admin";
}

export function getHomePathByRole(role: UserRole): string {
  return role === "admin" ? "/admin/aduan" : "/aduan";
}

export function resolveSessionFromCookies(
  token?: string,
  roleCookie?: string
): { isAuthenticated: boolean; role: UserRole | null; isExpired: boolean } {
  if (!token) {
    return { isAuthenticated: false, role: null, isExpired: false };
  }

  const payload = parseJwtPayload(token);
  if (!payload) {
    return { isAuthenticated: false, role: null, isExpired: true };
  }

  if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
    return { isAuthenticated: false, role: null, isExpired: true };
  }

  const resolvedRole = isValidUserRole(payload.role)
    ? payload.role
    : isValidUserRole(roleCookie)
      ? roleCookie
      : null;

  if (!resolvedRole) {
    return { isAuthenticated: false, role: null, isExpired: false };
  }

  return {
    isAuthenticated: true,
    role: resolvedRole,
    isExpired: false,
  };
}