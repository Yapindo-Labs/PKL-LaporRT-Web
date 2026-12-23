import type { Metadata } from "next";
import { ComplaintDetailView } from "@/components/aduan/complaint-detail-view";

export const metadata: Metadata = {
  title: "Detail Aduan - LaporRT",
  description: "Detail pengaduan, riwayat status, dan percakapan tanggapan warga.",
};

interface DetailAduanPageProps {
  params: Promise<{ id: string }>;
}

export default async function DetailAduanPage({ params }: DetailAduanPageProps) {
  const { id } = await params;
  return <ComplaintDetailView complaintId={id} />;
}