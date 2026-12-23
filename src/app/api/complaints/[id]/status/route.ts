import { NextResponse, type NextRequest } from "next/server";
import { parseJsonObject, proxyWithAuth } from "@/lib/server-api";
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

  const parsed = await parseJsonObject(request);
  if (!parsed.ok) return parsed.response;

  const body = parsed.data;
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
