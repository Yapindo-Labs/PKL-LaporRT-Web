"use client";

import { Fragment, type ReactNode } from "react";
import {
  AdminSidebar,
  type SidebarRole,
  WargaSidebar,
} from "@/components/layout/dashboard-sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

export interface BreadcrumbTrail {
  label: string;
  href?: string;
}

interface DashboardShellProps {
  role: SidebarRole;
  breadcrumbs: BreadcrumbTrail[];
  activeHrefOverride?: string;
  onNavigateOverride?: (href: string) => void;
  children: ReactNode;
}

export function DashboardShell({
  role,
  breadcrumbs,
  activeHrefOverride,
  onNavigateOverride,
  children,
}: DashboardShellProps) {
  return (
    <SidebarProvider>
      {role === "admin" ? (
        <AdminSidebar
          activeHrefOverride={activeHrefOverride}
          onNavigateOverride={onNavigateOverride}
        />
      ) : (
        <WargaSidebar
          activeHrefOverride={activeHrefOverride}
          onNavigateOverride={onNavigateOverride}
        />
      )}

      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background px-4 sm:px-6">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="my-auto h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              {breadcrumbs.map((item, idx) => {
                const isLast = idx === breadcrumbs.length - 1;
                return (
                  <Fragment key={`${item.label}-${idx}`}>
                    <BreadcrumbItem>
                      {isLast || !item.href ? (
                        <BreadcrumbPage>{item.label}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink
                          href={item.href}
                          onClick={(e) => {
                            if (onNavigateOverride && item.href) {
                              e.preventDefault();
                              onNavigateOverride(item.href);
                            }
                          }}
                        >
                          {item.label}
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                    {!isLast ? <BreadcrumbSeparator>/</BreadcrumbSeparator> : null}
                  </Fragment>
                );
              })}
            </BreadcrumbList>
          </Breadcrumb>
        </header>

        <div className="mx-auto w-full min-w-0 max-w-5xl flex-1 px-4 py-6 sm:px-6">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}