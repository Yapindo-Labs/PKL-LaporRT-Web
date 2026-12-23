"use client";

import { usePathname } from "next/navigation";
import {
  DashboardShell,
  type BreadcrumbTrail,
} from "@/components/layout/dashboard-shell";

function getWargaBreadcrumbs(pathname: string): BreadcrumbTrail[] {
  if (pathname === "/aduan/buat") {
    return [{ label: "Aduan Saya", href: "/aduan" }, { label: "Buat aduan" }];
  }
  if (pathname.startsWith("/aduan/")) {
    return [{ label: "Aduan Saya", href: "/aduan" }, { label: "Detail aduan" }];
  }
  if (pathname === "/profil") {
    return [{ label: "Profil" }];
  }
  return [{ label: "Aduan Saya" }];
}

export default function WargaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <DashboardShell role="warga" breadcrumbs={getWargaBreadcrumbs(pathname)}>
      {children}
    </DashboardShell>
  );
}