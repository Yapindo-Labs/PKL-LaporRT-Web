"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, Check, ChevronRight, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import {
  getSidebarMenuLabel,
  type SidebarRole,
} from "@/components/layout/dashboard-sidebar";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import {
  StatusBadge,
  type ComplaintStatus,
} from "@/components/shared/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { ApiClientError } from "@/services/api-client";
import { fetchComplaints } from "@/services/complaint-service";
import type { Complaint, PaginationMeta } from "@/types/api";

const STATUS_OPTIONS = [
  { value: "all", label: "Semua status" },
  { value: "pending", label: "Menunggu" },
  { value: "in_progress", label: "Diproses" },
  { value: "done", label: "Selesai" },
];

const CATEGORY_OPTIONS = [
  { value: "Penerangan Jalan", label: "Penerangan Jalan" },
  { value: "Saluran Air", label: "Saluran Air" },
  { value: "Keamanan", label: "Keamanan" },
  { value: "Kebersihan", label: "Kebersihan" },
];

interface ComplaintRow {
  id: number;
  title: string;
  reporter: string;
  house: string;
  category: string;
  status: ComplaintStatus;
  sentAt: string;
}

const SAMPLE_ROWS: ComplaintRow[] = [
  {
    id: 1,
    title: "Lampu jalan depan rumah B-07 mati sejak Senin",
    reporter: "Sri Wahyuni",
    house: "Rumah B-07",
    category: "Penerangan Jalan",
    status: "pending",
    sentAt: "3 Des, 19.42",
  },
  {
    id: 2,
    title: "Got di gang 2 mampet, air meluap kalau hujan",
    reporter: "Hendra Kusuma",
    house: "Rumah A-03",
    category: "Saluran Air",
    status: "in_progress",
    sentAt: "3 Des, 07.18",
  },
  {
    id: 3,
    title: "Lampu pos ronda putus kabelnya",
    reporter: "Sri Wahyuni",
    house: "Rumah B-07",
    category: "Keamanan",
    status: "done",
    sentAt: "19 Nov, 21.03",
  },
];

type MockDemoScenario = "success" | "empty" | "error";

