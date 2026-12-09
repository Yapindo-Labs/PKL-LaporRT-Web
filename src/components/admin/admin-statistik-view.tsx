import { Card } from "@/components/ui/card";
import { MOCK_ADMIN_STATISTICS } from "@/data/mock-statistics";
import { cn } from "@/lib/utils";

const MAX_DAILY_BAR_HEIGHT_PX = 112;

export function AdminStatistikView() {
  const {
    totalComplaints,
    byStatus,
    byCategory,
    last7DaysTotal,
    last7Days,
  } = MOCK_ADMIN_STATISTICS;

  const maxCategoryCount = Math.max(
    1,
    ...byCategory.map((item) => item.count)
  );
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
                totalComplaints > 0 ? (item.count / totalComplaints) * 100 : 0;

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

          <div className="mt-4 space-y-4">
            {byCategory.map((item) => {
              const widthPercent = (item.count / maxCategoryCount) * 100;

              return (
                <div
                  key={item.category}
                  className="flex items-center gap-3 sm:gap-5"
                >
                  <span className="w-28 shrink-0 text-xs text-foreground sm:w-40">
                    {item.category}
                  </span>

                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      style={{ width: `${widthPercent}%` }}
                      className="h-full rounded-full bg-primary transition-all"
                    />
                  </div>

                  <span className="w-6 shrink-0 text-right text-xs font-bold text-foreground tabular-nums">
                    {item.count}
                  </span>
                </div>
              );
            })}
          </div>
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
                          (item.count / maxDailyCount) * MAX_DAILY_BAR_HEIGHT_PX
                        )
                      );

                return (
                  <div
                    key={item.dateLabel}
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
                    key={item.dateLabel}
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
    </div>
  );
}