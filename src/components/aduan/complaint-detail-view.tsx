"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, ChevronLeft, Lock } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { useAuthError } from "@/hooks/use-auth-error";
import { ApiClientError } from "@/services/api-client";
import {
  createComplaintResponse,
  fetchComplaintDetail,
  fetchComplaintResponses,
} from "@/services/complaint-service";
import type {
  ComplaintDetail,
  ComplaintResponse,
  ComplaintStatus,
  ComplaintStatusHistory,
} from "@/types/api";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface ComplaintDetailViewProps {
  complaintId: string;
}

const STATUS_TIMELINE_LABELS: Record<ComplaintStatus, string> = {
  pending: "Menunggu",
  in_progress: "Diproses",
  done: "Selesai",
};

const STATUS_DOT_STYLES: Record<ComplaintStatus, string> = {
  pending: "bg-amber-600",
  in_progress: "bg-blue-600",
  done: "bg-emerald-600",
};

const LOCKED_EDIT_NOTES: Record<Exclude<ComplaintStatus, "pending">, string> = {
  in_progress: "Tidak bisa diubah karena sudah diproses",
  done: "Tidak bisa diubah karena sudah selesai",
};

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

function formatDateTimeWib(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return `${fullDateFormatter.format(date)} WIB`;
}

function formatDateShort(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return shortDateFormatter.format(date);
}

function parsePositiveId(rawId: string): number | null {
  const trimmed = decodeURIComponent(rawId).trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function DetailSkeleton() {
  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="h-5 w-36 animate-pulse rounded bg-muted/60" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_272px] lg:items-start lg:gap-5">
        <div className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <div className="h-6 w-24 animate-pulse rounded-full bg-muted/60" />
            <div className="h-4 w-14 animate-pulse rounded bg-muted/60" />
          </div>
          <div className="h-7 w-3/4 animate-pulse rounded bg-muted/60" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-muted/60" />
          <div className="space-y-2 pt-2">
            <div className="h-4 w-full animate-pulse rounded bg-muted/60" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-muted/60" />
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-6">
          <div className="h-5 w-32 animate-pulse rounded bg-muted/60" />
          <div className="h-12 w-full animate-pulse rounded bg-muted/60" />
          <div className="h-12 w-full animate-pulse rounded bg-muted/60" />
        </div>

        <div className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-6">
          <div className="h-5 w-28 animate-pulse rounded bg-muted/60" />
          <div className="h-20 w-full animate-pulse rounded-xl bg-muted/60" />
          <div className="h-24 w-full animate-pulse rounded-lg bg-muted/60" />
        </div>
      </div>
    </div>
  );
}

