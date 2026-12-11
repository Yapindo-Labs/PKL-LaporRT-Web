"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Pencil,
  Plus,
  Search,
} from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import {
  StatusBadge,
} from "@/components/shared/status-badge";
import type { ComplaintStatus } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  COMPLAINT_CATEGORIES,
  MOCK_COMPLAINTS,
} from "@/data/mock-complaints";

type StatusFilter = "all" | ComplaintStatus;
type PaginationToken = number | "ellipsis-left" | "ellipsis-right";

const ITEMS_PER_PAGE = 5;

const STATUS_ITEMS: Record<StatusFilter, string> = {
  all: "Semua status",
  pending: "Menunggu",
  in_progress: "Diproses",
  done: "Selesai",
};

const CATEGORY_ITEMS: Record<string, string> = {
  all: "Semua kategori",
  ...Object.fromEntries(COMPLAINT_CATEGORIES.map((cat) => [cat, cat])),
};

function getPaginationItems(
  currentPage: number,
  totalPages: number
): PaginationToken[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items: PaginationToken[] = [1];
  const leftSibling = Math.max(2, currentPage - 1);
  const rightSibling = Math.min(totalPages - 1, currentPage + 1);

  if (leftSibling > 2) {
    items.push("ellipsis-left");
  }

  for (let page = leftSibling; page <= rightSibling; page++) {
    items.push(page);
  }

  if (rightSibling < totalPages - 1) {
    items.push("ellipsis-right");
  }

  items.push(totalPages);
  return items;
}

