import type { ComplaintStatus } from "@/components/shared/status-badge";

export interface ComplaintItem {
  id: string;
  title: string;
  category: string;
  status: ComplaintStatus;
  commentsCount: number;
  submittedAtFull: string;
  submittedAtShort: string;
}

export const COMPLAINT_CATEGORIES = [
  "Penerangan Jalan",
  "Keamanan",
  "Kebersihan",
  "Infrastruktur",
] as const;

export const MOCK_COMPLAINTS: ComplaintItem[] = [
  {
    id: "ADU-001",
    title: "Lampu jalan depan rumah B-07 mati sejak Senin",
    category: "Penerangan Jalan",
    status: "pending",
    commentsCount: 0,
    submittedAtFull: "3 Des 2026, 19.42",
    submittedAtShort: "3 Des",
  },
  {
    id: "ADU-002",
    title: "Lampu taman bermain berkedip terus",
    category: "Penerangan Jalan",
    status: "in_progress",
    commentsCount: 2,
    submittedAtFull: "28 Nov 2026, 08.15",
    submittedAtShort: "28 Nov",
  },
  {
    id: "ADU-003",
    title: "Lampu pos ronda putus kabelnya",
    category: "Keamanan",
    status: "done",
    commentsCount: 3,
    submittedAtFull: "19 Nov 2026, 21.03",
    submittedAtShort: "19 Nov",
  },
  {
    id: "ADU-004",
    title: "Tiang lampu gang 3 miring kena truk",
    category: "Penerangan Jalan",
    status: "done",
    commentsCount: 4,
    submittedAtFull: "2 Nov 2026, 16.27",
    submittedAtShort: "2 Nov",
  },
];
