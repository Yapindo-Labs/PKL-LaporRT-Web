import {
  MOCK_API_ADMIN_STATS,
  MOCK_API_CATEGORIES,
  MOCK_API_COMPLAINT_DETAIL,
  MOCK_API_COMPLAINTS,
  MOCK_API_USERS,
} from "@/data/api-mock";
import { ApiClientError, internalApiRequest } from "@/services/api-client";
import type {
  AdminStats,
  ApiPaginatedResponse,
  ApiSuccessResponse,
  Category,
  ChangePasswordRequest,
  Complaint,
  ComplaintDetail,
  ComplaintListParams,
  ComplaintResponse,
  CreateCategoryRequest,
  CreateComplaintRequest,
  CreateComplaintResponseRequest,
  UpdateCategoryRequest,
  UpdateComplaintRequest,
  UpdateComplaintStatusRequest,
  User,
} from "@/types/api";

export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

export interface MockSimulationOptions {
  forceMock?: boolean;
  simulateError?: boolean;
  simulateEmpty?: boolean;
  delayMs?: number;
}

const mockResponsesStore: Record<number, ComplaintResponse[]> = {};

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
    return internalApiRequest<ApiSuccessResponse<ComplaintDetail>>(
      `/api/complaints/${id}`,
      {
        method: "GET",
      }
    );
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

export async function fetchComplaintResponses(
  id: number
): Promise<ApiSuccessResponse<ComplaintResponse[]>> {
  if (!USE_MOCK) {
    return internalApiRequest<ApiSuccessResponse<ComplaintResponse[]>>(
      `/api/complaints/${id}/responses`,
      {
        method: "GET",
      }
    );
  }

  await wait(250);
  return {
    data: mockResponsesStore[id] ?? [],
  };
}

export async function createComplaintResponse(
  id: number,
  payload: CreateComplaintResponseRequest
): Promise<ApiSuccessResponse<ComplaintResponse>> {
  if (!USE_MOCK) {
    return internalApiRequest<ApiSuccessResponse<ComplaintResponse>>(
      `/api/complaints/${id}/responses`,
      {
        method: "POST",
        body: payload,
      }
    );
  }

  await wait(250);
  const trimmed = payload.message.trim();
  if (!trimmed) {
    throw new ApiClientError(400, "Isi tanggapan wajib diisi");
  }

  const existing = MOCK_API_COMPLAINTS.find((item) => item.id === id);
  if (!existing) {
    throw new ApiClientError(404, "Pengaduan tidak ditemukan");
  }
  if (existing.status === "done") {
    throw new ApiClientError(
      409,
      "Pengaduan yang sudah selesai tidak dapat diberi tanggapan"
    );
  }

  const created: ComplaintResponse = {
    id: Date.now(),
    complaint_id: id,
    user_id: existing.user_id,
    message: trimmed,
    user: {
      id: existing.user.id,
      name: existing.user.name,
      role: "resident",
    },
    created_at: new Date().toISOString(),
  };

  mockResponsesStore[id] = [...(mockResponsesStore[id] ?? []), created];
  return { data: created };
}

export async function createComplaint(
  payload: CreateComplaintRequest
): Promise<ApiSuccessResponse<Complaint>> {
  if (!USE_MOCK) {
    return internalApiRequest<ApiSuccessResponse<Complaint>>(
      "/api/complaints",
      {
        method: "POST",
        body: payload,
      }
    );
  }

  await wait(300);
  const category = MOCK_API_CATEGORIES.find(
    (cat) => cat.id === payload.category_id && cat.is_active
  );
  if (!category) {
    throw new ApiClientError(
      400,
      "Input tidak valid atau kategori tidak aktif"
    );
  }

  const now = new Date().toISOString();
  return {
    data: {
      id: Date.now(),
      user_id: 2,
      category_id: category.id,
      title: payload.title,
      body: payload.body,
      status: "pending",
      category: { id: category.id, name: category.name },
      user: { id: 2, name: "Budi Santoso", house_number: "A-12" },
      created_at: now,
      updated_at: now,
    },
  };
}

