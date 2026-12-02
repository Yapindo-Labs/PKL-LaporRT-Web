export type UserRole = "resident" | "admin";

export type ComplaintStatus = "pending" | "in_progress" | "done";

export interface User {
  id: number;
  name: string;
  house_number: string;
  username: string;
  role: UserRole;
  created_at?: string;
}

export interface Complaint {
  id: number;
  user_id: number;
  title: string;
  body: string;
  status: ComplaintStatus;
  response: string | null;
  created_at: string;
  updated_at: string;
}

export interface RegisterPayload {
  name: string;
  house_number: string;
  username: string;
  password: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface CreateComplaintPayload {
  title: string;
  body: string;
}

export interface UpdateComplaintPayload {
  status: ComplaintStatus;
  response: string;
}

export interface ApiError {
  error: string;
}