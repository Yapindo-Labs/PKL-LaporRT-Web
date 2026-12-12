"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Search,
} from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ApiClientError } from "@/services/api-client";
import {
  fetchCategories,
  fetchComplaints,
} from "@/services/complaint-service";
import type { Category, Complaint, ComplaintStatus } from "@/types/api";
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

type StatusFilter = "all" | ComplaintStatus;
type PaginationToken = number | "ellipsis-left" | "ellipsis-right";

const ITEMS_PER_PAGE = 10;
const SEARCH_DEBOUNCE_MS = 350;

const VALID_STATUSES: ComplaintStatus[] = ["pending", "in_progress", "done"];

const STATUS_ITEMS: Record<StatusFilter, string> = {
  all: "Semua status",
  pending: "Menunggu",
  in_progress: "Diproses",
  done: "Selesai",
};

function parseStatusParam(raw: string | null): StatusFilter {
  if (raw && VALID_STATUSES.includes(raw as ComplaintStatus)) {
    return raw as ComplaintStatus;
  }
  return "all";
}

function parseCategoryIdParam(raw: string | null): string {
  if (!raw) return "all";
  const parsed = Number(raw);
  if (Number.isInteger(parsed) && parsed > 0) {
    return String(parsed);
  }
  return "all";
}

function parsePageParam(raw: string | null): number {
  if (!raw) return 1;
  const parsed = Number(raw);
  if (Number.isInteger(parsed) && parsed >= 1) {
    return parsed;
  }
  return 1;
}

const fullDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

function formatSubmittedFull(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return `${fullDateFormatter.format(date)} WIB`;
}

