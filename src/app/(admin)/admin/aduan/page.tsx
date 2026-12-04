"use client";

import { toast } from "sonner";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";

export default function AdminAduanPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Semua Aduan
        </h1>
        <p className="text-sm text-muted-foreground">
          Aduan dari seluruh warga RT 04, terbaru di atas.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status="pending" />
        <StatusBadge status="in_progress" />
        <StatusBadge status="done" />
      </div>

      <LoadingState count={3} />

      <div className="grid gap-4 md:grid-cols-2">
        <EmptyState />
        <ErrorState onRetry={() => toast("Memuat ulang daftar aduan...")} />
      </div>
    </div>
  );
}
