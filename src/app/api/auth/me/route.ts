import { proxyWithAuth } from "@/lib/server-api";
import type { ApiSuccessResponse, User } from "@/types/api";

export async function GET() {
  return proxyWithAuth<ApiSuccessResponse<User>>("/me", {
    method: "GET",
  });
}