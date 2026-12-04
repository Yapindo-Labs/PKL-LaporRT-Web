import { StatusBadge } from "@/components/shared/status-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminProfilPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Profil
        </h1>
        <p className="text-sm text-muted-foreground">
          Informasi akun pengurus RT 04 / RW 09.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pak Darmanto</CardTitle>
          <CardDescription>Admin, Ketua RT 04</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-2">
          <StatusBadge status="pending" />
          <StatusBadge status="in_progress" />
          <StatusBadge status="done" />
        </CardContent>
      </Card>
    </div>
  );
}
