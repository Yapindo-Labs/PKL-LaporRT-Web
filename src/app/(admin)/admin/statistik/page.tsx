import { LoadingState } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";

export default function AdminStatistikPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Statistik
        </h1>
        <p className="text-sm text-muted-foreground">
          Ringkasan seluruh aduan RT 04.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status="pending" />
        <StatusBadge status="in_progress" />
        <StatusBadge status="done" />
      </div>

      <LoadingState count={3} />
    </div>
  );
}