function formatSubmittedShort(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return shortDateFormatter.format(date);
}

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
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlQuery = searchParams.get("q") ?? "";
  const statusFilter = parseStatusParam(searchParams.get("status"));
  const categoryFilter = parseCategoryIdParam(searchParams.get("category_id"));
  const currentPage = parsePageParam(searchParams.get("page"));

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [perPage, setPerPage] = useState(ITEMS_PER_PAGE);

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);

  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setSearchInput(urlQuery);
  }

  const updateUrlParams = useCallback(
    (updates: {
      q?: string;
      status?: StatusFilter;
      categoryId?: string;
      page?: number;
    }) => {
      const nextParams = new URLSearchParams(searchParams.toString());

      if (updates.q !== undefined) {
        const trimmed = updates.q.trim();
        if (trimmed.length > 0) {
          nextParams.set("q", trimmed);
        } else {
          nextParams.delete("q");
        }
      }

      if (updates.status !== undefined) {
        if (updates.status !== "all") {
          nextParams.set("status", updates.status);
        } else {
          nextParams.delete("status");
        }
      }

      if (updates.categoryId !== undefined) {
        if (updates.categoryId !== "all") {
          nextParams.set("category_id", updates.categoryId);
        } else {
          nextParams.delete("category_id");
        }
      }

      if (updates.page !== undefined) {
        if (updates.page > 1) {
          nextParams.set("page", String(updates.page));
        } else {
          nextParams.delete("page");
        }
      }

      const queryString = nextParams.toString();
      const targetUrl = queryString ? `${pathname}?${queryString}` : pathname;
      router.replace(targetUrl, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Sinkronisasi input pencarian ke query URL dengan debounce
  useEffect(() => {
    const trimmedInput = searchInput.trim();
    const trimmedUrl = urlQuery.trim();
    if (trimmedInput === trimmedUrl) return;

    const timer = window.setTimeout(() => {
      setIsLoading(true);
      setErrorMessage(null);
      updateUrlParams({ q: trimmedInput, page: 1 });
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timer);
  }, [searchInput, urlQuery, updateUrlParams]);

  // Ambil daftar kategori aktif untuk dropdown filter
  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const response = await fetchCategories(true);
        if (!cancelled) {
          setCategories(response.data);
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiClientError && err.status === 401) {
          router.replace("/login");
          return;
        }
      } finally {
        if (!cancelled) {
          setIsLoadingCategories(false);
        }
      }
    }

    void loadCategories();
    return () => {
      cancelled = true;
    };
  }, [router]);

  // Ambil daftar aduan berdasarkan query URL
  useEffect(() => {
    let cancelled = false;

    async function loadComplaints() {
      try {
        const trimmedQuery = urlQuery.trim();
        const numericCategoryId =
          categoryFilter !== "all" ? Number(categoryFilter) : undefined;

        const response = await fetchComplaints({
          page: currentPage,
          per_page: ITEMS_PER_PAGE,
          status: statusFilter !== "all" ? statusFilter : undefined,
          category_id: numericCategoryId,
          q: trimmedQuery.length > 0 ? trimmedQuery : undefined,
        });

        if (cancelled) return;

        const nextTotal = response.meta?.total ?? response.data.length;
        const nextPerPage = response.meta?.per_page ?? ITEMS_PER_PAGE;
        const calculatedPages = Math.max(1, Math.ceil(nextTotal / nextPerPage));

        if (nextTotal > 0 && currentPage > calculatedPages) {
          updateUrlParams({ page: calculatedPages });
          return;
        }

        setComplaints(response.data);
        setTotalItems(nextTotal);
        setPerPage(nextPerPage);
        setErrorMessage(null);
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiClientError && err.status === 401) {
          router.replace("/login");
          return;
        }
        const message =
          err instanceof ApiClientError
            ? err.message
            : "Terjadi kesalahan pada server. Coba lagi beberapa saat.";
        setErrorMessage(message);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadComplaints();
    return () => {
      cancelled = true;
    };
  }, [
    urlQuery,
    statusFilter,
    categoryFilter,
    currentPage,
    retryCounter,
    router,
    updateUrlParams,
  ]);

  const categoryItems = useMemo(() => {
    const items: Record<string, string> = {
      all: "Semua kategori",
      ...Object.fromEntries(
        categories.map((cat) => [String(cat.id), cat.name])
      ),
    };

    if (categoryFilter !== "all" && !items[categoryFilter]) {
      items[categoryFilter] = isLoadingCategories
        ? "Memuat kategori..."
        : `Kategori #${categoryFilter}`;
    }

    return items;
  }, [categories, categoryFilter, isLoadingCategories]);

  const normalizedUrlQuery = urlQuery.trim();
  const hasActiveFilter =
    normalizedUrlQuery.length > 0 ||
    statusFilter !== "all" ||
    categoryFilter !== "all";

  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginationItems = useMemo(
    () => getPaginationItems(safeCurrentPage, totalPages),
    [safeCurrentPage, totalPages]
  );

  const startItem =
    totalItems === 0 ? 0 : (safeCurrentPage - 1) * perPage + 1;
  const endItem = Math.min(safeCurrentPage * perPage, totalItems);

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
  };

  const handleStatusChange = (value: string | null) => {
    const nextStatus = (value as StatusFilter) ?? "all";
    if (nextStatus === statusFilter) return;
    setIsLoading(true);
    setErrorMessage(null);
    updateUrlParams({ status: nextStatus, page: 1 });
  };

  const handleCategoryChange = (value: string | null) => {
    const nextCategory = value ?? "all";
    if (nextCategory === categoryFilter) return;
    setIsLoading(true);
    setErrorMessage(null);
    updateUrlParams({ categoryId: nextCategory, page: 1 });
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage === currentPage || nextPage < 1 || nextPage > totalPages) {
      return;
    }
    setIsLoading(true);
    setErrorMessage(null);
    updateUrlParams({ page: nextPage });
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setIsLoading(true);
    setErrorMessage(null);
    router.replace(pathname, { scroll: false });
  };

  const handleRetry = () => {
    setIsLoading(true);
    setErrorMessage(null);
    setRetryCounter((prev) => prev + 1);
  };

  const filterSummaryText =
    normalizedUrlQuery.length > 0
      ? `${totalItems} aduan ditemukan untuk "${normalizedUrlQuery}"`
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
            value={searchInput}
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
            items={categoryItems}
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
              {categories.map((category) => (
                <SelectItem key={category.id} value={String(category.id)}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Konten Utama: Loading, Error, Empty, atau Daftar Aduan */}
      {isLoading ? (
        <LoadingState count={5} />
      ) : errorMessage ? (
        <ErrorState
          title="Aduan gagal dimuat"
          message={errorMessage}
          onRetry={handleRetry}
        />
      ) : complaints.length === 0 ? (
        hasActiveFilter ? (
          <EmptyState
            title="Aduan tidak ditemukan"
            description="Tidak ada aduan yang cocok dengan kata kunci atau filter yang dipilih."
            action={
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
              >
                Reset filter
              </Button>
            }
          />
        ) : (
          <EmptyState
            action={
              <Button
                nativeButton={false}
                render={<Link href="/aduan/buat" />}
                size="sm"
              >
                Buat aduan
              </Button>
            }
          />
        )
      ) : (
        <>
          {/* Tampilan Desktop & Tablet: Tabel/List Terpadu dalam Satu Card */}
          <div className="hidden overflow-hidden rounded-xl border border-border bg-card sm:block">
            {hasActiveFilter ? (
              <div className="border-b border-border px-5 py-2.5 text-xs text-muted-foreground">
                {filterSummaryText}
              </div>
            ) : null}

            <div className="divide-y divide-border">
              {complaints.map((item) => (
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
                      {item.category.name} &middot; dikirim{" "}
                      {formatSubmittedFull(item.created_at)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-4">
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

            {complaints.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="min-w-0 flex-1 text-sm leading-snug font-semibold wrap-break-word text-foreground">
                    <Link
                      href={`/aduan/${item.id}`}
                      className="hover:underline"
                    >
                      {item.title}
                    </Link>
                  </h2>
                  <StatusBadge status={item.status} className="shrink-0" />
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <p className="min-w-0 flex-1 text-xs leading-relaxed text-muted-foreground">
                    {item.category.name} &middot;{" "}
                    {formatSubmittedShort(item.created_at)}
                  </p>
                  {item.status === "pending" ? (
                    <Button
                      nativeButton={false}
                      render={<Link href={`/aduan/buat?id=${item.id}`} />}
                      variant="outline"
                      size="sm"
                      className="h-7 shrink-0 px-2.5 text-xs"
                    >
                      <Pencil className="size-3" />
                      Ubah
                    </Button>
                  ) : null}
                </div>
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
                    href={`?page=${Math.max(1, safeCurrentPage - 1)}`}
                    aria-disabled={safeCurrentPage <= 1}
                    className={
                      safeCurrentPage <= 1
                        ? "pointer-events-none size-8 border border-border bg-card opacity-50"
                        : "size-8 border border-border bg-card"
                    }
                    onClick={(e) => {
                      e.preventDefault();
                      if (safeCurrentPage > 1) {
                        handlePageChange(safeCurrentPage - 1);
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
                        href={`?page=${item}`}
                        isActive={isActive}
                        className={
                          isActive
                            ? "size-8"
                            : "size-8 border border-border bg-card"
                        }
                        onClick={(e) => {
                          e.preventDefault();
                          handlePageChange(item);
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
                    href={`?page=${Math.min(totalPages, safeCurrentPage + 1)}`}
                    aria-disabled={safeCurrentPage >= totalPages}
                    className={
                      safeCurrentPage >= totalPages
                        ? "pointer-events-none size-8 border border-border bg-card opacity-50"
                        : "size-8 border border-border bg-card"
                    }
                    onClick={(e) => {
                      e.preventDefault();
                      if (safeCurrentPage < totalPages) {
                        handlePageChange(safeCurrentPage + 1);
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
              onClick={() => handlePageChange(Math.max(1, safeCurrentPage - 1))}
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
                handlePageChange(Math.min(totalPages, safeCurrentPage + 1))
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