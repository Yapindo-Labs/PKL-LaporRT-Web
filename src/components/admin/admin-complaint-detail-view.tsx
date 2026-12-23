"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertCircle, AlertTriangle, ChevronLeft, Lock } from "lucide-react";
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
  updateComplaintStatus,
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

interface AdminComplaintDetailViewProps {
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

const STATUS_HIGHLIGHT_TEXT: Record<ComplaintStatus, string> = {
  pending: "text-amber-700 dark:text-amber-400",
  in_progress: "text-blue-700 dark:text-blue-400",
  done: "text-emerald-700 dark:text-emerald-400",
};

const NEXT_STATUS_CONFIG: Record<
  Exclude<ComplaintStatus, "done">,
  { nextStatus: ComplaintStatus; buttonLabel: string; toastTitle: string }
> = {
  pending: {
    nextStatus: "in_progress",
    buttonLabel: "Tandai Diproses",
    toastTitle: "Status diubah menjadi Diproses",
  },
  in_progress: {
    nextStatus: "done",
    buttonLabel: "Tandai Selesai",
    toastTitle: "Aduan ditandai Selesai",
  },
};

const fullDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

function formatDateTimeWib(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return `${fullDateFormatter.format(date)} WIB`;
}

function parsePositiveId(rawId: string): number | null {
  const trimmed = decodeURIComponent(rawId).trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

function AdminDetailSkeleton() {
  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="h-5 w-40 animate-pulse rounded bg-muted/60" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_272px] lg:items-start lg:gap-5">
        <div className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-6">
          <div className="h-6 w-24 animate-pulse rounded-full bg-muted/60" />
          <div className="h-7 w-3/4 animate-pulse rounded bg-muted/60" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-muted/60" />
          <div className="space-y-2 pt-2">
            <div className="h-4 w-full animate-pulse rounded bg-muted/60" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-muted/60" />
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5">
            <div className="h-5 w-28 animate-pulse rounded bg-muted/60" />
            <div className="h-10 w-full animate-pulse rounded bg-muted/60" />
            <div className="h-9 w-full animate-pulse rounded-lg bg-muted/60" />
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5">
            <div className="h-5 w-32 animate-pulse rounded bg-muted/60" />
            <div className="h-12 w-full animate-pulse rounded bg-muted/60" />
          </div>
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

export function AdminComplaintDetailView({
  complaintId,
}: AdminComplaintDetailViewProps) {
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

  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isConfirmDoneOpen, setIsConfirmDoneOpen] = useState(false);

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

  useEffect(() => {
    if (!isConfirmDoneOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isUpdatingStatus) {
        setIsConfirmDoneOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isConfirmDoneOpen, isUpdatingStatus]);

  const handleRetry = () => {
    if (numericId === null) return;
    setIsLoading(true);
    setLoadErrorMessage(null);
    setNotFoundMessage(null);
    setRetryCounter((prev) => prev + 1);
  };

  if (isLoading) {
    return <AdminDetailSkeleton />;
  }

  if (loadErrorMessage) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/aduan"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground transition-colors hover:text-muted-foreground"
        >
          <ChevronLeft className="size-3.5" />
          Kembali ke Semua Aduan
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
          href="/admin/aduan"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground transition-colors hover:text-muted-foreground"
        >
          <ChevronLeft className="size-3.5" />
          Kembali ke Semua Aduan
        </Link>

        <EmptyState
          title="Pengaduan tidak ditemukan"
          description={
            notFoundMessage ??
            "Data aduan yang Anda cari tidak tersedia atau sudah dihapus."
          }
          action={
            <Button
              nativeButton={false}
              render={<Link href="/admin/aduan" />}
              size="sm"
            >
              Kembali ke Semua Aduan
            </Button>
          }
        />
      </div>
    );
  }

  const isDone = complaint.status === "done";
  const nextAction =
    complaint.status !== "done" ? NEXT_STATUS_CONFIG[complaint.status] : null;
  const hasUnsentDraft = replyMessage.trim().length > 0;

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

