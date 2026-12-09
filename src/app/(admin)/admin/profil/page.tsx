import { ProfilView } from "@/components/shared/profil-view";
import { ADMIN_PROFILE } from "@/data/mock-profile";

export default function AdminProfilPage() {
  return <ProfilView profile={ADMIN_PROFILE} />;
}
