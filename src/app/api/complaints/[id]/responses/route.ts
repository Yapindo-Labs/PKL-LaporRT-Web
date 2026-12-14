import { NextResponse, type NextRequest } from "next/server";
import { proxyWithAuth } from "@/lib/server-api";
import type {
  ApiSuccessResponse,
  ComplaintResponse,
  CreateComplaintResponseRequest,
} from "@/types/api";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function parseComplaintId(rawId: string): number | null {
  if (!/^\d+$/.test(rawId)) return null;
  const parsed = Number(rawId);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const complaintId = parseComplaintId(id);
  if (!complaintId) {
    return NextResponse.json(
      { error: "ID pengaduan tidak valid" },
      { status: 400 }
    );
  }

  return proxyWithAuth<ApiSuccessResponse<ComplaintResponse[]>>(
    `/complaints/${complaintId}/responses`,
    {
      method: "GET",
    }
  );
}

export async function POST(request: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const complaintId = parseComplaintId(id);
  if (!complaintId) {
    return NextResponse.json(
      { error: "ID pengaduan tidak valid" },
      { status: 400 }
    );
  }

  let body: CreateComplaintResponseRequest;
  try {
    body = (await request.json()) as CreateComplaintResponseRequest;
  } catch {
    return NextResponse.json(
      { error: "Format JSON tidak valid" },
      { status: 400 }
    );
  }

  return proxyWithAuth<ApiSuccessResponse<ComplaintResponse>>(
    `/complaints/${complaintId}/responses`,
    {
      method: "POST",
      body: {
        message: typeof body.message === "string" ? body.message : "",
      },
    }
  );
}