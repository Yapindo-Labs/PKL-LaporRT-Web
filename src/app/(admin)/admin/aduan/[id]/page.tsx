import { AdminComplaintDetailView } from "@/components/admin/admin-complaint-detail-view";

interface AdminDetailAduanPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminDetailAduanPage({
  params,
}: AdminDetailAduanPageProps) {
  const { id } = await params;

  return <AdminComplaintDetailView complaintId={id} />;
}