export function ComplaintDetailView({ complaintId }: ComplaintDetailViewProps) {
  const { handleUnauthorized } = useAuthError();
  const numericId = parsePositiveId(complaintId);

  const [complaint, setComplaint] = useState<ComplaintDetail | null>(null);
  const [responses, setResponses] = useState<ComplaintResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(numericId !== null);
  const [notFoundMessage, setNotFoundMessage] = useState<string | null>(
    numericId === null ? "ID pengaduan tidak valid." : null
  );
  const [loadErrorMessage, setLoadErrorMessage] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);

  const [replyMessage, setReplyMessage] = useState("");
  const [replyFieldError, setReplyFieldError] = useState<string | null>(null);
  const [replyApiError, setReplyApiError] = useState<string | null>(null);
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  useEffect(() => {
    if (numericId === null) return;
    const validId = numericId;
    let cancelled = false;

    async function loadDetailAndResponses() {
      try {
        const [detailRes, responsesRes] = await Promise.all([
          fetchComplaintDetail(validId),
          fetchComplaintResponses(validId),
        ]);

        if (cancelled) return;

        setComplaint(detailRes.data);
        setResponses(responsesRes.data);
        setNotFoundMessage(null);
        setLoadErrorMessage(null);
      } catch (err) {
        if (cancelled) return;
        if (handleUnauthorized(err)) return;

        if (err instanceof ApiClientError) {
          if (err.status === 404 || err.status === 403 || err.status === 400) {
            setNotFoundMessage(err.message);
            setLoadErrorMessage(null);
            return;
          }
          setLoadErrorMessage(err.message);
          return;
        }

        setLoadErrorMessage(
          "Terjadi kesalahan pada server. Coba lagi beberapa saat."
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadDetailAndResponses();
    return () => {
      cancelled = true;
    };
  }, [numericId, retryCounter, handleUnauthorized]);

  const handleRetry = () => {
    if (numericId === null) return;
    setIsLoading(true);
    setLoadErrorMessage(null);
    setNotFoundMessage(null);
    setRetryCounter((prev) => prev + 1);
  };

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (loadErrorMessage) {
    return (
      <div className="space-y-4">
        <Link
          href="/aduan"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground transition-colors hover:text-muted-foreground"
        >
          <ChevronLeft className="size-3.5" />
          Kembali ke Aduan Saya
        </Link>

        <ErrorState
          title="Detail aduan gagal dimuat"
          message={loadErrorMessage}
          onRetry={handleRetry}
        />
      </div>
    );
  }

  if (notFoundMessage || !complaint || numericId === null) {
    return (
      <div className="space-y-4">
        <Link
          href="/aduan"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground transition-colors hover:text-muted-foreground"
        >
          <ChevronLeft className="size-3.5" />
          Kembali ke Aduan Saya
        </Link>

        <EmptyState
          title="Pengaduan tidak ditemukan"
          description={
            notFoundMessage ??
            "Data aduan yang Anda cari tidak tersedia atau sudah tidak dapat diakses."
          }
          action={
            <Button
              nativeButton={false}
              render={<Link href="/aduan" />}
              size="sm"
            >
              Kembali ke Aduan Saya
            </Button>
          }
        />
      </div>
    );
  }

  const isLocked = complaint.status === "done";

  const statusHistories: ComplaintStatusHistory[] =
    complaint.status_histories && complaint.status_histories.length > 0
      ? complaint.status_histories
      : [
          {
            id: 0,
            complaint_id: complaint.id,
            from_status: null,
            to_status: complaint.status,
            changed_by: {
              id: complaint.user.id,
              name: complaint.user.name,
              role: "resident",
            },
            created_at: complaint.created_at,
          },
        ];

  const handleReplySubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLocked || isSubmittingReply) return;

    const trimmed = replyMessage.trim();
    if (!trimmed) {
      setReplyFieldError("Isi tanggapan wajib diisi");
      return;
    }

    setIsSubmittingReply(true);
    setReplyFieldError(null);
    setReplyApiError(null);

    try {
      const result = await createComplaintResponse(numericId, {
        message: trimmed,
      });

      setResponses((prev) => [...prev, result.data]);
      setReplyMessage("");
    } catch (err) {
      if (handleUnauthorized(err)) return;

      if (err instanceof ApiClientError) {
        setReplyApiError(err.message);
        toast.error(err.message);

        if (err.status === 409) {
          try {
            const latestDetail = await fetchComplaintDetail(numericId);
            setComplaint(latestDetail.data);
          } catch {
            // Abaikan error refresh status sekunder
          }
        }
        return;
      }

      const fallback =
        "Gagal mengirim balasan tanggapan. Silakan coba lagi beberapa saat.";
      setReplyApiError(fallback);
      toast.error(fallback);
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const reporterLabel = complaint.user.house_number
    ? `${complaint.user.name}, ${complaint.user.house_number}`
    : complaint.user.name;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header Mobile: Tombol Kembali + Judul Halaman */}
      <div className="flex items-center gap-3 sm:hidden">
        <Button
          nativeButton={false}
          render={<Link href="/aduan" aria-label="Kembali ke Aduan Saya" />}
          variant="outline"
          size="icon"
          className="size-9 shrink-0 rounded-lg bg-card"
        >
          <ChevronLeft className="size-4" />
        </Button>
        <span className="text-base font-bold tracking-tight text-foreground">
          Detail aduan
        </span>
      </div>

      {/* Link Kembali Desktop */}
      <div className="hidden sm:block">
        <Link
          href="/aduan"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground transition-colors hover:text-muted-foreground"
        >
          <ChevronLeft className="size-3.5" />
          Kembali ke Aduan Saya
        </Link>
      </div>

      {/* Layout Grid Responsif:
          Mobile: Detail -> Riwayat status -> Tanggapan
          Desktop: Kiri (Detail + Tanggapan), Kanan (Riwayat status) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_272px] lg:items-start lg:gap-5">
        {/* 1. Kartu Informasi Detail Aduan */}
        <section className="rounded-xl border border-border bg-card p-4 sm:p-6 lg:col-start-1 lg:row-start-1">
          <div className="flex items-center justify-between gap-3">
            <StatusBadge status={complaint.status} />

            {complaint.status === "pending" ? (
              <Link
                href={`/aduan/buat?id=${complaint.id}`}
                className="text-xs font-semibold text-foreground transition-colors hover:underline"
              >
                Ubah
              </Link>
            ) : (
              <span className="text-right text-xs text-muted-foreground">
                {LOCKED_EDIT_NOTES[complaint.status]}
              </span>
            )}
          </div>

          <h1 className="mt-3.5 text-lg leading-snug font-bold tracking-tight wrap-break-word text-foreground sm:text-xl">
            {complaint.title}
          </h1>

          {/* Metadata Desktop */}
          <div className="mt-2 hidden flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:flex">
            <span>
              <span className="text-muted-foreground">Kategori: </span>
              <span className="font-semibold text-foreground">
                {complaint.category.name}
              </span>
            </span>
            <span>
              <span className="text-muted-foreground">Pelapor: </span>
              <span className="font-semibold text-foreground">
                {reporterLabel}
              </span>
            </span>
            <span className="text-muted-foreground">
              Dikirim {formatDateTimeWib(complaint.created_at)}
            </span>
          </div>

          {/* Metadata Mobile */}
          <div className="mt-2 space-y-0.5 text-xs text-muted-foreground sm:hidden">
            <p>{complaint.category.name}</p>
            <p>Dikirim {formatDateTimeWib(complaint.created_at)}</p>
          </div>

          <p className="mt-3.5 text-sm leading-relaxed whitespace-pre-line wrap-break-word text-foreground">
            {complaint.body}
          </p>
        </section>

        {/* 2. Kartu Riwayat Status */}
        <aside className="rounded-xl border border-border bg-card p-4 sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <h2 className="text-sm font-bold text-foreground sm:text-base">
            Riwayat status
          </h2>

          <ol className="mt-4">
            {statusHistories.map((history, index) => {
              const isLast = index === statusHistories.length - 1;
              return (
                <li key={history.id} className="relative flex gap-3">
                  {/* Indikator Titik & Garis Vertikal */}
                  <div className="flex flex-col items-center">
                    <span
                      className={cn(
                        "mt-0.5 size-3 shrink-0 rounded-full",
                        STATUS_DOT_STYLES[history.to_status]
                      )}
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-1 w-px bg-border",
                        isLast ? "h-5" : "min-h-6 flex-1"
                      )}
                    />
                  </div>

                  {/* Detail Status & Waktu */}
                  <div className={cn("min-w-0 flex-1", !isLast && "pb-3.5")}>
                    <p className="text-xs leading-tight font-semibold text-foreground sm:text-sm">
                      {STATUS_TIMELINE_LABELS[history.to_status]}
                    </p>
                    <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
                      {history.changed_by.name} &middot;{" "}
                      {formatDateTimeWib(history.created_at)}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground sm:hidden">
                      {history.changed_by.name} &middot;{" "}
                      {formatDateShort(history.created_at)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>

          <p className="mt-4 hidden text-xs leading-relaxed text-muted-foreground sm:block">
            Urutan status: Menunggu, Diproses, Selesai. Tidak bisa mundur atau
            melompat.
          </p>
        </aside>

        {/* 3. Kartu Percakapan Tanggapan & Form Balas */}
        <section className="rounded-xl border border-border bg-card p-4 sm:p-6 lg:col-start-1 lg:row-start-2">
          <h2 className="text-base font-bold text-foreground">Tanggapan</h2>

          {/* Daftar Percakapan */}
          <div className="mt-4 space-y-3.5">
            {responses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
                Belum ada tanggapan dari pengurus RT maupun warga.
              </div>
            ) : (
              responses.map((item) => {
                const isResident = item.user.role === "resident";

                return (
                  <div
                    key={item.id}
                    className={cn(
                      "flex flex-col",
                      isResident ? "items-end" : "items-start"
                    )}
                  >
                    <p
                      className={cn(
                        "text-xs text-muted-foreground",
                        isResident && "text-right"
                      )}
                    >
                      {!isResident ? (
                        <>
                          <span className="font-semibold text-foreground sm:hidden">
                            {item.user.name}
                          </span>
                          <span className="hidden font-semibold text-foreground sm:inline">
                            {item.user.name} (Pengurus RT)
                          </span>
                        </>
                      ) : (
                        <span className="font-semibold text-foreground">
                          {item.user.name}
                        </span>
                      )}{" "}
                      &middot; {formatDateTimeWib(item.created_at)}
                    </p>

                    <div className="mt-1.5 w-fit max-w-[88%] rounded-xl bg-muted/80 px-4 py-3 text-sm leading-relaxed whitespace-pre-line wrap-break-word text-foreground">
                      {item.message}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Form Balas Tanggapan (disembunyikan saat status aduan done) */}
          <div className="mt-5 space-y-3">
            {replyApiError ? (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertTitle>Gagal mengirim balasan</AlertTitle>
                <AlertDescription>{replyApiError}</AlertDescription>
              </Alert>
            ) : null}

            {isLocked ? (
              <div className="flex items-center gap-2 rounded-xl bg-muted/80 px-4 py-3 text-xs text-muted-foreground">
                <Lock className="size-3.5 shrink-0" />
                <span>
                  Pengaduan yang sudah selesai tidak dapat diberi tanggapan.
                </span>
              </div>
            ) : (
              <form onSubmit={handleReplySubmit} className="space-y-3" noValidate>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="reply-message"
                    className="text-xs font-semibold text-foreground"
                  >
                    Balas tanggapan
                  </Label>
                  <Textarea
                    id="reply-message"
                    value={replyMessage}
                    disabled={isSubmittingReply}
                    onChange={(e) => {
                      setReplyMessage(e.target.value);
                      if (replyFieldError && e.target.value.trim()) {
                        setReplyFieldError(null);
                      }
                      if (replyApiError) {
                        setReplyApiError(null);
                      }
                    }}
                    placeholder="Tulis balasan untuk pengurus RT"
                    aria-invalid={Boolean(replyFieldError)}
                    className="min-h-20 resize-y rounded-lg bg-background px-3.5 py-2.5 text-sm"
                  />
                  {replyFieldError ? (
                    <p className="text-xs text-destructive">
                      {replyFieldError}
                    </p>
                  ) : null}
                </div>

                <div className="flex sm:justify-end">
                  <Button
                    type="submit"
                    disabled={isSubmittingReply}
                    className="h-9 w-full px-4 text-xs font-medium sm:w-auto"
                  >
                    {isSubmittingReply ? "Mengirim..." : "Kirim balasan"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}