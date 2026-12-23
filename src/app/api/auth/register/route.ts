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
  LoginResponseData,
  RegisterRequest,
  User,
} from "@/types/api";

export async function POST(request: Request) {
  const parsed = await parseJsonObject(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
  if (
    typeof body.name !== "string" ||
    !body.name.trim() ||
    typeof body.house_number !== "string" ||
    !body.house_number.trim() ||
    typeof body.username !== "string" ||
    !body.username.trim() ||
    typeof body.password !== "string" ||
    !body.password
  ) {
    return NextResponse.json(
      { error: "Nama, nomor rumah, username, dan password wajib diisi" },
      { status: 400 }
    );
  }

  const payload: RegisterRequest = {
    name: body.name.trim(),
    house_number: body.house_number.trim(),
    username: body.username.trim(),
    password: body.password,
  };

  try {
    const created = await apiRequest<ApiSuccessResponse<User>>(
      "/auth/register",
      {
        method: "POST",
        body: payload,
      }
    );

    try {
      const loginResult = await apiRequest<
        ApiSuccessResponse<LoginResponseData>
      >("/auth/login", {
        method: "POST",
        body: {
          username: payload.username,
          password: payload.password,
        },
      });

      const response = NextResponse.json(
        { data: { user: loginResult.data.user, autoLoggedIn: true } },
        { status: 201 }
      );
      response.cookies.set(
        AUTH_TOKEN_COOKIE,
        loginResult.data.token,
        AUTH_COOKIE_OPTIONS
      );
      response.cookies.set(
        AUTH_ROLE_COOKIE,
        loginResult.data.user.role,
        AUTH_COOKIE_OPTIONS
      );
      return response;
    } catch {
      return NextResponse.json(
        { data: { user: created.data, autoLoggedIn: false } },
        { status: 201 }
      );
    }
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
