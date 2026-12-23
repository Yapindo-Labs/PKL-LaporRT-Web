"use client";

import { useEffect, useState } from "react";
import { ErrorState } from "@/components/shared/error-state";
import { Card } from "@/components/ui/card";
import { useAuthError } from "@/hooks/use-auth-error";
import { cn } from "@/lib/utils";
import { ApiClientError } from "@/services/api-client";
import { fetchAdminStats } from "@/services/complaint-service";
import type { AdminStats, ComplaintStatus } from "@/types/api";

const MAX_DAILY_BAR_HEIGHT_PX = 112;

const STATUS_META: {
  status: ComplaintStatus;
  label: string;
  barClassName: string;
  dotClassName: string;
}[] = [
  {
    status: "pending",
    label: "Menunggu",
    barClassName: "bg-[#C98212]",
    dotClassName: "bg-[#C98212]",
  },
  {
    status: "in_progress",
    label: "Diproses",
    barClassName: "bg-[#3360B5]",
    dotClassName: "bg-[#3360B5]",
  },
  {
    status: "done",
    label: "Selesai",
    barClassName: "bg-[#2E8555]",
    dotClassName: "bg-[#2E8555]",
  },
];

const shortDayMonthFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

function formatShortDayMonth(rawDate: string): string {
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(rawDate.trim());
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    const utcDate = new Date(Date.UTC(year, month - 1, day));
    if (!Number.isNaN(utcDate.getTime())) {
      return shortDayMonthFormatter.format(utcDate);
    }
  }

  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return rawDate;
  return shortDayMonthFormatter.format(parsed);
}

function StatistikSkeleton() {
  return (
    <div className="space-y-4">
      <Card className="gap-0 rounded-xl border-border bg-card p-5 shadow-none sm:p-6">
        <div className="h-5 w-36 animate-pulse rounded bg-muted/60" />
        <div className="mt-4 h-3 w-full animate-pulse rounded-full bg-muted/60" />
        <div className="mt-4 flex flex-wrap gap-6 sm:gap-11">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="space-y-2">
              <div className="h-3.5 w-16 animate-pulse rounded bg-muted/60" />
              <div className="h-7 w-10 animate-pulse rounded bg-muted/60" />
            </div>
          ))}
        </div>
      </Card>

      <Card className="gap-0 rounded-xl border-border bg-card p-5 shadow-none sm:p-6">
        <div className="h-5 w-28 animate-pulse rounded bg-muted/60" />
        <div className="mt-4 space-y-4">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="flex items-center gap-3 sm:gap-5">
              <div className="h-3.5 w-28 animate-pulse rounded bg-muted/60 sm:w-40" />
              <div className="h-3 flex-1 animate-pulse rounded-full bg-muted/60" />
              <div className="h-3.5 w-6 animate-pulse rounded bg-muted/60" />
            </div>
          ))}
        </div>
      </Card>

      <Card className="gap-0 rounded-xl border-border bg-card p-5 shadow-none sm:p-6">
        <div className="h-5 w-44 animate-pulse rounded bg-muted/60" />
        <div className="mt-6 grid grid-cols-7 items-end gap-1.5 border-b border-border/80 pb-1 sm:gap-4">
          {[48, 72, 24, 96, 64, 84, 52].map((height, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <div
                style={{ height: `${height}px` }}
                className="w-6 animate-pulse rounded-t-sm bg-muted/60 sm:w-9"
              />
            </div>
          ))}
        </div>
        <div className="mt-2.5 grid grid-cols-7 gap-1.5 sm:gap-4">
          {[1, 2, 3, 4, 5, 6, 7].map((idx) => (
            <div
              key={idx}
              className="mx-auto h-3.5 w-8 animate-pulse rounded bg-muted/60"
            />
          ))}
        </div>
      </Card>
    </div>
  );
}

