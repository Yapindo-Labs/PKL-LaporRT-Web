import { NextResponse, type NextRequest } from "next/server";
import { proxyWithAuth } from "@/lib/server-api";
import type {
  ApiPaginatedResponse,
  ApiSuccessResponse,
  Complaint,
  CreateComplaintRequest,
} from "@/types/api";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  return proxyWithAuth<ApiPaginatedResponse<Complaint>>("/complaints", {
    method: "GET",
    query: {
      page: searchParams.get("page") ?? undefined,
      per_page: searchParams.get("per_page") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      category_id: searchParams.get("category_id") ?? undefined,
      q: searchParams.get("q") ?? undefined,
    },
  });
}

export async function POST(request: NextRequest) {
  let body: CreateComplaintRequest;
  try {
    body = (await request.json()) as CreateComplaintRequest;
  } catch {
    return NextResponse.json(
      { error: "Format JSON tidak valid" },
      { status: 400 }
    );
  }

  return proxyWithAuth<ApiSuccessResponse<Complaint>>(
    "/complaints",
    {
      method: "POST",
      body,
    },
    201
  );
}