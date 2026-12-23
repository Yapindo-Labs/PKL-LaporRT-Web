import { Suspense } from "react";
import { AdminAduanListView } from "@/components/admin/admin-aduan-list-view";
import { LoadingState } from "@/components/shared/loading-state";

export default function AdminAduanPage() {
  return (
    <Suspense fallback={<LoadingState count={6} />}>
      <AdminAduanListView />
    </Suspense>
  );
}