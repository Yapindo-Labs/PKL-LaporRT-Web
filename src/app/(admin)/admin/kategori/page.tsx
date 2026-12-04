import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";

export default function AdminKategoriPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Kategori
        </h1>
        <p className="text-sm text-muted-foreground">
          Daftar kategori aduan warga RT 04.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status="done" />
        <StatusBadge status="pending" />
      </div>

      <EmptyState
        title="Belum ada kategori"
        description="Kategori aduan untuk warga RT 04 akan tampil di halaman ini."
      />
    </div>
  );
}
