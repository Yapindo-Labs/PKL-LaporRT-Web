"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import {
  StatusBadge,
  type ComplaintStatus,
} from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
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
import {
  COMPLAINT_CATEGORIES,
  MOCK_COMPLAINTS,
} from "@/data/mock-complaints";

type StatusFilter = "all" | ComplaintStatus;
type PageToken = number | "ellipsis";

const ITEMS_PER_PAGE = 8;

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "pending", label: "Menunggu" },
  { value: "in_progress", label: "Diproses" },
  { value: "done", label: "Selesai" },
];

const CATEGORY_ITEMS: Record<string, string> = {
  all: "Semua kategori",
  ...Object.fromEntries(COMPLAINT_CATEGORIES.map((cat) => [cat, cat])),
};

function getPaginationTokens(
  currentPage: number,
  totalPages: number
): PageToken[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }
  if (currentPage <= 3) {
    return [1, 2, 3, "ellipsis", totalPages];
  }
  if (currentPage >= totalPages - 2) {
    return [1, "ellipsis", totalPages - 2, totalPages - 1, totalPages];
  }
  return [1, "ellipsis", currentPage, "ellipsis", totalPages];
}

export function AdminAduanListView() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const hasActiveFilter =
    statusFilter !== "all" ||
    normalizedQuery.length > 0 ||
    categoryFilter !== "all";

  const filteredComplaints = useMemo(() => {
    return MOCK_COMPLAINTS.filter((item) => {
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;
      const matchesQuery =
        normalizedQuery.length === 0 ||
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.reporterName.toLowerCase().includes(normalizedQuery);
      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;

      return matchesStatus && matchesQuery && matchesCategory;
    });
  }, [statusFilter, normalizedQuery, categoryFilter]);

  const totalItems = filteredComplaints.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedComplaints = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
    return filteredComplaints.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredComplaints, safeCurrentPage]);

  const pageTokens = useMemo(
    () => getPaginationTokens(safeCurrentPage, totalPages),
    [safeCurrentPage, totalPages]
  );

  const startItem =
    totalItems === 0 ? 0 : (safeCurrentPage - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(safeCurrentPage * ITEMS_PER_PAGE, totalItems);

  const handleResetFilters = () => {
    setStatusFilter("all");
    setSearchQuery("");
    setCategoryFilter("all");
    setCurrentPage(1);
  };

  return (
    <div className="space-y-4">
      {/* Header Halaman */}
      <div>
        <h1 className="text-2xl leading-tight font-bold tracking-tight text-foreground">
          Semua Aduan
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Aduan dari seluruh warga RT 04, terbaru di atas.
        </p>
      </div>

      {/* Filter Pills Status */}
      <div className="flex flex-wrap items-center gap-2">
        {STATUS_TABS.map((tab) => {
          const isActive = statusFilter === tab.value;
          return (
            <Button
              key={tab.value}
              type="button"
              size="sm"
              variant={isActive ? "default" : "outline"}
              className={
                isActive
                  ? "h-8 rounded-lg px-3.5 text-xs font-semibold"
                  : "h-8 rounded-lg border-border bg-card px-3.5 text-xs font-medium text-foreground hover:bg-muted/60"
              }
              onClick={() => {
                setStatusFilter(tab.value);
                setCurrentPage(1);
              }}
            >
              {tab.label}
            </Button>
          );
        })}
      </div>

      {/* Bar Pencarian & Filter Kategori */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Cari judul aduan"
            aria-label="Cari judul aduan"
            className="h-9 rounded-lg border-border bg-card pl-9 text-sm placeholder:text-muted-foreground"
          />
        </div>

        <Select
          value={categoryFilter}
          items={CATEGORY_ITEMS}
          onValueChange={(value) => {
            setCategoryFilter(value ?? "all");
            setCurrentPage(1);
          }}
        >
          <SelectTrigger
            aria-label="Filter kategori aduan"
            className="h-9 w-full rounded-lg border-border bg-card text-xs font-medium text-foreground sm:w-48"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="end">
            <SelectItem value="all">Semua kategori</SelectItem>
            {COMPLAINT_CATEGORIES.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Konten Tabel / Kartu Mobile / Empty State */}
      {totalItems === 0 ? (
        <EmptyState
          title="Aduan tidak ditemukan"
          description="Tidak ada aduan warga yang cocok dengan pencarian atau filter yang dipilih."
          action={
            hasActiveFilter ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
              >
                Reset filter
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          {/* Tampilan Desktop: Tabel Semua Aduan */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-card md:block">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border bg-muted/35 hover:bg-muted/35">
                  <TableHead className="h-10 w-[39%] min-w-68 px-4 text-xs font-medium text-muted-foreground">
                    Judul
                  </TableHead>
                  <TableHead className="h-10 w-[16%] min-w-32 px-3 text-xs font-medium text-muted-foreground">
                    Pelapor
                  </TableHead>
                  <TableHead className="h-10 w-[14%] min-w-28 px-3 text-xs font-medium text-muted-foreground">
                    Kategori
                  </TableHead>
                  <TableHead className="h-10 w-[12%] min-w-24 px-3 text-xs font-medium text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="h-10 w-[12%] min-w-26 px-3 text-xs font-medium text-muted-foreground">
                    Dikirim
                  </TableHead>
                  <TableHead className="h-10 w-[7%] min-w-18 px-4 text-right text-xs font-medium text-muted-foreground">
                    <span className="sr-only">Aksi</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedComplaints.map((item) => (
                  <TableRow
                    key={item.id}
                    className="border-b border-border/80 transition-colors last:border-b-0 hover:bg-muted/35"
                  >
                    <TableCell className="px-4 py-3 whitespace-normal">
                      <Link
                        href={`/admin/aduan/${item.id}`}
                        className="line-clamp-2 text-[13px] leading-snug font-semibold text-foreground hover:underline"
                      >
                        {item.title}
                      </Link>
                    </TableCell>
                    <TableCell className="px-3 py-3 align-middle whitespace-normal">
                      <div className="leading-tight">
                        <p className="text-[13px] font-medium text-foreground">
                          {item.reporterName}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          Rumah {item.reporterHouseNumber}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-3 text-xs leading-snug whitespace-normal text-muted-foreground">
                      {item.category}
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell className="px-3 py-3 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                      {item.submittedAtTable}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/aduan/${item.id}`}
                        className="inline-flex items-center gap-0.5 text-xs font-semibold text-foreground transition-colors hover:text-muted-foreground"
                      >
                        Buka
                        <ChevronRight className="size-3.5 stroke-[2.25]" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Tampilan Mobile: Kartu per Aduan */}
          <div className="space-y-3 md:hidden">
            {paginatedComplaints.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-sm leading-snug font-semibold text-foreground">
                    <Link
                      href={`/admin/aduan/${item.id}`}
                      className="hover:underline"
                    >
                      {item.title}
                    </Link>
                  </h2>
                  <StatusBadge status={item.status} className="shrink-0" />
                </div>

                <p className="mt-2 text-xs font-medium text-foreground">
                  {item.reporterName}{" "}
                  <span className="font-normal text-muted-foreground">
                    &middot; Rumah {item.reporterHouseNumber}
                  </span>
                </p>

                <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 text-xs">
                  <span className="text-muted-foreground">
                    {item.category} &middot; {item.submittedAtTable}
                  </span>
                  <Link
                    href={`/admin/aduan/${item.id}`}
                    className="inline-flex items-center gap-0.5 font-semibold text-foreground hover:underline"
                  >
                    Buka
                    <ChevronRight className="size-3.5 stroke-[2.25]" />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination Desktop */}
          <div className="hidden items-center justify-between pt-1 md:flex">
            <p className="text-xs text-muted-foreground">
              Menampilkan {startItem}&ndash;{endItem} dari {totalItems} aduan
            </p>

            <Pagination className="mx-0 w-auto">
              <PaginationContent className="gap-1.5">
                <PaginationItem>
                  <PaginationPrevious
                    text=""
                    href={`#page-${Math.max(1, safeCurrentPage - 1)}`}
                    aria-disabled={safeCurrentPage <= 1}
                    className={
                      safeCurrentPage <= 1
                        ? "pointer-events-none size-8 rounded-md border border-border bg-card p-0 opacity-45"
                        : "size-8 rounded-md border border-border bg-card p-0 hover:bg-muted/60"
                    }
                    onClick={(e) => {
                      e.preventDefault();
                      if (safeCurrentPage > 1) {
                        setCurrentPage(safeCurrentPage - 1);
                      }
                    }}
                  />
                </PaginationItem>

                {pageTokens.map((token, idx) => {
                  if (token === "ellipsis") {
                    return (
                      <PaginationItem key={`ellipsis-${idx}`}>
                        <span
                          aria-hidden="true"
                          className="flex size-8 items-center justify-center text-xs text-muted-foreground select-none"
                        >
                          ...
                        </span>
                      </PaginationItem>
                    );
                  }

                  const isActive = token === safeCurrentPage;
                  return (
                    <PaginationItem key={token}>
                      <PaginationLink
                        href={`#page-${token}`}
                        isActive={isActive}
                        className={
                          isActive
                            ? "size-8 rounded-md bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                            : "size-8 rounded-md border border-border bg-card text-xs font-medium text-foreground hover:bg-muted/60"
                        }
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentPage(token);
                        }}
                      >
                        {token}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}

                <PaginationItem>
                  <PaginationNext
                    text=""
                    href={`#page-${Math.min(totalPages, safeCurrentPage + 1)}`}
                    aria-disabled={safeCurrentPage >= totalPages}
                    className={
                      safeCurrentPage >= totalPages
                        ? "pointer-events-none size-8 rounded-md border border-border bg-card p-0 opacity-45"
                        : "size-8 rounded-md border border-border bg-card p-0 hover:bg-muted/60"
                    }
                    onClick={(e) => {
                      e.preventDefault();
                      if (safeCurrentPage < totalPages) {
                        setCurrentPage(safeCurrentPage + 1);
                      }
                    }}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>

          {/* Pagination Mobile */}
          <div className="flex items-center justify-between gap-2 pt-1 md:hidden">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safeCurrentPage <= 1}
              className="h-8 bg-card text-xs"
              onClick={() => setCurrentPage(Math.max(1, safeCurrentPage - 1))}
            >
              <ChevronLeft className="size-3.5" />
              Sebelumnya
            </Button>

            <span className="text-xs text-muted-foreground">
              Hal {safeCurrentPage} dari {totalPages}
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safeCurrentPage >= totalPages}
              className="h-8 bg-card text-xs"
              onClick={() =>
                setCurrentPage(Math.min(totalPages, safeCurrentPage + 1))
              }
            >
              Berikutnya
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}