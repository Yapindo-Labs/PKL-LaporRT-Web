import type { ComplaintStatus } from "@/components/shared/status-badge";

export interface StatusStatItem {
  status: ComplaintStatus;
  label: string;
  count: number;
  barClassName: string;
  dotClassName: string;
}

export interface CategoryStatItem {
  category: string;
  count: number;
}

export interface DailyStatItem {
  dateLabel: string;
  count: number;
}

export interface AdminStatisticsData {
  totalComplaints: number;
  byStatus: StatusStatItem[];
  byCategory: CategoryStatItem[];
  last7DaysTotal: number;
  last7Days: DailyStatItem[];
}

export const MOCK_ADMIN_STATISTICS: AdminStatisticsData = {
  totalComplaints: 47,
  byStatus: [
    {
      status: "pending",
      label: "Menunggu",
      count: 9,
      barClassName: "bg-[#C98212]",
      dotClassName: "bg-[#C98212]",
    },
    {
      status: "in_progress",
      label: "Diproses",
      count: 6,
      barClassName: "bg-[#3360B5]",
      dotClassName: "bg-[#3360B5]",
    },
    {
      status: "done",
      label: "Selesai",
      count: 32,
      barClassName: "bg-[#2E8555]",
      dotClassName: "bg-[#2E8555]",
    },
  ],
  byCategory: [
    { category: "Kebersihan", count: 14 },
    { category: "Saluran Air", count: 11 },
    { category: "Penerangan Jalan", count: 10 },
    { category: "Keamanan", count: 7 },
    { category: "Fasilitas Umum", count: 5 },
  ],
  last7DaysTotal: 10,
  last7Days: [
    { dateLabel: "27 Nov", count: 1 },
    { dateLabel: "28 Nov", count: 0 },
    { dateLabel: "29 Nov", count: 2 },
    { dateLabel: "30 Nov", count: 1 },
    { dateLabel: "1 Des", count: 3 },
    { dateLabel: "2 Des", count: 1 },
    { dateLabel: "3 Des", count: 2 },
  ],
};

