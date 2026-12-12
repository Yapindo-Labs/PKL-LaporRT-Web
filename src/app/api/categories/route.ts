import { proxyWithAuth } from "@/lib/server-api";
import type { ApiSuccessResponse, Category } from "@/types/api";

export async function GET() {
  return proxyWithAuth<ApiSuccessResponse<Category[]>>("/categories", {
    method: "GET",
  });
}