export default function HomePage() {
  const [role, setRole] = useState<SidebarRole>("warga");
  const [activeHref, setActiveHref] = useState("/aduan");
  const [statusFilter, setStatusFilter] = useState("all");
  const [formCategory, setFormCategory] = useState("Penerangan Jalan");

  const [scenario, setScenario] = useState<MockDemoScenario>("success");
  const [refreshKey, setRefreshKey] = useState(0);
  const [mockComplaints, setMockComplaints] = useState<Complaint[]>([]);
  const [mockMeta, setMockMeta] = useState<PaginationMeta | null>(null);
  const [mockError, setMockError] = useState<string | null>(null);
  const [isMockLoading, setIsMockLoading] = useState<boolean>(true);

  const triggerScenario = (nextScenario: MockDemoScenario) => {
    setScenario(nextScenario);
    setIsMockLoading(true);
    setMockError(null);
    setRefreshKey((prev) => prev + 1);
  };

  useEffect(() => {
    let isCancelled = false;

    fetchComplaints(
      { page: 1, per_page: 2 },
      {
        simulateError: scenario === "error",
        simulateEmpty: scenario === "empty",
      }
    )
      .then((response) => {
        if (isCancelled) return;
        setMockComplaints(response.data);
        setMockMeta(response.meta);
        setMockError(null);
      })
      .catch((err: unknown) => {
        if (isCancelled) return;
        setMockComplaints([]);
        setMockMeta(null);
        if (err instanceof ApiClientError) {
          setMockError(`${err.message} (HTTP ${err.status})`);
        } else {
          setMockError("Terjadi kesalahan pada server");
        }
      })
      .finally(() => {
        if (isCancelled) return;
        setIsMockLoading(false);
      });

    return () => {
      isCancelled = true;
    };
  }, [scenario, refreshKey]);

  const handleRoleSwitch = (nextRole: SidebarRole) => {
    setRole(nextRole);
    setActiveHref(nextRole === "admin" ? "/admin/aduan" : "/aduan");
  };

  const activeLabel = getSidebarMenuLabel(role, activeHref);

  return (
    <DashboardShell
      role={role}
      breadcrumbs={[{ label: activeLabel }]}
      activeHrefOverride={activeHref}
      onNavigateOverride={(href) => setActiveHref(href)}
    >
      <div className="space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              Pratinjau Layout & Komponen LaporRT
            </h1>
            <p className="text-sm text-muted-foreground">
              Ringkasan komponen antarmuka warga dan pengurus RT 04 / RW 09.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={role === "warga" ? "default" : "outline"}
              onClick={() => handleRoleSwitch("warga")}
            >
              Sidebar Warga
            </Button>
            <Button
              type="button"
              size="sm"
              variant={role === "admin" ? "default" : "outline"}
              onClick={() => handleRoleSwitch("admin")}
            >
              Sidebar Admin
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/aduan" />}
              size="sm"
              variant="outline"
            >
              Halaman Warga
            </Button>
            <Button
              nativeButton={false}
              render={<Link href="/admin/aduan" />}
              size="sm"
              variant="outline"
            >
              Halaman Admin
            </Button>
          </div>
        </div>

        {/* Contoh Integrasi API Client & Mock Data (FE-1) */}
        <Card>
          <CardHeader>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <CardTitle>Contoh Integrasi API Client & Mock Data</CardTitle>
                <CardDescription>
                  Menguji pembacaan respons{" "}
                  <code className="text-xs">{"{ data, meta }"}</code> dan{" "}
                  <code className="text-xs">{"{ error }"}</code> sesuai kontrak{" "}
                  <code className="text-xs">docs/api.md</code>.
                </CardDescription>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={scenario === "success" ? "default" : "outline"}
                  onClick={() => triggerScenario("success")}
                >
                  Data Mock ({"{ data, meta }"})
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={scenario === "empty" ? "default" : "outline"}
                  onClick={() => triggerScenario("empty")}
                >
                  List Kosong ({"[]"})
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={scenario === "error" ? "destructive" : "outline"}
                  onClick={() => triggerScenario("error")}
                >
                  Simulasi Error ({"{ error }"})
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {isMockLoading ? (
              <LoadingState count={2} />
            ) : mockError ? (
              <ErrorState
                title="Gagal memuat data dari mock API"
                message={mockError}
                onRetry={() => triggerScenario("success")}
              />
            ) : mockComplaints.length === 0 ? (
              <EmptyState
                title="Belum ada aduan"
                description="Mock API mengembalikan array kosong [] sesuai kontrak docs/api.md."
                action={
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => triggerScenario("success")}
                  >
                    Muat ulang data contoh
                  </Button>
                }
              />
            ) : (
              <div className="space-y-3">
                <div className="divide-y divide-border rounded-xl border border-border">
                  {mockComplaints.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-2 px-4 py-3 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-foreground">
                          #{item.id} — {item.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {item.user.name} (Rumah {item.user.house_number}) •{" "}
                          {item.category.name}
                        </p>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>
                  ))}
                </div>

                {mockMeta ? (
                  <p className="text-xs text-muted-foreground">
                    Metadata pagination: halaman{" "}
                    <span className="font-semibold text-foreground">
                      {mockMeta.page}
                    </span>
                    , per halaman{" "}
                    <span className="font-semibold text-foreground">
                      {mockMeta.per_page}
                    </span>
                    , total{" "}
                    <span className="font-semibold text-foreground">
                      {mockMeta.total}
                    </span>{" "}
                    aduan.
                  </p>
                ) : null}
              </div>
            )}
          </CardContent>
        </Card>

        <section className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Cari judul aduan" className="pl-9" />
            </div>

            <Select
              items={STATUS_OPTIONS}
              value={statusFilter}
              onValueChange={(value) => setStatusFilter(value ?? "all")}
            >
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="Semua status" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              type="button"
              className="w-full sm:w-auto"
              onClick={() => toast.success("Aduan berhasil dikirim")}
            >
              <Plus className="size-4" />
              Buat aduan
            </Button>
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Judul</TableHead>
                  <TableHead>Pelapor</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Dikirim</TableHead>
                  <TableHead className="pr-5 text-right" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {SAMPLE_ROWS.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="min-w-52 pl-5 font-medium whitespace-normal">
                      {item.title}
                    </TableCell>
                    <TableCell>
                      <p className="text-sm text-foreground">{item.reporter}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.house}
                      </p>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.category}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.sentAt}
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                        Buka
                        <ChevronRight className="size-3.5" />
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              Menampilkan 1-3 dari 47 aduan
            </p>
            <Pagination className="mx-0 w-auto">
              <PaginationContent className="flex-wrap justify-center">
                <PaginationItem>
                  <PaginationPrevious href="#" text="" />
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href="#" isActive>
                    1
                  </PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href="#">2</PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href="#">6</PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext href="#" text="" />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Komponen Form, Badge & Alert</CardTitle>
              <CardDescription>
                Contoh input, label, select, textarea, alert, badge, dan sonner toast.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertTitle>Validasi Form</AlertTitle>
                <AlertDescription>
                  Username atau password salah.
                </AlertDescription>
              </Alert>

              <div className="space-y-1.5">
                <Label htmlFor="demo-title">Judul aduan</Label>
                <Input
                  id="demo-title"
                  defaultValue="Lampu jalan depan rumah B-07 mati sejak Senin"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="demo-category">Kategori</Label>
                <Select
                  items={CATEGORY_OPTIONS}
                  value={formCategory}
                  onValueChange={(value) =>
                    setFormCategory(value ?? "Penerangan Jalan")
                  }
                >
                  <SelectTrigger id="demo-category" className="w-full">
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORY_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="demo-body">Isi aduan</Label>
                <Textarea
                  id="demo-body"
                  rows={3}
                  placeholder="Tulis masalahnya sejelas mungkin..."
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <StatusBadge status="pending" />
                <StatusBadge status="in_progress" />
                <StatusBadge status="done" />
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="outline">Outline</Badge>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => toast.success("Aduan berhasil dikirim")}
                >
                  <Check className="size-4" />
                  Toast Sukses
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    toast.error(
                      "Pengaduan yang sudah diproses atau selesai tidak dapat diubah"
                    )
                  }
                >
                  Toast Error
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Loading (Skeleton)
              </p>
              <LoadingState count={3} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <EmptyState
                action={
                  <Button type="button" size="sm">
                    Buat aduan
                  </Button>
                }
              />
              <ErrorState onRetry={() => toast("Memuat ulang data...")} />
            </div>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}