export function AdminStatistikView() {
  const { handleUnauthorized } = useAuthError();

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadStats() {
      try {
        const response = await fetchAdminStats();
        if (cancelled) return;

        setStats(response.data);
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

    void loadStats();
    return () => {
      cancelled = true;
    };
  }, [retryCounter, handleUnauthorized]);

  const handleRetry = () => {
    setIsLoading(true);
    setErrorMessage(null);
    setRetryCounter((prev) => prev + 1);
  };

  const byStatus = STATUS_META.map((meta) => ({
    ...meta,
    count: stats?.by_status?.[meta.status] ?? 0,
  }));

  const totalComplaints = byStatus.reduce((sum, item) => sum + item.count, 0);

  const byCategory = stats?.by_category ?? [];
  const maxCategoryCount = Math.max(1, ...byCategory.map((item) => item.total));

  const last7Days = (stats?.last_7_days ?? []).map((item) => ({
    rawDate: item.date,
    dateLabel: formatShortDayMonth(item.date),
    count: item.total,
  }));

  const last7DaysTotal = last7Days.reduce((sum, item) => sum + item.count, 0);
  const maxDailyCount = Math.max(1, ...last7Days.map((item) => item.count));

  return (
    <div className="space-y-5">
      {/* Header Halaman */}
      <div>
        <h1 className="text-2xl leading-tight font-bold tracking-tight text-foreground">
          Statistik
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Ringkasan seluruh aduan RT 04.
        </p>
      </div>

      {isLoading ? (
        <StatistikSkeleton />
      ) : errorMessage || !stats ? (
        <ErrorState
          title="Statistik gagal dimuat"
          message={errorMessage ?? "Data statistik tidak tersedia."}
          onRetry={handleRetry}
        />
      ) : (
        <div className="space-y-4">
          {/* Kartu 1: Per status */}
          <Card className="gap-0 rounded-xl border-border bg-card p-5 shadow-none sm:p-6">
            <div className="flex items-baseline gap-2.5">
              <h2 className="text-sm font-bold text-foreground sm:text-[15px]">
                Per status
              </h2>
              <span className="text-xs text-muted-foreground">
                {totalComplaints} aduan
              </span>
            </div>

            {/* Stacked Progress Bar 3 Status */}
            <div
              role="img"
              aria-label={`Distribusi status: ${byStatus
                .map((item) => `${item.label} ${item.count}`)
                .join(", ")}`}
              className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-muted"
            >
              {byStatus.map((item) => {
                const widthPercent =
                  totalComplaints > 0
                    ? (item.count / totalComplaints) * 100
                    : 0;

                return (
                  <div
                    key={item.status}
                    style={{ width: `${widthPercent}%` }}
                    className={cn("h-full transition-all", item.barClassName)}
                  />
                );
              })}
            </div>

            {/* Legenda & Angka Besar per Status */}
            <div className="mt-4 flex flex-wrap items-start gap-5 sm:gap-11">
              {byStatus.map((item) => (
                <div key={item.status} className="min-w-16">
                  <div className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-2.5 shrink-0 rounded-[3px]",
                        item.dotClassName
                      )}
                    />
                    <span className="text-xs text-muted-foreground">
                      {item.label}
                    </span>
                  </div>
                  <p className="mt-1.5 text-2xl leading-none font-bold tracking-tight text-foreground tabular-nums">
                    {item.count}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* Kartu 2: Per kategori */}
          <Card className="gap-0 rounded-xl border-border bg-card p-5 shadow-none sm:p-6">
            <h2 className="text-sm font-bold text-foreground sm:text-[15px]">
              Per kategori
            </h2>

            {byCategory.length === 0 ? (
              <p className="mt-4 text-xs text-muted-foreground">
                Belum ada data kategori aduan.
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {byCategory.map((item) => {
                  const widthPercent = (item.total / maxCategoryCount) * 100;

                  return (
                    <div
                      key={item.category_id}
                      className="flex items-center gap-3 sm:gap-5"
                    >
                      <span className="w-28 shrink-0 truncate text-xs text-foreground sm:w-40">
                        {item.category_name}
                      </span>

                      <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          style={{ width: `${widthPercent}%` }}
                          className="h-full rounded-full bg-primary transition-all"
                        />
                      </div>

                      <span className="w-6 shrink-0 text-right text-xs font-bold text-foreground tabular-nums">
                        {item.total}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Kartu 3: 7 hari terakhir */}
          <Card className="gap-0 rounded-xl border-border bg-card p-5 shadow-none sm:p-6">
            <div className="flex items-baseline gap-2.5">
              <h2 className="text-sm font-bold text-foreground sm:text-[15px]">
                7 hari terakhir
              </h2>
              <span className="text-xs text-muted-foreground">
                {last7DaysTotal} aduan baru
              </span>
            </div>

            {/* Grafik Batang Vertikal 7 Hari */}
            <div className="mt-6">
              <div className="grid grid-cols-7 gap-1.5 border-b border-border/80 sm:gap-4">
                {last7Days.map((item) => {
                  const barHeightPx =
                    item.count === 0
                      ? 2
                      : Math.max(
                          14,
                          Math.round(
                            (item.count / maxDailyCount) *
                              MAX_DAILY_BAR_HEIGHT_PX
                          )
                        );

                  return (
                    <div
                      key={item.rawDate}
                      className="flex flex-col items-center justify-end"
                    >
                      <span className="mb-1.5 text-xs font-bold text-foreground tabular-nums">
                        {item.count}
                      </span>
                      <div
                        style={{ height: `${barHeightPx}px` }}
                        className={cn(
                          "w-6 bg-primary transition-all sm:w-9",
                          item.count === 0 ? "rounded-t-xs" : "rounded-t-sm"
                        )}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="mt-2.5 grid grid-cols-7 gap-1.5 sm:gap-4">
                {last7Days.map((item) => {
                  const [day, month] = item.dateLabel.split(" ");

                  return (
                    <span
                      key={item.rawDate}
                      className="flex flex-col items-center text-center text-[11px] leading-tight text-muted-foreground sm:block sm:text-xs sm:leading-normal sm:whitespace-nowrap"
                    >
                      <span>{day}</span>
                      {month ? (
                        <>
                          <span className="hidden sm:inline"> </span>
                          <span>{month}</span>
                        </>
                      ) : null}
                    </span>
                  );
                })}
              </div>
            </div>

            <p className="mt-5 text-xs text-muted-foreground">
              Hari tanpa aduan tetap ditampilkan dengan angka 0.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}