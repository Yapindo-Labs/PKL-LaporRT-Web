import { ProfilView } from "@/components/shared/profil-view";
import { WARGA_PROFILE } from "@/data/mock-profile";

export default function WargaProfilPage() {
  return <ProfilView profile={WARGA_PROFILE} />;
}
