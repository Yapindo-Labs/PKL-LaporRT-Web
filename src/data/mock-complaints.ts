import type { ComplaintStatus } from "@/components/shared/status-badge";

export type ComplaintActorRole = "resident" | "admin";

export interface ComplaintStatusHistory {
  id: number;
  fromStatus: ComplaintStatus | null;
  toStatus: ComplaintStatus;
  changedByName: string;
  changedByRole: ComplaintActorRole;
  createdAtFull: string;
  createdAtShort: string;
}

export interface ComplaintResponseItem {
  id: number;
  userName: string;
  userRole: ComplaintActorRole;
  userTitle?: string;
  message: string;
  createdAtShort: string;
}

export interface ComplaintItem {
  id: string;
  title: string;
  category: string;
  description: string;
  status: ComplaintStatus;
  commentsCount: number;
  submittedAtFull: string;
  submittedAtShort: string;
  reporterName: string;
  reporterHouseNumber: string;
  statusHistories: ComplaintStatusHistory[];
  responses: ComplaintResponseItem[];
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
    description:
      "Lampu PJU tepat di depan rumah saya mati sejak Senin malam. Jalan jadi gelap dari ujung gang sampai warung Bu Endang.",
    status: "pending",
    commentsCount: 0,
    submittedAtFull: "3 Des 2026, 19.42",
    submittedAtShort: "3 Des",
    reporterName: "Sri Wahyuni",
    reporterHouseNumber: "B-07",
    statusHistories: [
      {
        id: 1,
        fromStatus: null,
        toStatus: "pending",
        changedByName: "Sri Wahyuni",
        changedByRole: "resident",
        createdAtFull: "3 Des 2026, 19.42",
        createdAtShort: "3 Des, 19.42",
      },
    ],
    responses: [],
  },
  {
    id: "ADU-002",
    title: "Lampu taman bermain berkedip terus",
    category: "Penerangan Jalan",
    description:
      "Lampu di taman bermain dekat musala berkedip-kedip sejak minggu lalu, malam hari jadi gelap separuh. Anak-anak masih sering main sampai Isya, takut ada yang jatuh.",
    status: "in_progress",
    commentsCount: 3,
    submittedAtFull: "28 Nov 2026, 08.15",
    submittedAtShort: "28 Nov",
    reporterName: "Sri Wahyuni",
    reporterHouseNumber: "B-07",
    statusHistories: [
      {
        id: 1,
        fromStatus: null,
        toStatus: "pending",
        changedByName: "Sri Wahyuni",
        changedByRole: "resident",
        createdAtFull: "28 Nov 2026, 08.15",
        createdAtShort: "28 Nov, 08.15",
      },
      {
        id: 2,
        fromStatus: "pending",
        toStatus: "in_progress",
        changedByName: "Pak Darmanto",
        changedByRole: "admin",
        createdAtFull: "28 Nov 2026, 10.01",
        createdAtShort: "28 Nov, 10.01",
      },
    ],
    responses: [
      {
        id: 1,
        userName: "Pak Darmanto",
        userRole: "admin",
        userTitle: "Ketua RT",
        message:
          "Terima kasih Bu Sri. Sudah saya catat, Sabtu pagi petugas listrik kelurahan cek ke taman.",
        createdAtShort: "28 Nov, 10.02",
      },
      {
        id: 2,
        userName: "Sri Wahyuni",
        userRole: "resident",
        message:
          "Baik Pak. Kalau bisa sekalian lampu di pojok dekat ayunan, itu juga redup.",
        createdAtShort: "28 Nov, 10.40",
      },
      {
        id: 3,
        userName: "Pak Darmanto",
        userRole: "admin",
        userTitle: "Ketua RT",
        message:
          "Petugas sudah datang, ballast-nya rusak. Suku cadang dipesan, perkiraan pasang Rabu.",
        createdAtShort: "30 Nov, 09.11",
      },
    ],
  },
  {
    id: "ADU-003",
    title: "Lampu pos ronda putus kabelnya",
    category: "Keamanan",
    description:
      "Kabel lampu utama di pos ronda dekat gerbang selatan terputus tertimpa dahan pohon.",
    status: "done",
    commentsCount: 3,
    submittedAtFull: "19 Nov 2026, 21.03",
    submittedAtShort: "19 Nov",
    reporterName: "Sri Wahyuni",
    reporterHouseNumber: "B-07",
    statusHistories: [
      {
        id: 1,
        fromStatus: null,
        toStatus: "pending",
        changedByName: "Sri Wahyuni",
        changedByRole: "resident",
        createdAtFull: "19 Nov 2026, 21.03",
        createdAtShort: "19 Nov, 21.03",
      },
      {
        id: 2,
        fromStatus: "pending",
        toStatus: "in_progress",
        changedByName: "Pak Darmanto",
        changedByRole: "admin",
        createdAtFull: "20 Nov 2026, 08.30",
        createdAtShort: "20 Nov, 08.30",
      },
      {
        id: 3,
        fromStatus: "in_progress",
        toStatus: "done",
        changedByName: "Pak Darmanto",
        changedByRole: "admin",
        createdAtFull: "20 Nov 2026, 16.45",
        createdAtShort: "20 Nov, 16.45",
      },
    ],
    responses: [
      {
        id: 1,
        userName: "Pak Darmanto",
        userRole: "admin",
        userTitle: "Ketua RT",
        message:
          "Laporan diterima Bu, pagi ini tim keamanan cek kabel dan dahan pohon di pos ronda.",
        createdAtShort: "20 Nov, 08.32",
      },
      {
        id: 2,
        userName: "Sri Wahyuni",
        userRole: "resident",
        message: "Siap Pak, terima kasih respons cepatnya.",
        createdAtShort: "20 Nov, 09.05",
      },
      {
        id: 3,
        userName: "Pak Darmanto",
        userRole: "admin",
        userTitle: "Ketua RT",
        message:
          "Kabel sudah disambung ulang dan lampu pos ronda sudah menyala normal kembali.",
        createdAtShort: "20 Nov, 16.45",
      },
    ],
  },
  {
    id: "ADU-004",
    title: "Tiang lampu gang 3 miring kena truk",
    category: "Penerangan Jalan",
    description:
      "Tiang lampu di tikungan gang 3 miring sekitar 20 derajat setelah tersenggol truk pengangkut material.",
    status: "done",
    commentsCount: 2,
    submittedAtFull: "2 Nov 2026, 16.27",
    submittedAtShort: "2 Nov",
    reporterName: "Sri Wahyuni",
    reporterHouseNumber: "B-07",
    statusHistories: [
      {
        id: 1,
        fromStatus: null,
        toStatus: "pending",
        changedByName: "Sri Wahyuni",
        changedByRole: "resident",
        createdAtFull: "2 Nov 2026, 16.27",
        createdAtShort: "2 Nov, 16.27",
      },
      {
        id: 2,
        fromStatus: "pending",
        toStatus: "in_progress",
        changedByName: "Pak Darmanto",
        changedByRole: "admin",
        createdAtFull: "3 Nov 2026, 09.00",
        createdAtShort: "3 Nov, 09.00",
      },
      {
        id: 3,
        fromStatus: "in_progress",
        toStatus: "done",
        changedByName: "Pak Darmanto",
        changedByRole: "admin",
        createdAtFull: "4 Nov 2026, 15.10",
        createdAtShort: "4 Nov, 15.10",
      },
    ],
    responses: [
      {
        id: 1,
        userName: "Pak Darmanto",
        userRole: "admin",
        userTitle: "Ketua RT",
        message: "Sudah dikoordinasikan dengan teknisi untuk perkuatan pondasi tiang.",
        createdAtShort: "3 Nov, 09.05",
      },
      {
        id: 2,
        userName: "Pak Darmanto",
        userRole: "admin",
        userTitle: "Ketua RT",
        message: "Tiang sudah diluruskan dan dicor ulang.",
        createdAtShort: "4 Nov, 15.10",
      },
    ],
  },
];