export function AduanListView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const hasActiveFilter =
    normalizedQuery.length > 0 ||
    statusFilter !== "all" ||
    categoryFilter !== "all";

  const filteredComplaints = useMemo(() => {
    return MOCK_COMPLAINTS.filter((item) => {
      const matchesQuery =
        normalizedQuery.length === 0 ||
        item.title.toLowerCase().includes(normalizedQuery);
      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;
      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;

      return matchesQuery && matchesStatus && matchesCategory;
    });
  }, [normalizedQuery, statusFilter, categoryFilter]);

  const totalItems = filteredComplaints.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedComplaints = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
    return filteredComplaints.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredComplaints, safeCurrentPage]);

  const paginationItems = useMemo(
    () => getPaginationItems(safeCurrentPage, totalPages),
    [safeCurrentPage, totalPages]
  );

  const startItem =
    totalItems === 0 ? 0 : (safeCurrentPage - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(safeCurrentPage * ITEMS_PER_PAGE, totalItems);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value: string | null) => {
    setStatusFilter((value as StatusFilter) ?? "all");
    setCurrentPage(1);
  };

  const handleCategoryChange = (value: string | null) => {
    setCategoryFilter(value ?? "all");
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setCurrentPage(1);
  };

  const filterSummaryText =
    normalizedQuery.length > 0
      ? `${totalItems} aduan ditemukan untuk "${searchQuery.trim()}"`
      : `${totalItems} aduan ditemukan sesuai filter`;

  return (
    <div className="space-y-5">
      {/* Header Halaman */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Aduan Saya
          </h1>
          <p className="mt-1 hidden text-sm text-muted-foreground sm:block">
            Semua aduan yang pernah Anda kirim, terbaru di atas.
          </p>
        </div>

        <Button
          nativeButton={false}
          render={<Link href="/aduan/buat" />}
          className="shrink-0"
        >
          <Plus className="size-4" />
          <span className="hidden sm:inline">Buat aduan</span>
          <span className="sm:hidden">Buat</span>
        </Button>
      </div>

      {/* Bar Pencarian & Filter */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Cari judul aduan"
            aria-label="Cari judul aduan"
            className="h-9 bg-card pl-9"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:shrink-0 sm:items-center">
          <Select
            value={statusFilter}
            items={STATUS_ITEMS}
            onValueChange={handleStatusChange}
          >
            <SelectTrigger
              aria-label="Filter status aduan"
              className="w-full bg-card px-2.5 text-xs sm:w-44 sm:px-3 sm:text-sm"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              <SelectItem value="all">Semua status</SelectItem>
              <SelectItem value="pending">Menunggu</SelectItem>
              <SelectItem value="in_progress">Diproses</SelectItem>
              <SelectItem value="done">Selesai</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={categoryFilter}
            items={CATEGORY_ITEMS}
            onValueChange={handleCategoryChange}
          >
            <SelectTrigger
              aria-label="Filter kategori aduan"
              className="w-full bg-card px-2.5 text-xs sm:w-48 sm:px-3 sm:text-sm"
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
      </div>

      {/* Daftar Aduan atau Empty State */}
      {totalItems === 0 ? (
        <EmptyState
          title="Aduan tidak ditemukan"
          description="Tidak ada aduan yang cocok dengan kata kunci atau filter yang dipilih."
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
            ) : (
              <Button
                nativeButton={false}
                render={<Link href="/aduan/buat" />}
                size="sm"
              >
                Buat aduan
              </Button>
            )
          }
        />
      ) : (
        <>
          {/* Tampilan Desktop: Tabel/List Terpadu dalam Satu Card */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-card sm:block">
            {hasActiveFilter ? (
              <div className="border-b border-border px-5 py-2.5 text-xs text-muted-foreground">
                {filterSummaryText}
              </div>
            ) : null}

            <div className="divide-y divide-border">
              {paginatedComplaints.map((item) => (
                <article
                  key={item.id}
                  className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted/40"
                >
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-sm font-semibold text-foreground">
                      <Link
                        href={`/aduan/${item.id}`}
                        className="hover:underline"
                      >
                        {item.title}
                      </Link>
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.category} &middot; dikirim {item.submittedAtFull}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MessageCircle className="size-3.5" />
                      {item.commentsCount} tanggapan
                    </span>

                    {item.status === "pending" ? (
                      <Button
                        nativeButton={false}
                        render={<Link href={`/aduan/buat?id=${item.id}`} />}
                        variant="outline"
                        size="sm"
                      >
                        <Pencil className="size-3.5" />
                        Ubah
                      </Button>
                    ) : null}

                    <StatusBadge
                      status={item.status}
                      className="min-w-22 justify-center"
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Tampilan Mobile: Kartu Terpisah per Item */}
          <div className="space-y-3 sm:hidden">
            {hasActiveFilter ? (
              <p className="text-xs text-muted-foreground">
                {filterSummaryText}
              </p>
            ) : null}

            {paginatedComplaints.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-sm leading-snug font-semibold text-foreground">
                    <Link
                      href={`/aduan/${item.id}`}
                      className="hover:underline"
                    >
                      {item.title}
                    </Link>
                  </h2>
                  <StatusBadge status={item.status} className="shrink-0" />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {item.category} &middot; {item.submittedAtShort}
                </p>
              </article>
            ))}
          </div>

          {/* Pagination Desktop */}
          <div className="hidden flex-wrap items-center justify-between gap-2 pt-1 sm:flex">
            <p className="text-xs text-muted-foreground">
              Menampilkan {startItem}&ndash;{endItem} dari {totalItems} aduan
            </p>

            <Pagination className="mx-0 w-auto">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    text=""
                    href={`#page-${Math.max(1, safeCurrentPage - 1)}`}
                    aria-disabled={safeCurrentPage <= 1}
                    className={
                      safeCurrentPage <= 1
                        ? "pointer-events-none size-8 border border-border bg-card opacity-50"
                        : "size-8 border border-border bg-card"
                    }
                    onClick={(e) => {
                      e.preventDefault();
                      if (safeCurrentPage > 1) {
                        setCurrentPage(safeCurrentPage - 1);
                      }
                    }}
                  />
                </PaginationItem>

                {paginationItems.map((item) => {
                  if (item === "ellipsis-left" || item === "ellipsis-right") {
                    return (
                      <PaginationItem key={item}>
                        <PaginationEllipsis className="size-8" />
                      </PaginationItem>
                    );
                  }

                  const isActive = item === safeCurrentPage;

                  return (
                    <PaginationItem key={item}>
                      <PaginationLink
                        href={`#page-${item}`}
                        isActive={isActive}
                        className={
                          isActive
                            ? "size-8"
                            : "size-8 border border-border bg-card"
                        }
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentPage(item);
                        }}
                      >
                        {item}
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
                        ? "pointer-events-none size-8 border border-border bg-card opacity-50"
                        : "size-8 border border-border bg-card"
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
          <div className="flex items-center justify-between gap-1.5 pt-1 sm:hidden">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safeCurrentPage <= 1}
              className="h-8 bg-card px-2.5 text-xs"
              onClick={() => setCurrentPage(Math.max(1, safeCurrentPage - 1))}
            >
              <ChevronLeft className="size-3.5" />
              Sebelumnya
            </Button>

            <span className="whitespace-nowrap text-xs text-muted-foreground">
              Hal {safeCurrentPage} dari {totalPages}
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={safeCurrentPage >= totalPages}
              className="h-8 bg-card px-2.5 text-xs"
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