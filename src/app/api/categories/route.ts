import { NextResponse, type NextRequest } from "next/server";
import { proxyWithAuth } from "@/lib/server-api";
import type {
  ApiSuccessResponse,
  Category,
  CreateCategoryRequest,
} from "@/types/api";

export async function GET() {
  return proxyWithAuth<ApiSuccessResponse<Category[]>>("/categories", {
    method: "GET",
  });
}

export async function POST(request: NextRequest) {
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
  if (typeof body.name !== "string" || !body.name.trim()) {
    return NextResponse.json(
      { error: "Nama kategori wajib diisi" },
      { status: 400 }
    );
  }

  const payload: CreateCategoryRequest = {
    name: body.name.trim(),
  };

  return proxyWithAuth<ApiSuccessResponse<Category>>(
    "/categories",
    {
      method: "POST",
      body: payload,
    },
    201
  );
}