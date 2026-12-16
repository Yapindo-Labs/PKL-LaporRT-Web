import { NextResponse, type NextRequest } from "next/server";
import { proxyWithAuth } from "@/lib/server-api";
import type { ApiSuccessResponse, ChangePasswordRequest } from "@/types/api";

export async function PUT(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Format JSON tidak valid" },
      { status: 400 }
    );
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json(
      { error: "Body request harus berupa objek JSON" },
      { status: 400 }
    );
  }

  const body = rawBody as Record<string, unknown>;
  if (
    typeof body.old_password !== "string" ||
    !body.old_password ||
    typeof body.new_password !== "string" ||
    !body.new_password
  ) {
    return NextResponse.json(
      { error: "Password lama dan password baru wajib diisi" },
      { status: 400 }
    );
  }

  const payload: ChangePasswordRequest = {
    old_password: body.old_password,
    new_password: body.new_password,
  };

  return proxyWithAuth<ApiSuccessResponse<{ message: string }>>(
    "/me/password",
    {
      method: "PUT",
      body: payload,
    }
  );
}