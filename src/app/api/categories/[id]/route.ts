import { NextResponse, type NextRequest } from "next/server";
import { parseJsonObject, proxyWithAuth } from "@/lib/server-api";
import type {
  ApiSuccessResponse,
  Category,
  UpdateCategoryRequest,
} from "@/types/api";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function parseCategoryId(rawId: string): number | null {
  if (!/^\d+$/.test(rawId)) return null;
  const parsed = Number(rawId);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const categoryId = parseCategoryId(id);
  if (!categoryId) {
    return NextResponse.json(
      { error: "ID kategori tidak valid" },
      { status: 400 }
    );
  }

  const parsed = await parseJsonObject(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
  const payload: UpdateCategoryRequest = {};

  if ("name" in body && body.name !== undefined) {
    if (typeof body.name !== "string" || !body.name.trim()) {
      return NextResponse.json(
        { error: "Nama kategori wajib diisi" },
        { status: 400 }
      );
    }
    payload.name = body.name.trim();
  }

  if ("is_active" in body && body.is_active !== undefined) {
    if (typeof body.is_active !== "boolean") {
      return NextResponse.json(
        { error: "Status aktif kategori harus berupa boolean" },
        { status: 400 }
      );
    }
    payload.is_active = body.is_active;
  }

  if (payload.name === undefined && payload.is_active === undefined) {
    return NextResponse.json(
      { error: "Minimal satu field (name atau is_active) wajib diisi" },
      { status: 400 }
    );
  }

  return proxyWithAuth<ApiSuccessResponse<Category>>(
    `/categories/${categoryId}`,
    {
      method: "PATCH",
      body: payload,
    }
  );
}
