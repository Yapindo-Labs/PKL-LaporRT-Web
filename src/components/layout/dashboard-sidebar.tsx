"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart2,
  ChevronsUpDown,
  FileText,
  Home,
  Inbox,
  LogOut,
  PlusCircle,
  Tag,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { internalApiRequest } from "@/services/api-client";

export type SidebarRole = "warga" | "admin";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const WARGA_MAIN_MENUS: NavItem[] = [
  { label: "Aduan Saya", href: "/aduan", icon: FileText },
  { label: "Buat Aduan", href: "/aduan/buat", icon: PlusCircle },
];

const ADMIN_MAIN_MENUS: NavItem[] = [
  { label: "Semua Aduan", href: "/admin/aduan", icon: Inbox },
  { label: "Statistik", href: "/admin/statistik", icon: BarChart2 },
  { label: "Kategori", href: "/admin/kategori", icon: Tag },
];

export function getSidebarMenuLabel(role: SidebarRole, href: string): string {
  const menus = role === "admin" ? ADMIN_MAIN_MENUS : WARGA_MAIN_MENUS;
  const matched = menus.find((item) => item.href === href);
  if (matched) return matched.label;
  if (href === "/profil" || href === "/admin/profil") return "Profil";
  return role === "admin" ? "Semua Aduan" : "Aduan Saya";
}

interface DashboardSidebarProps {
  role: SidebarRole;
  activeHrefOverride?: string;
  onNavigateOverride?: (href: string) => void;
}

function DashboardSidebar({
  role,
  activeHrefOverride,
  onNavigateOverride,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { isMobile, setOpenMobile } = useSidebar();

  const isAdmin = role === "admin";
  const groupTitle = isAdmin ? "Kelola" : "Aduan";
  const mainMenus = isAdmin ? ADMIN_MAIN_MENUS : WARGA_MAIN_MENUS;
  const profileHref = isAdmin ? "/admin/profil" : "/profil";

  const userProfile = isAdmin
    ? {
        initials: "PD",
        name: "Pak Darmanto",
        subtitle: "Admin, Ketua RT 04",
      }
    : {
        initials: "SW",
        name: "Sri Wahyuni",
        subtitle: "Warga, rumah B-07",
      };

  const currentHref = activeHrefOverride ?? pathname;
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleItemClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (onNavigateOverride) {
      e.preventDefault();
      onNavigateOverride(href);
    }
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const handleSwitcherLinkClick = () => {
    setSwitcherOpen(false);
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await internalApiRequest("/api/auth/logout", {
        method: "POST",
      });

      if (isMobile) {
        setOpenMobile(false);
      }

      toast.success("Berhasil keluar");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Gagal keluar dari sesi. Silakan coba lagi.");
      setIsLoggingOut(false);
    }
  };

  return (
    <Sidebar>
      <SidebarHeader className="px-4 py-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Home className="size-4" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-bold text-foreground">LaporRT</p>
              <p className="text-xs text-muted-foreground">RT 04 / RW 09</p>
            </div>
          </div>

          {isMobile ? (
            <button
              type="button"
              aria-label="Tutup menu"
              onClick={() => setOpenMobile(false)}
              className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-normal text-muted-foreground">
            {groupTitle}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainMenus.map((item) => {
                const Icon = item.icon;
                const active =
                  currentHref === item.href ||
                  (isAdmin && currentHref.startsWith(`${item.href}/`));
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={active}
                      className={
                        active
                          ? "font-semibold text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }
                      render={
                        <Link
                          href={item.href}
                          onClick={(e) => handleItemClick(e, item.href)}
                        />
                      }
                    >
                      <Icon className="size-4" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-normal text-muted-foreground">
            Akun
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={currentHref === profileHref}
                  className={
                    currentHref === profileHref
                      ? "font-semibold text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }
                  render={
                    <Link
                      href={profileHref}
                      onClick={(e) => handleItemClick(e, profileHref)}
                    />
                  }
                >
                  <User className="size-4" />
                  <span>Profil</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarSeparator className="mx-0" />

      <SidebarFooter className="p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              type="button"
              disabled={isLoggingOut}
              onClick={handleLogout}
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="size-4" />
              <span>{isLoggingOut ? "Keluar..." : "Keluar"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>

        {switcherOpen ? (
          <div className="mb-2 rounded-lg border border-border bg-popover p-1 text-xs shadow-sm">
            <Link
              href="/aduan"
              onClick={handleSwitcherLinkClick}
              className="block rounded-md px-2.5 py-1.5 font-medium text-foreground hover:bg-muted"
            >
              Mode Warga
            </Link>
            <Link
              href="/admin/aduan"
              onClick={handleSwitcherLinkClick}
              className="block rounded-md px-2.5 py-1.5 font-medium text-foreground hover:bg-muted"
            >
              Mode Admin
            </Link>
            <Link
              href="/preview"
              onClick={handleSwitcherLinkClick}
              className="block rounded-md px-2.5 py-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              Pratinjau Komponen
            </Link>
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => setSwitcherOpen((prev) => !prev)}
          className="mt-1 flex w-full items-center justify-between gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-sidebar-accent"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-bold text-foreground">
              {userProfile.initials}
            </div>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-medium text-foreground">
                {userProfile.name}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {userProfile.subtitle}
              </p>
            </div>
          </div>
          <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}

export function WargaSidebar(
  props: Omit<DashboardSidebarProps, "role">
) {
  return <DashboardSidebar role="warga" {...props} />;
}

export function AdminSidebar(
  props: Omit<DashboardSidebarProps, "role">
) {
  return <DashboardSidebar role="admin" {...props} />;
}