import { proxyWithAuth } from "@/lib/server-api";
import type { AdminStats, ApiSuccessResponse } from "@/types/api";

export async function GET() {
  return proxyWithAuth<ApiSuccessResponse<AdminStats>>("/admin/stats", {
    method: "GET",
  });
}