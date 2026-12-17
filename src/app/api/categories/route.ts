import { NextResponse, type NextRequest } from "next/server";
import { parseJsonObject, proxyWithAuth } from "@/lib/server-api";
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
  const parsed = await parseJsonObject(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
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
