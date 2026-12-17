import { NextResponse } from "next/server";
import {
  AUTH_COOKIE_OPTIONS,
  AUTH_ROLE_COOKIE,
  AUTH_TOKEN_COOKIE,
} from "@/lib/auth-session";
import { parseJsonObject } from "@/lib/server-api";
import { ApiClientError, apiRequest } from "@/services/api-client";
import type {
  ApiSuccessResponse,
  LoginRequest,
  LoginResponseData,
} from "@/types/api";

export async function POST(request: Request) {
  const parsed = await parseJsonObject(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
  if (
    typeof body.username !== "string" ||
    !body.username.trim() ||
    typeof body.password !== "string" ||
    !body.password
  ) {
    return NextResponse.json(
      { error: "Username dan password wajib diisi" },
      { status: 400 }
    );
  }

  const payload: LoginRequest = {
    username: body.username.trim(),
    password: body.password,
  };

  try {
    const result = await apiRequest<ApiSuccessResponse<LoginResponseData>>(
      "/auth/login",
      {
        method: "POST",
        body: payload,
      }
    );

    const { token, user } = result.data;

    const response = NextResponse.json({ data: { user } }, { status: 200 });
    response.cookies.set(AUTH_TOKEN_COOKIE, token, AUTH_COOKIE_OPTIONS);
    response.cookies.set(AUTH_ROLE_COOKIE, user.role, AUTH_COOKIE_OPTIONS);

    return response;
  } catch (err) {
    if (err instanceof ApiClientError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.status || 500 }
      );
    }
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
