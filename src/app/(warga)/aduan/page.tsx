import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";

export default function WargaAduanPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Aduan Saya
        </h1>
        <p className="text-sm text-muted-foreground">
          Semua aduan yang pernah Anda kirim, terbaru di atas.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status="pending" />
        <StatusBadge status="in_progress" />
        <StatusBadge status="done" />
      </div>

      <LoadingState count={3} />

      <EmptyState
        action={
          <Button nativeButton={false} render={<Link href="/aduan/buat" />} size="sm">
            Buat aduan
          </Button>
        }
      />
    </div>
  );
}
