import { Suspense } from "react";
import type { Metadata } from "next";
import { AduanListView } from "@/components/aduan/aduan-list-view";
import { LoadingState } from "@/components/shared/loading-state";

export const metadata: Metadata = {
  title: "Aduan Saya - LaporRT",
  description: "Daftar aduan warga yang pernah dikirim beserta status penanganannya.",
};

export default function WargaAduanPage() {
  return (
    <Suspense fallback={<LoadingState count={5} />}>
      <AduanListView />
    </Suspense>
  );
}