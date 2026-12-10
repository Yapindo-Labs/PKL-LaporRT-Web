import type {
  AdminStats,
  Category,
  Complaint,
  ComplaintDetail,
  ComplaintResponse,
  User,
} from "@/types/api";

export const MOCK_API_USERS: Record<"resident" | "admin", User> = {
  resident: {
    id: 2,
    name: "Budi Santoso",
    house_number: "A-12",
    username: "budi.santoso",
    role: "resident",
    created_at: "2026-12-03T08:00:00Z",
    updated_at: "2026-12-03T08:00:00Z",
  },
  admin: {
    id: 1,
    name: "Pak RT",
    house_number: "A-01",
    username: "pak.rt",
    role: "admin",
    created_at: "2026-12-01T07:00:00Z",
    updated_at: "2026-12-01T07:00:00Z",
  },
};

export const MOCK_API_CATEGORIES: Category[] = [
  {
    id: 1,
    name: "Infrastruktur & Jalan",
    is_active: true,
    created_at: "2026-12-02T07:00:00Z",
    updated_at: "2026-12-02T07:00:00Z",
  },
  {
    id: 2,
    name: "Kebersihan & Sampah",
    is_active: true,
    created_at: "2026-12-02T07:05:00Z",
    updated_at: "2026-12-03T06:00:00Z",
  },
  {
    id: 3,
    name: "Keamanan & Ronda",
    is_active: true,
    created_at: "2026-12-03T09:00:00Z",
    updated_at: "2026-12-03T09:00:00Z",
  },
  {
    id: 4,
    name: "Banjir Musiman",
    is_active: false,
    created_at: "2026-12-01T08:00:00Z",
    updated_at: "2026-12-03T09:15:00Z",
  },
];

export const MOCK_API_COMPLAINTS: Complaint[] = [
  {
    id: 10,
    user_id: 2,
    category_id: 1,
    title: "Lampu jalan mati di depan Blok A",
    body: "Lampu PJU di depan rumah A-10 mati sejak 3 hari lalu.",
    status: "pending",
    category: {
      id: 1,
      name: "Infrastruktur & Jalan",
    },
    user: {
      id: 2,
      name: "Budi Santoso",
      house_number: "A-12",
    },
    created_at: "2026-12-03T10:00:00Z",
    updated_at: "2026-12-03T10:00:00Z",
  },
  {
    id: 9,
    user_id: 3,
    category_id: 2,
    title: "Bak sampah komunal Blok B penuh belum diangkut",
    body: "Sampah rumah tangga di ujung Blok B sudah meluber ke jalan gang.",
    status: "in_progress",
    category: {
      id: 2,
      name: "Kebersihan & Sampah",
    },
    user: {
      id: 3,
      name: "Sri Wahyuni",
      house_number: "B-07",
    },
    created_at: "2026-12-02T14:20:00Z",
    updated_at: "2026-12-03T08:15:00Z",
  },
  {
    id: 8,
    user_id: 2,
    category_id: 3,
    title: "Lampu pos ronda putus kabelnya",
    body: "Kabel lampu utama di pos ronda selatan terputus tertimpa dahan pohon.",
    status: "done",
    category: {
      id: 3,
      name: "Keamanan & Ronda",
    },
    user: {
      id: 2,
      name: "Budi Santoso",
      house_number: "A-12",
    },
    created_at: "2026-11-30T21:03:00Z",
    updated_at: "2026-12-01T16:45:00Z",
  },
  {
    id: 7,
    user_id: 4,
    category_id: 1,
    title: "Saluran air depan rumah C-04 tersumbat lumpur",
    body: "Air meluap ke jalan setiap kali hujan deras lebih dari 30 menit.",
    status: "pending",
    category: {
      id: 1,
      name: "Infrastruktur & Jalan",
    },
    user: {
      id: 4,
      name: "Hendra Kusuma",
      house_number: "C-04",
    },
    created_at: "2026-11-29T07:18:00Z",
    updated_at: "2026-11-29T07:18:00Z",
  },
];

export const MOCK_API_COMPLAINT_DETAIL: ComplaintDetail = {
  ...MOCK_API_COMPLAINTS[1],
  status_histories: [
    {
      id: 1,
      complaint_id: 9,
      from_status: null,
      to_status: "pending",
      changed_by: {
        id: 3,
        name: "Sri Wahyuni",
        role: "resident",
      },
      created_at: "2026-12-02T14:20:00Z",
    },
    {
      id: 2,
      complaint_id: 9,
      from_status: "pending",
      to_status: "in_progress",
      changed_by: {
        id: 1,
        name: "Pak RT",
        role: "admin",
      },
      created_at: "2026-12-03T08:15:00Z",
    },
  ],
};

export const MOCK_API_RESPONSES: ComplaintResponse[] = [
  {
    id: 1,
    complaint_id: 9,
    user_id: 1,
    message:
      "Terima kasih laporannya Bu Sri, pagi ini petugas kebersihan cek ke lokasi.",
    user: {
      id: 1,
      name: "Pak RT",
      role: "admin",
    },
    created_at: "2026-12-03T08:16:00Z",
  },
];

export const MOCK_API_ADMIN_STATS: AdminStats = {
  by_status: {
    pending: 12,
    in_progress: 5,
    done: 25,
  },
  by_category: [
    {
      category_id: 1,
      category_name: "Infrastruktur & Jalan",
      total: 18,
    },
    {
      category_id: 2,
      category_name: "Kebersihan & Sampah",
      total: 14,
    },
  ],
  last_7_days: [
    { date: "2026-11-27", total: 4 },
    { date: "2026-11-28", total: 6 },
    { date: "2026-11-29", total: 0 },
    { date: "2026-11-30", total: 8 },
    { date: "2026-12-01", total: 7 },
    { date: "2026-12-02", total: 9 },
    { date: "2026-12-03", total: 8 },
  ],
};