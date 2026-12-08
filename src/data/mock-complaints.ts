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
  submittedAtTable: string;
  reporterName: string;
  reporterHouseNumber: string;
  statusHistories: ComplaintStatusHistory[];
  responses: ComplaintResponseItem[];
}

export const COMPLAINT_CATEGORIES = [
  "Penerangan Jalan",
  "Saluran Air",
  "Keamanan",
  "Kebersihan",
  "Fasilitas Umum",
  "Infrastruktur",
] as const;

const FEATURED_COMPLAINTS: ComplaintItem[] = [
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
    submittedAtTable: "3 Des, 19.42",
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
    id: "ADU-005",
    title: "Got di gang 2 mampet, air meluap kalau hujan",
    category: "Saluran Air",
    description:
      "Got sepanjang gang 2 dari rumah A-01 sampai A-06 tersumbat sampah plastik dan lumpur. Semalam hujan sebentar saja air sudah naik ke jalan dan masuk teras dua rumah.",
    status: "pending",
    commentsCount: 0,
    submittedAtFull: "3 Des 2026, 07.18",
    submittedAtShort: "3 Des",
    submittedAtTable: "3 Des, 07.18",
    reporterName: "Hendra Kusuma",
    reporterHouseNumber: "A-03",
    statusHistories: [
      {
        id: 1,
        fromStatus: null,
        toStatus: "pending",
        changedByName: "Hendra Kusuma",
        changedByRole: "resident",
        createdAtFull: "3 Des 2026, 07.18",
        createdAtShort: "3 Des, 07.18",
      },
    ],
    responses: [],
  },
  {
    id: "ADU-006",
    title: "Ada motor asing parkir 3 hari di depan pos ronda",
    category: "Keamanan",
    description:
      "Motor matic hitam tanpa pelat belakang terparkir di pinggir jalan depan pos ronda sejak Minggu malam dan belum ada warga yang mengaku pemiliknya.",
    status: "pending",
    commentsCount: 0,
    submittedAtFull: "2 Des 2026, 22.05",
    submittedAtShort: "2 Des",
    submittedAtTable: "2 Des, 22.05",
    reporterName: "Nur Aisyah",
    reporterHouseNumber: "C-11",
    statusHistories: [
      {
        id: 1,
        fromStatus: null,
        toStatus: "pending",
        changedByName: "Nur Aisyah",
        changedByRole: "resident",
        createdAtFull: "2 Des 2026, 22.05",
        createdAtShort: "2 Des, 22.05",
      },
    ],
    responses: [],
  },
  {
    id: "ADU-007",
    title: "Bak sampah komunal penuh, belum diangkut seminggu",
    category: "Kebersihan",
    description:
      "Bak sampah komunal di ujung blok B sudah meluber ke bahu jalan dan mulai menimbulkan bau menyengat.",
    status: "in_progress",
    commentsCount: 1,
    submittedAtFull: "1 Des 2026, 06.47",
    submittedAtShort: "1 Des",
    submittedAtTable: "1 Des, 06.47",
    reporterName: "Bambang Riyadi",
    reporterHouseNumber: "B-14",
    statusHistories: [
      {
        id: 1,
        fromStatus: null,
        toStatus: "pending",
        changedByName: "Bambang Riyadi",
        changedByRole: "resident",
        createdAtFull: "1 Des 2026, 06.47",
        createdAtShort: "1 Des, 06.47",
      },
      {
        id: 2,
        fromStatus: "pending",
        toStatus: "in_progress",
        changedByName: "Pak Darmanto",
        changedByRole: "admin",
        createdAtFull: "1 Des 2026, 08.15",
        createdAtShort: "1 Des, 08.15",
      },
    ],
    responses: [
      {
        id: 1,
        userName: "Pak Darmanto",
        userRole: "admin",
        userTitle: "Ketua RT",
        message:
          "Sudah saya hubungi petugas kebersihan RW untuk pengangkutan siang ini.",
        createdAtShort: "1 Des, 08.16",
      },
    ],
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
    submittedAtTable: "28 Nov, 08.15",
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
    id: "ADU-008",
    title: "Ring basket lapangan lepas sebelah",
    category: "Fasilitas Umum",
    description:
      "Baut penyangga papan ring basket sisi utara kendur dan miring, berisiko jatuh kalau dipakai main.",
    status: "in_progress",
    commentsCount: 1,
    submittedAtFull: "26 Nov 2026, 16.30",
    submittedAtShort: "26 Nov",
    submittedAtTable: "26 Nov, 16.30",
    reporterName: "Yohanes Prasetyo",
    reporterHouseNumber: "A-09",
    statusHistories: [
      {
        id: 1,
        fromStatus: null,
        toStatus: "pending",
        changedByName: "Yohanes Prasetyo",
        changedByRole: "resident",
        createdAtFull: "26 Nov 2026, 16.30",
        createdAtShort: "26 Nov, 16.30",
      },
      {
        id: 2,
        fromStatus: "pending",
        toStatus: "in_progress",
        changedByName: "Pak Darmanto",
        changedByRole: "admin",
        createdAtFull: "27 Nov 2026, 09.10",
        createdAtShort: "27 Nov, 09.10",
      },
    ],
    responses: [
      {
        id: 1,
        userName: "Pak Darmanto",
        userRole: "admin",
        userTitle: "Ketua RT",
        message: "Sudah dijadwalkan pengelasan ulang akhir pekan ini.",
        createdAtShort: "27 Nov, 09.12",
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
    submittedAtTable: "19 Nov, 21.03",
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
    id: "ADU-009",
    title: "Pohon mangga condong ke kabel listrik",
    category: "Fasilitas Umum",
    description:
      "Dahan pohon mangga di depan rumah C-02 sudah menyentuh kabel listrik utama, khawatir korslet saat angin kencang.",
    status: "done",
    commentsCount: 1,
    submittedAtFull: "15 Nov 2026, 13.40",
    submittedAtShort: "15 Nov",
    submittedAtTable: "15 Nov, 13.40",
    reporterName: "Dewi Lestari",
    reporterHouseNumber: "C-02",
    statusHistories: [
      {
        id: 1,
        fromStatus: null,
        toStatus: "pending",
        changedByName: "Dewi Lestari",
        changedByRole: "resident",
        createdAtFull: "15 Nov 2026, 13.40",
        createdAtShort: "15 Nov, 13.40",
      },
      {
        id: 2,
        fromStatus: "pending",
        toStatus: "in_progress",
        changedByName: "Pak Darmanto",
        changedByRole: "admin",
        createdAtFull: "16 Nov 2026, 08.00",
        createdAtShort: "16 Nov, 08.00",
      },
      {
        id: 3,
        fromStatus: "in_progress",
        toStatus: "done",
        changedByName: "Pak Darmanto",
        changedByRole: "admin",
        createdAtFull: "16 Nov 2026, 11.30",
        createdAtShort: "16 Nov, 11.30",
      },
    ],
    responses: [
      {
        id: 1,
        userName: "Pak Darmanto",
        userRole: "admin",
        userTitle: "Ketua RT",
        message: "Dahan pohon sudah dipangkas rapi bersama petugas PPSU.",
        createdAtShort: "16 Nov, 11.30",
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
    submittedAtTable: "2 Nov, 16.27",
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
        message:
          "Sudah dikoordinasikan dengan teknisi untuk perkuatan pondasi tiang.",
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

const ARCHIVE_TEMPLATES: {
  title: string;
  category: string;
  reporterName: string;
  house: string;
  status: ComplaintStatus;
}[] = [
  {
    title: "Penutup drainase depan blok C retak dan ambles",
    category: "Saluran Air",
    reporterName: "Rudi Hartono",
    house: "C-05",
    status: "done",
  },
  {
    title: "Portal gerbang timur macet saat dikunci malam",
    category: "Keamanan",
    reporterName: "Agus Salim",
    house: "A-12",
    status: "done",
  },
  {
    title: "Tumpukan puing renovasi menghalangi gang 1",
    category: "Kebersihan",
    reporterName: "Siti Aminah",
    house: "A-04",
    status: "done",
  },
  {
    title: "Lampu sorot lapangan voli mati satu sisi",
    category: "Fasilitas Umum",
    reporterName: "Dimas Pratama",
    house: "B-03",
    status: "done",
  },
  {
    title: "Paving blok dekat musala bergelombang",
    category: "Infrastruktur",
    reporterName: "Ratna Sari",
    house: "B-11",
    status: "done",
  },
  {
    title: "Lampu gang 4 redup dan sering padam sendiri",
    category: "Penerangan Jalan",
    reporterName: "Eko Prasetyo",
    house: "C-08",
    status: "done",
  },
];

const ARCHIVE_COMPLAINTS: ComplaintItem[] = Array.from(
  { length: 38 },
  (_, idx) => {
    const template = ARCHIVE_TEMPLATES[idx % ARCHIVE_TEMPLATES.length];
    const num = idx + 10;
    const id = `ADU-${String(num).padStart(3, "0")}`;
    const day = Math.max(1, 30 - (idx % 28));
    const month = idx < 18 ? "Okt" : "Sep";
    const hour = String(8 + (idx % 12)).padStart(2, "0");
    const minute = String((idx * 13) % 60).padStart(2, "0");

    return {
      id,
      title: `${template.title} (#${num})`,
      category: template.category,
      description: `Laporan warga terkait ${template.title.toLowerCase()} di sekitar rumah ${template.house} agar segera ditindaklanjuti pengurus RT.`,
      status: template.status,
      commentsCount: 1,
      submittedAtFull: `${day} ${month} 2026, ${hour}.${minute}`,
      submittedAtShort: `${day} ${month}`,
      submittedAtTable: `${day} ${month}, ${hour}.${minute}`,
      reporterName: template.reporterName,
      reporterHouseNumber: template.house,
      statusHistories: [
        {
          id: 1,
          fromStatus: null,
          toStatus: "pending",
          changedByName: template.reporterName,
          changedByRole: "resident",
          createdAtFull: `${day} ${month} 2026, ${hour}.${minute}`,
          createdAtShort: `${day} ${month}, ${hour}.${minute}`,
        },
        {
          id: 2,
          fromStatus: "pending",
          toStatus: "done",
          changedByName: "Pak Darmanto",
          changedByRole: "admin",
          createdAtFull: `${day} ${month} 2026, 17.00`,
          createdAtShort: `${day} ${month}, 17.00`,
        },
      ],
      responses: [
        {
          id: 1,
          userName: "Pak Darmanto",
          userRole: "admin",
          userTitle: "Ketua RT",
          message: "Sudah ditindaklanjuti dan selesai diperbaiki.",
          createdAtShort: `${day} ${month}, 17.00`,
        },
      ],
    };
  }
);

export const MOCK_COMPLAINTS: ComplaintItem[] = [
  ...FEATURED_COMPLAINTS,
  ...ARCHIVE_COMPLAINTS,
];