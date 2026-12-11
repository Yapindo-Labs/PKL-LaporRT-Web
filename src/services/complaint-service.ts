import {
  MOCK_API_ADMIN_STATS,
  MOCK_API_CATEGORIES,
  MOCK_API_COMPLAINT_DETAIL,
  MOCK_API_COMPLAINTS,
} from "@/data/api-mock";
import {
  ApiClientError,
  apiRequest,
  internalApiRequest,
} from "@/services/api-client";
import type {
  AdminStats,
  ApiPaginatedResponse,
  ApiSuccessResponse,
  Category,
  Complaint,
  ComplaintDetail,
  ComplaintListParams,
} from "@/types/api";

export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

export interface MockSimulationOptions {
  forceMock?: boolean;
  simulateError?: boolean;
  simulateEmpty?: boolean;
  delayMs?: number;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchComplaints(
  params: ComplaintListParams = {},
  mockOptions: MockSimulationOptions = {}
): Promise<ApiPaginatedResponse<Complaint>> {
  const shouldUseMock = USE_MOCK || Boolean(mockOptions.forceMock);

  if (!shouldUseMock) {
    return internalApiRequest<ApiPaginatedResponse<Complaint>>(
      "/api/complaints",
      {
        method: "GET",
        query: {
          page: params.page,
          per_page: params.per_page,
          status: params.status,
          category_id: params.category_id,
          q: params.q,
        },
      }
    );
  }

  await wait(mockOptions.delayMs ?? 350);

  if (mockOptions.simulateError) {
    throw new ApiClientError(500, "Terjadi kesalahan pada server");
  }

  const page = Math.max(1, params.page ?? 1);
  const perPage = Math.min(50, Math.max(1, params.per_page ?? 10));

  if (mockOptions.simulateEmpty) {
    return {
      data: [],
      meta: {
        page,
        per_page: perPage,
        total: 0,
      },
    };
  }

  const filtered = MOCK_API_COMPLAINTS.filter((item) => {
    if (params.status && item.status !== params.status) {
      return false;
    }
    if (params.category_id && item.category_id !== params.category_id) {
      return false;
    }
    if (
      params.q &&
      !item.title.toLowerCase().includes(params.q.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const startIndex = (page - 1) * perPage;
  const paginatedData = filtered.slice(startIndex, startIndex + perPage);

  return {
    data: paginatedData,
    meta: {
      page,
      per_page: perPage,
      total: filtered.length,
    },
  };
}

export async function fetchComplaintDetail(
  id: number,
  mockOptions: MockSimulationOptions = {}
): Promise<ApiSuccessResponse<ComplaintDetail>> {
  const shouldUseMock = USE_MOCK || Boolean(mockOptions.forceMock);

  if (!shouldUseMock) {
    return apiRequest<ApiSuccessResponse<ComplaintDetail>>(`/complaints/${id}`, {
      method: "GET",
    });
  }

  await wait(mockOptions.delayMs ?? 300);

  if (mockOptions.simulateError) {
    throw new ApiClientError(404, "Pengaduan tidak ditemukan");
  }

  const found = MOCK_API_COMPLAINTS.find((item) => item.id === id);
  if (!found) {
    throw new ApiClientError(404, "Pengaduan tidak ditemukan");
  }

  return {
    data: {
      ...MOCK_API_COMPLAINT_DETAIL,
      ...found,
      status_histories: MOCK_API_COMPLAINT_DETAIL.status_histories.map(
        (history) => ({
          ...history,
          complaint_id: found.id,
        })
      ),
    },
  };
}

export async function fetchCategories(
  onlyActive = false
): Promise<ApiSuccessResponse<Category[]>> {
  if (!USE_MOCK) {
    const result = await internalApiRequest<ApiSuccessResponse<Category[]>>(
      "/api/categories",
      {
        method: "GET",
      }
    );
    return {
      data: onlyActive
        ? result.data.filter((cat) => cat.is_active)
        : result.data,
    };
  }

  await wait(200);
  const items = onlyActive
    ? MOCK_API_CATEGORIES.filter((cat) => cat.is_active)
    : MOCK_API_CATEGORIES;

  return { data: items };
}

export async function fetchAdminStats(): Promise<
  ApiSuccessResponse<AdminStats>
> {
  if (!USE_MOCK) {
    return apiRequest<ApiSuccessResponse<AdminStats>>("/admin/stats", {
      method: "GET",
    });
  }

  await wait(250);
  return { data: MOCK_API_ADMIN_STATS };
}