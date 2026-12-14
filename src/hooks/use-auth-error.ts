"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { ApiClientError } from "@/services/api-client";

export function useAuthError() {
  const router = useRouter();

  const handleUnauthorized = useCallback(
    (error: unknown): boolean => {
      if (error instanceof ApiClientError && error.status === 401) {
        router.replace("/login");
        return true;
      }
      return false;
    },
    [router]
  );

  return { handleUnauthorized };
}