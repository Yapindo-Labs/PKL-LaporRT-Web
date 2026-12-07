import { Suspense } from "react";
import type { Metadata } from "next";
import { ComplaintFormView } from "@/components/aduan/complaint-form-view";

export const metadata: Metadata = {
  title: "Buat Aduan - LaporRT",
  description: "Formulir pengiriman dan perubahan aduan warga RT.",
};

export default function BuatAduanPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted/40" />}>
      <ComplaintFormView />
    </Suspense>
  );
}