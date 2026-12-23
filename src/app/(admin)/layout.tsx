"use client";

import { usePathname } from "next/navigation";
import {
  DashboardShell,
  type BreadcrumbTrail,
} from "@/components/layout/dashboard-shell";

function getAdminBreadcrumbs(pathname: string): BreadcrumbTrail[] {
  if (pathname.startsWith("/admin/aduan/")) {
    return [
      { label: "Semua Aduan", href: "/admin/aduan" },
      { label: "Detail aduan" },
    ];
  }
  if (pathname === "/admin/statistik") {
    return [{ label: "Statistik" }];
  }
  if (pathname === "/admin/kategori") {
    return [{ label: "Kategori" }];
  }
  if (pathname === "/admin/profil") {
    return [{ label: "Profil" }];
  }
  return [{ label: "Semua Aduan" }];
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <DashboardShell role="admin" breadcrumbs={getAdminBreadcrumbs(pathname)}>
      {children}
    </DashboardShell>
  );
}