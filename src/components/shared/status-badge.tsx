import { Badge } from "@/components/ui/badge";
import type { ComplaintStatus } from "@/types/api";

interface StatusBadgeProps {
  status: ComplaintStatus;
  className?: string;
}

const STATUS_LABELS: Record<ComplaintStatus, string> = {
  pending: "Menunggu",
  in_progress: "Diproses",
  done: "Selesai",
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <Badge variant={status} className={className}>
      {STATUS_LABELS[status]}
    </Badge>
  );
}