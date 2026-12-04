"use client";

import Link from "next/link";
import { toast } from "sonner";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";

export default function BuatAduanPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Buat Aduan
          </h1>
          <p className="text-sm text-muted-foreground">
            Tulis masalahnya sejelas mungkin supaya pengurus bisa langsung menindaklanjuti.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/aduan" />} variant="outline" size="sm">
          Kembali ke Aduan Saya
        </Button>
      </div>

      <ErrorState onRetry={() => toast("Memuat ulang halaman buat aduan...")} />
    </div>
  );
}
