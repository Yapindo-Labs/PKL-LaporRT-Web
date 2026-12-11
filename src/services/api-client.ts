import type { ApiErrorResponse } from "@/types/api";

const DEFAULT_API_URL = "http://localhost:8080/api/v1";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL;

export type QueryParams = Record<
  string,
  string | number | boolean | undefined | null
>;

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  query?: QueryParams;
  token?: string;
  body?: unknown;
}

export class ApiClientError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
  }
}

function appendQueryParams(url: URL, query?: QueryParams): void {
  if (!query) return;

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
}

function buildApiUrl(endpoint: string, query?: QueryParams): string {
  const cleanBase = API_BASE_URL.replace(/\/+$/, "");
  const cleanEndpoint = endpoint.replace(/^\/+/, "");
  const url = new URL(`${cleanBase}/${cleanEndpoint}`);
  appendQueryParams(url, query);
  return url.toString();
}

function buildInternalUrl(path: string, query?: QueryParams): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(cleanPath, "http://localhost");
  appendQueryParams(url, query);
  return `${url.pathname}${url.search}`;
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload &&
    typeof (payload as ApiErrorResponse).error === "string"
  ) {
    return (payload as ApiErrorResponse).error;
  }
  return fallback;
}

/**
 * Request langsung ke Backend Go (menggunakan header Authorization: Bearer).
 */
export async function apiRequest<TResponse>(
  endpoint: string,
  options: ApiRequestOptions = {}
): Promise<TResponse> {
  const { query, token, body, headers, ...fetchOptions } = options;
  const url = buildApiUrl(endpoint, query);

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has("Accept")) {
    requestHeaders.set("Accept", "application/json");
  }
  if (body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...fetchOptions,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiClientError(
      0,
      "Tidak dapat terhubung ke server. Periksa koneksi internet Anda."
    );
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message = extractErrorMessage(
      payload,
      "Terjadi kesalahan pada server"
    );
    throw new ApiClientError(response.status, message);
  }

  return payload as TResponse;
}

/**
 * Request dari browser ke Next.js Route Handler (/api/...) menggunakan cookie httpOnly.
 */
export async function internalApiRequest<TResponse>(
  path: string,
  options: Omit<ApiRequestOptions, "token"> = {}
): Promise<TResponse> {
  const { query, body, headers, ...fetchOptions } = options;
  const url = buildInternalUrl(path, query);

  const requestHeaders = new Headers(headers);
  if (!requestHeaders.has("Accept")) {
    requestHeaders.set("Accept", "application/json");
  }
  if (body !== undefined && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...fetchOptions,
      headers: requestHeaders,
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiClientError(
      0,
      "Tidak dapat terhubung ke server. Periksa koneksi internet Anda."
    );
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    if (
      response.status === 401 &&
      typeof window !== "undefined" &&
      !path.startsWith("/api/auth/login")
    ) {
      window.location.replace("/login");
    }

    const message = extractErrorMessage(
      payload,
      "Terjadi kesalahan pada server"
    );
    throw new ApiClientError(response.status, message);
  }

  return payload as TResponse;
}