import { NextResponse } from "next/server";
import {
  AUTH_ROLE_COOKIE,
  AUTH_TOKEN_COOKIE,
  CLEAR_COOKIE_OPTIONS,
} from "@/lib/auth-session";

export async function POST() {
  const response = NextResponse.json(
    { data: { message: "Berhasil keluar" } },
    { status: 200 }
  );

  response.cookies.set(AUTH_TOKEN_COOKIE, "", CLEAR_COOKIE_OPTIONS);
  response.cookies.set(AUTH_ROLE_COOKIE, "", CLEAR_COOKIE_OPTIONS);

  return response;
}