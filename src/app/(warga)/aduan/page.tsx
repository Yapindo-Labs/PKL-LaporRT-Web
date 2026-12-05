import type { Metadata } from "next";
import { AduanListView } from "@/components/aduan/aduan-list-view";

export const metadata: Metadata = {
  title: "Aduan Saya - LaporRT",
  description: "Daftar aduan warga yang pernah dikirim beserta status penanganannya.",
};

export default function WargaAduanPage() {
  return <AduanListView />;
}
