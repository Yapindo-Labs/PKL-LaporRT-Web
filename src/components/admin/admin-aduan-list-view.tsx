"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { useAuthError } from "@/hooks/use-auth-error";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type StatusFilter = "all" | ComplaintStatus;
type PageToken = number | "ellipsis-left" | "ellipsis-right";

const ITEMS_PER_PAGE = 10;
const SEARCH_DEBOUNCE_MS = 350;

const VALID_STATUSES: ComplaintStatus[] = ["pending", "in_progress", "done"];

const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "pending", label: "Menunggu" },
  { value: "in_progress", label: "Diproses" },
  { value: "done", label: "Selesai" },
];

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

const tableDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

function formatTableDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return tableDateFormatter.format(date);
}

function getPaginationTokens(
  currentPage: number,
  totalPages: number
): PageToken[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const tokens: PageToken[] = [1];
  const leftSibling = Math.max(2, currentPage - 1);
  const rightSibling = Math.min(totalPages - 1, currentPage + 1);

  if (leftSibling > 2) {
    tokens.push("ellipsis-left");
  }

  for (let page = leftSibling; page <= rightSibling; page++) {
    tokens.push(page);
  }

  if (rightSibling < totalPages - 1) {
    tokens.push("ellipsis-right");
  }

  tokens.push(totalPages);
  return tokens;
}

export function AdminAduanListView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { handleUnauthorized } = useAuthError();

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

  // Debounce input pencarian sebelum menyinkronkan ke query URL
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

  // Ambil daftar semua kategori untuk filter dropdown admin
  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const response = await fetchCategories(false);
        if (!cancelled) {
          setCategories(response.data);
        }
      } catch (err) {
        if (cancelled) return;
        if (handleUnauthorized(err)) return;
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
  }, [handleUnauthorized]);

  // Ambil daftar seluruh aduan dari API berdasarkan query URL
  useEffect(() => {
    let cancelled = false;

    async function loadAllComplaints() {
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
        if (handleUnauthorized(err)) return;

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

    void loadAllComplaints();
    return () => {
      cancelled = true;
    };
  }, [
    urlQuery,
    statusFilter,
    categoryFilter,
    currentPage,
    retryCounter,
    handleUnauthorized,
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
    statusFilter !== "all" ||
    normalizedUrlQuery.length > 0 ||
    categoryFilter !== "all";

  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const pageTokens = useMemo(
    () => getPaginationTokens(safeCurrentPage, totalPages),
    [safeCurrentPage, totalPages]
  );

  const startItem =
    totalItems === 0 ? 0 : (safeCurrentPage - 1) * perPage + 1;
  const endItem = Math.min(safeCurrentPage * perPage, totalItems);

  const handleStatusTabChange = (nextStatus: StatusFilter) => {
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
              onClick={() => handleStatusTabChange(tab.value)}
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
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari judul aduan"
            aria-label="Cari judul aduan"
            className="h-9 rounded-lg border-border bg-card pl-9 text-sm placeholder:text-muted-foreground"
          />
        </div>

        <Select
          value={categoryFilter}
          items={categoryItems}
          onValueChange={handleCategoryChange}
        >
          <SelectTrigger
            aria-label="Filter kategori aduan"
            className="h-9 w-full rounded-lg border-border bg-card text-xs font-medium text-foreground sm:w-48"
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

      {/* Konten Utama: Loading, Error, Empty, atau Tabel Semua Aduan */}
      {isLoading ? (
        <LoadingState count={6} />
      ) : errorMessage ? (
        <ErrorState
          title="Daftar aduan gagal dimuat"
          message={errorMessage}
          onRetry={handleRetry}
        />
      ) : complaints.length === 0 ? (
        <EmptyState
          title="Aduan tidak ditemukan"
          description={
            hasActiveFilter
              ? "Tidak ada aduan warga yang cocok dengan pencarian atau filter yang dipilih."
              : "Belum ada aduan warga yang masuk saat ini."
          }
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
          {/* Tabel Semua Aduan (bisa digeser horizontal pada tampilan HP) */}
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-border bg-muted/35 hover:bg-muted/35">
                  <TableHead className="h-10 w-[39%] min-w-56 px-4 text-xs font-medium text-muted-foreground sm:min-w-68">
                    Judul
                  </TableHead>
                  <TableHead className="h-10 w-[16%] min-w-32 px-3 text-xs font-medium text-muted-foreground">
                    Pelapor
                  </TableHead>
                  <TableHead className="h-10 w-[14%] min-w-32 px-3 text-xs font-medium text-muted-foreground">
                    Kategori
                  </TableHead>
                  <TableHead className="h-10 w-[12%] min-w-26 px-3 text-xs font-medium text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="h-10 w-[12%] min-w-26 px-3 text-xs font-medium text-muted-foreground">
                    Dikirim
                  </TableHead>
                  <TableHead className="h-10 w-[7%] min-w-20 px-4 text-right text-xs font-medium text-muted-foreground">
                    <span className="sr-only">Aksi</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {complaints.map((item) => (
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
                          {item.user.name}
                        </p>
                        {item.user.house_number ? (
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            Rumah {item.user.house_number}
                          </p>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="px-3 py-3 text-xs leading-snug whitespace-normal text-muted-foreground">
                      {item.category.name}
                    </TableCell>
                    <TableCell className="px-3 py-3">
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell className="px-3 py-3 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                      {formatTableDate(item.created_at)}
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
                    href={`?page=${Math.max(1, safeCurrentPage - 1)}`}
                    aria-disabled={safeCurrentPage <= 1}
                    className={
                      safeCurrentPage <= 1
                        ? "pointer-events-none size-8 rounded-md border border-border bg-card p-0 opacity-45"
                        : "size-8 rounded-md border border-border bg-card p-0 hover:bg-muted/60"
                    }
                    onClick={(e) => {
                      e.preventDefault();
                      if (safeCurrentPage > 1) {
                        handlePageChange(safeCurrentPage - 1);
                      }
                    }}
                  />
                </PaginationItem>

                {pageTokens.map((token) => {
                  if (token === "ellipsis-left" || token === "ellipsis-right") {
                    return (
                      <PaginationItem key={token}>
                        <PaginationEllipsis className="size-8" />
                      </PaginationItem>
                    );
                  }

                  const isActive = token === safeCurrentPage;
                  return (
                    <PaginationItem key={token}>
                      <PaginationLink
                        href={`?page=${token}`}
                        isActive={isActive}
                        className={
                          isActive
                            ? "size-8 rounded-md bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                            : "size-8 rounded-md border border-border bg-card text-xs font-medium text-foreground hover:bg-muted/60"
                        }
                        onClick={(e) => {
                          e.preventDefault();
                          handlePageChange(token);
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
                    href={`?page=${Math.min(totalPages, safeCurrentPage + 1)}`}
                    aria-disabled={safeCurrentPage >= totalPages}
                    className={
                      safeCurrentPage >= totalPages
                        ? "pointer-events-none size-8 rounded-md border border-border bg-card p-0 opacity-45"
                        : "size-8 rounded-md border border-border bg-card p-0 hover:bg-muted/60"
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
          <div className="flex items-center justify-between gap-1.5 pt-1 md:hidden">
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