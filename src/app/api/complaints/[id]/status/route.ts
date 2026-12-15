import { NextResponse, type NextRequest } from "next/server";
import { proxyWithAuth } from "@/lib/server-api";
import type {
  ApiSuccessResponse,
  Complaint,
  ComplaintStatus,
} from "@/types/api";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const VALID_STATUSES: ComplaintStatus[] = ["pending", "in_progress", "done"];

function parseComplaintId(rawId: string): number | null {
  if (!/^\d+$/.test(rawId)) return null;
  const parsed = Number(rawId);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const complaintId = parseComplaintId(id);
  if (!complaintId) {
    return NextResponse.json(
      { error: "ID pengaduan tidak valid" },
      { status: 400 }
    );
  }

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
  const nextStatus =
    typeof body.status === "string" &&
    VALID_STATUSES.includes(body.status as ComplaintStatus)
      ? (body.status as ComplaintStatus)
      : null;

  if (!nextStatus) {
    return NextResponse.json(
      { error: "Status pengaduan tidak valid" },
      { status: 400 }
    );
  }

  return proxyWithAuth<ApiSuccessResponse<Complaint>>(
    `/complaints/${complaintId}/status`,
    {
      method: "PATCH",
      body: {
        status: nextStatus,
      },
    }
  );
}