import type { ComplaintStatus } from "@/components/shared/status-badge";

export type { ComplaintStatus };

export type UserRole = "resident" | "admin";

// === Amplop Response Baku (docs/api.md) ===
export interface PaginationMeta {
  page: number;
  per_page: number;
  total: number;
}

export interface ApiSuccessResponse<T> {
  data: T;
}

export interface ApiPaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ApiErrorResponse {
  error: string;
}

// === Entitas Utama ===
export interface User {
  id: number;
  name: string;
  house_number: string;
  username: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ComplaintCategorySummary {
  id: number;
  name: string;
}

export interface ComplaintUserSummary {
  id: number;
  name: string;
  house_number: string;
}

export interface Complaint {
  id: number;
  user_id: number;
  category_id: number;
  title: string;
  body: string;
  status: ComplaintStatus;
  category: ComplaintCategorySummary;
  user: ComplaintUserSummary;
  created_at: string;
  updated_at: string;
}

export interface ComplaintStatusHistory {
  id: number;
  complaint_id: number;
  from_status: ComplaintStatus | null;
  to_status: ComplaintStatus;
  changed_by: {
    id: number;
    name: string;
    role: UserRole;
  };
  created_at: string;
}

export interface ComplaintDetail extends Complaint {
  status_histories: ComplaintStatusHistory[];
}

export interface ComplaintResponse {
  id: number;
  complaint_id: number;
  user_id: number;
  message: string;
  user: {
    id: number;
    name: string;
    role: UserRole;
  };
  created_at: string;
}

export interface AdminStats {
  by_status: Record<ComplaintStatus, number>;
  by_category: {
    category_id: number;
    category_name: string;
    total: number;
  }[];
  last_7_days: {
    date: string;
    total: number;
  }[];
}

// === Parameter Query & Request Body ===
export interface ComplaintListParams {
  page?: number;
  per_page?: number;
  status?: ComplaintStatus;
  category_id?: number;
  q?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponseData {
  token: string;
  user: User;
}

export interface RegisterRequest {
  name: string;
  house_number: string;
  username: string;
  password: string;
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}

export interface CreateComplaintRequest {
  category_id: number;
  title: string;
  body: string;
}

export interface UpdateComplaintRequest {
  category_id?: number;
  title?: string;
  body?: string;
}

export interface UpdateComplaintStatusRequest {
  status: ComplaintStatus;
}

export interface CreateComplaintResponseRequest {
  message: string;
}

export interface CreateCategoryRequest {
  name: string;
}

export interface UpdateCategoryRequest {
  name?: string;
  is_active?: boolean;
}