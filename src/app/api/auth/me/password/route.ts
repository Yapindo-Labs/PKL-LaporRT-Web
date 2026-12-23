import { NextResponse, type NextRequest } from "next/server";
import { parseJsonObject, proxyWithAuth } from "@/lib/server-api";
import type { ApiSuccessResponse, ChangePasswordRequest } from "@/types/api";

export async function PUT(request: NextRequest) {
  const parsed = await parseJsonObject(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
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