  const executeStatusUpdate = async () => {
    if (!nextAction || isUpdatingStatus) return;

    setIsUpdatingStatus(true);

    try {
      const updatedRes = await updateComplaintStatus(numericId, {
        status: nextAction.nextStatus,
      });

      try {
        const latestDetail = await fetchComplaintDetail(numericId);
        setComplaint(latestDetail.data);
      } catch {
        setComplaint((prev) =>
          prev
            ? {
                ...prev,
                ...updatedRes.data,
              }
            : prev
        );
      }

      setIsConfirmDoneOpen(false);
      toast.success(nextAction.toastTitle);
    } catch (err) {
      if (handleUnauthorized(err)) return;

      setIsConfirmDoneOpen(false);

      if (err instanceof ApiClientError) {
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

      toast.error("Gagal mengubah status aduan. Silakan coba lagi.");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleStatusButtonClick = () => {
    if (!nextAction || isUpdatingStatus) return;

    if (nextAction.nextStatus === "done") {
      setIsConfirmDoneOpen(true);
      return;
    }

    void executeStatusUpdate();
  };

  const handleReplySubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isDone || isSubmittingReply) return;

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
      toast.success("Tanggapan terkirim");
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
        "Gagal mengirim tanggapan. Silakan coba lagi beberapa saat.";
      setReplyApiError(fallback);
      toast.error(fallback);
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const reporterDesktopLabel = complaint.user.house_number
    ? `${complaint.user.name}, ${complaint.user.house_number}`
    : complaint.user.name;

  const reporterMobileLabel = complaint.user.house_number
    ? `${complaint.user.name} (${complaint.user.house_number})`
    : complaint.user.name;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header Mobile */}
      <div className="flex items-center gap-3 sm:hidden">
        <Button
          nativeButton={false}
          render={
            <Link href="/admin/aduan" aria-label="Kembali ke Semua Aduan" />
          }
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
          href="/admin/aduan"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground transition-colors hover:text-muted-foreground"
        >
          <ChevronLeft className="size-3.5" />
          Kembali ke Semua Aduan
        </Link>
      </div>

      {/* Layout Grid 2 Kolom Desktop */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_272px] lg:items-start lg:gap-5">
        {/* Kolom Kiri Atas: Kartu Detail Aduan */}
        <section className="rounded-xl border border-border bg-card p-4 sm:p-6 lg:col-start-1 lg:row-start-1">
          <div className="flex items-center justify-between gap-3">
            <StatusBadge status={complaint.status} />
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
                {reporterDesktopLabel}
              </span>
            </span>
            <span className="text-muted-foreground">
              Dikirim {formatDateTimeWib(complaint.created_at)}
            </span>
          </div>

          {/* Metadata Mobile */}
          <div className="mt-2 space-y-0.5 text-xs text-muted-foreground sm:hidden">
            <p>
              {complaint.category.name} &middot; {reporterMobileLabel}
            </p>
            <p>Dikirim {formatDateTimeWib(complaint.created_at)}</p>
          </div>

          <p className="mt-3.5 text-sm leading-relaxed whitespace-pre-line wrap-break-word text-foreground">
            {complaint.body}
          </p>
        </section>

        {/* Kolom Kanan: Panel Ubah Status & Riwayat Status */}
        <div className="space-y-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {nextAction ? (
            <section className="rounded-xl border border-border bg-card p-4 sm:p-5">
              <h2 className="text-sm font-bold text-foreground sm:text-base">
                Ubah status
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Status sekarang{" "}
                <span
                  className={cn(
                    "font-semibold",
                    STATUS_HIGHLIGHT_TEXT[complaint.status]
                  )}
                >
                  {STATUS_TIMELINE_LABELS[complaint.status]}
                </span>
                . Langkah berikutnya:
              </p>
              <Button
                type="button"
                disabled={isUpdatingStatus}
                className="mt-3.5 h-9 w-full rounded-lg text-xs font-semibold"
                onClick={handleStatusButtonClick}
              >
                {isUpdatingStatus ? "Memproses..." : nextAction.buttonLabel}
              </Button>
            </section>
          ) : null}

          <aside className="rounded-xl border border-border bg-card p-4 sm:p-5">
            <h2 className="text-sm font-bold text-foreground sm:text-base">
              Riwayat status
            </h2>

            <ol className="mt-4">
              {statusHistories.map((history, index) => {
                const isLast = index === statusHistories.length - 1;
                return (
                  <li key={history.id} className="relative flex gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        className={cn(
                          "mt-0.5 size-3 shrink-0 rounded-full",
                          STATUS_DOT_STYLES[history.to_status]
                        )}
                      />
                      {!isLast ? (
                        <span
                          aria-hidden="true"
                          className="mt-1 min-h-6 w-px flex-1 bg-border"
                        />
                      ) : null}
                    </div>

                    <div className={cn("min-w-0 flex-1", !isLast && "pb-3.5")}>
                      <p className="text-xs leading-tight font-semibold text-foreground sm:text-sm">
                        {STATUS_TIMELINE_LABELS[history.to_status]}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {history.changed_by.name} &middot;{" "}
                        {formatDateTimeWib(history.created_at)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </aside>
        </div>

        {/* Kolom Kiri Bawah: Kartu Tanggapan & Form Balas */}
        <section className="rounded-xl border border-border bg-card p-4 sm:p-6 lg:col-start-1 lg:row-start-2">
          <h2 className="text-base font-bold text-foreground">Tanggapan</h2>

          <div className="mt-4 space-y-3.5">
            {responses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
                Belum ada tanggapan. Balasan pertama Anda akan terlihat oleh
                pelapor.
              </div>
            ) : (
              responses.map((item) => {
                const isAdmin = item.user.role === "admin";

                return (
                  <div
                    key={item.id}
                    className={cn(
                      "flex flex-col",
                      isAdmin ? "items-end" : "items-start"
                    )}
                  >
                    <p
                      className={cn(
                        "text-xs text-muted-foreground",
                        isAdmin && "text-right"
                      )}
                    >
                      <span className="font-semibold text-foreground">
                        {isAdmin
                          ? `${item.user.name} (Pengurus RT)`
                          : item.user.name}
                      </span>{" "}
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

          {/* Form Tanggapan (ditutup saat status Selesai) */}
          <div className="mt-5 space-y-3">
            {replyApiError ? (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertTitle>Gagal mengirim tanggapan</AlertTitle>
                <AlertDescription>{replyApiError}</AlertDescription>
              </Alert>
            ) : null}

            {isDone ? (
              <div className="flex items-center gap-2 rounded-xl bg-muted/80 px-4 py-3 text-xs text-muted-foreground">
                <Lock className="size-3.5 shrink-0" />
                <span>
                  Pengaduan yang sudah selesai tidak dapat diberi tanggapan.
                </span>
              </div>
            ) : (
              <form
                onSubmit={handleReplySubmit}
                className="space-y-3"
                noValidate
              >
                <div className="space-y-1.5">
                  <Label
                    htmlFor="admin-reply-message"
                    className="text-xs font-semibold text-foreground"
                  >
                    Tulis tanggapan
                  </Label>
                  <Textarea
                    id="admin-reply-message"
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
                    placeholder="Tulis tanggapan untuk warga..."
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
                    className="h-9 w-full rounded-lg px-4 text-xs font-semibold sm:w-auto"
                  >
                    {isSubmittingReply ? "Mengirim..." : "Kirim tanggapan"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </section>
      </div>

      {/* Dialog Konfirmasi Sebelum Tandai Selesai */}
      {isConfirmDoneOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-done-title"
          aria-describedby="confirm-done-description"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!isUpdatingStatus) {
              setIsConfirmDoneOpen(false);
            }
          }}
        >
          <div
            className="w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-lg sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="confirm-done-title"
              className="text-base font-bold text-foreground"
            >
              Tandai aduan sebagai Selesai?
            </h2>
            <p
              id="confirm-done-description"
              className="mt-2 text-xs leading-relaxed text-muted-foreground sm:text-sm"
            >
              Aduan yang sudah ditandai <strong className="text-foreground">Selesai</strong> tidak dapat dikembalikan ke status sebelumnya dan kolom tanggapan akan otomatis dikunci.
            </p>

            {hasUnsentDraft ? (
              <div className="mt-3.5 flex items-start gap-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>
                  Anda masih memiliki draf tanggapan yang belum dikirim. Jika
                  aduan ditutup sekarang, draf tersebut tidak akan terkirim ke
                  warga.
                </span>
              </div>
            ) : null}

            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isUpdatingStatus}
                className="h-9 w-full rounded-lg text-xs font-medium sm:w-auto"
                onClick={() => setIsConfirmDoneOpen(false)}
              >
                Batal
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={isUpdatingStatus}
                className="h-9 w-full rounded-lg text-xs font-semibold sm:w-auto"
                onClick={() => void executeStatusUpdate()}
              >
                {isUpdatingStatus ? "Memproses..." : "Ya, Tandai Selesai"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}