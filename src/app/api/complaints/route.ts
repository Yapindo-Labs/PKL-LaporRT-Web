import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import {
  AUTH_ROLE_COOKIE,
  AUTH_TOKEN_COOKIE,
  CLEAR_COOKIE_OPTIONS,
} from "@/lib/auth-session";
import { ApiClientError, apiRequest } from "@/services/api-client";
import type { ApiPaginatedResponse, Complaint } from "@/types/api";

export async function GET(request: NextRequest) {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value;

  if (!token) {
    return NextResponse.json(
      { error: "Token tidak valid atau telah kedaluwarsa" },
      { status: 401 }
    );
  }

  const { searchParams } = request.nextUrl;
  const page = searchParams.get("page") ?? undefined;
  const perPage = searchParams.get("per_page") ?? undefined;
  const status = searchParams.get("status") ?? undefined;
  const categoryId = searchParams.get("category_id") ?? undefined;
  const q = searchParams.get("q") ?? undefined;

  try {
    const result = await apiRequest<ApiPaginatedResponse<Complaint>>(
      "/complaints",
      {
        method: "GET",
        token,
        query: {
          page,
          per_page: perPage,
          status,
          category_id: categoryId,
          q,
        },
      }
    );

    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (err instanceof ApiClientError) {
      const response = NextResponse.json(
        { error: err.message },
        { status: err.status || 500 }
      );
      if (err.status === 401) {
        response.cookies.set(AUTH_TOKEN_COOKIE, "", CLEAR_COOKIE_OPTIONS);
        response.cookies.set(AUTH_ROLE_COOKIE, "", CLEAR_COOKIE_OPTIONS);
      }
      return response;
    }

    return NextResponse.json(
      { error: "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}