export async function updateComplaint(
  id: number,
  payload: UpdateComplaintRequest
): Promise<ApiSuccessResponse<Complaint>> {
  if (!USE_MOCK) {
    return internalApiRequest<ApiSuccessResponse<Complaint>>(
      `/api/complaints/${id}`,
      {
        method: "PATCH",
        body: payload,
      }
    );
  }

  await wait(300);
  const existing = MOCK_API_COMPLAINTS.find((item) => item.id === id);
  if (!existing) {
    throw new ApiClientError(404, "Pengaduan tidak ditemukan");
  }
  if (existing.status !== "pending") {
    throw new ApiClientError(
      409,
      "Pengaduan yang sudah diproses atau selesai tidak dapat diubah"
    );
  }

  const nextCategory = payload.category_id
    ? MOCK_API_CATEGORIES.find(
        (cat) => cat.id === payload.category_id && cat.is_active
      )
    : MOCK_API_CATEGORIES.find((cat) => cat.id === existing.category_id);

  if (!nextCategory) {
    throw new ApiClientError(
      400,
      "Data pembaruan tidak valid atau kategori tidak aktif"
    );
  }

  return {
    data: {
      ...existing,
      category_id: nextCategory.id,
      category: { id: nextCategory.id, name: nextCategory.name },
      title: payload.title ?? existing.title,
      body: payload.body ?? existing.body,
      updated_at: new Date().toISOString(),
    },
  };
}

export async function updateComplaintStatus(
  id: number,
  payload: UpdateComplaintStatusRequest
): Promise<ApiSuccessResponse<Complaint>> {
  if (!USE_MOCK) {
    return internalApiRequest<ApiSuccessResponse<Complaint>>(
      `/api/complaints/${id}/status`,
      {
        method: "PATCH",
        body: payload,
      }
    );
  }

  await wait(250);
  const existing = MOCK_API_COMPLAINTS.find((item) => item.id === id);
  if (!existing) {
    throw new ApiClientError(404, "Pengaduan tidak ditemukan");
  }

  return {
    data: {
      ...existing,
      status: payload.status,
      updated_at: new Date().toISOString(),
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

export async function createCategory(
  payload: CreateCategoryRequest
): Promise<ApiSuccessResponse<Category>> {
  if (!USE_MOCK) {
    return internalApiRequest<ApiSuccessResponse<Category>>("/api/categories", {
      method: "POST",
      body: payload,
    });
  }

  await wait(250);
  const trimmed = payload.name.trim();
  if (!trimmed) {
    throw new ApiClientError(400, "Nama kategori wajib diisi");
  }

  const now = new Date().toISOString();
  return {
    data: {
      id: Date.now(),
      name: trimmed,
      is_active: true,
      created_at: now,
      updated_at: now,
    },
  };
}

export async function updateCategory(
  id: number,
  payload: UpdateCategoryRequest
): Promise<ApiSuccessResponse<Category>> {
  if (!USE_MOCK) {
    return internalApiRequest<ApiSuccessResponse<Category>>(
      `/api/categories/${id}`,
      {
        method: "PATCH",
        body: payload,
      }
    );
  }

  await wait(250);
  const existing = MOCK_API_CATEGORIES.find((cat) => cat.id === id);
  if (!existing) {
    throw new ApiClientError(404, "Kategori tidak ditemukan");
  }

  return {
    data: {
      ...existing,
      name: payload.name !== undefined ? payload.name.trim() : existing.name,
      is_active:
        payload.is_active !== undefined ? payload.is_active : existing.is_active,
      updated_at: new Date().toISOString(),
    },
  };
}

export async function fetchCurrentUser(): Promise<ApiSuccessResponse<User>> {
  if (!USE_MOCK) {
    return internalApiRequest<ApiSuccessResponse<User>>("/api/auth/me", {
      method: "GET",
    });
  }

  await wait(200);
  return { data: MOCK_API_USERS.resident };
}

export async function updatePassword(
  payload: ChangePasswordRequest
): Promise<ApiSuccessResponse<{ message: string }>> {
  if (!USE_MOCK) {
    return internalApiRequest<ApiSuccessResponse<{ message: string }>>(
      "/api/auth/me/password",
      {
        method: "PUT",
        body: payload,
      }
    );
  }

  await wait(250);
  if (payload.old_password.trim().toLowerCase() === "salah") {
    throw new ApiClientError(400, "Password lama salah");
  }
  return {
    data: {
      message: "Password berhasil diperbarui",
    },
  };
}

export async function fetchAdminStats(): Promise<
  ApiSuccessResponse<AdminStats>
> {
  if (!USE_MOCK) {
    return internalApiRequest<ApiSuccessResponse<AdminStats>>(
      "/api/admin/stats",
      {
        method: "GET",
      }
    );
  }

  await wait(250);
  return { data: MOCK_API_ADMIN_STATS };
}