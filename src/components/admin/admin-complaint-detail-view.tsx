"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ChevronLeft, Lock } from "lucide-react";
import { toast } from "sonner";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  MOCK_COMPLAINTS,
  type ComplaintResponseItem,
  type ComplaintStatusHistory,
} from "@/data/mock-complaints";
import { cn } from "@/lib/utils";
import type { ComplaintStatus } from "@/types/api";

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

export function AdminComplaintDetailView({
  complaintId,
}: AdminComplaintDetailViewProps) {
  const normalizedId = decodeURIComponent(complaintId).trim().toLowerCase();
  const complaint = MOCK_COMPLAINTS.find(
    (item) => item.id.toLowerCase() === normalizedId
  );

  const [status, setStatus] = useState<ComplaintStatus>(
    () => complaint?.status ?? "pending"
  );
  const [statusHistories, setStatusHistories] = useState<
    ComplaintStatusHistory[]
  >(() => complaint?.statusHistories ?? []);
  const [responses, setResponses] = useState<ComplaintResponseItem[]>(
    () => complaint?.responses ?? []
  );
  const [replyMessage, setReplyMessage] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);

  if (!complaint) {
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
          description="Data aduan yang Anda cari tidak tersedia."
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

  const isDone = status === "done";
  const nextAction = status !== "done" ? NEXT_STATUS_CONFIG[status] : null;

  const handleAdvanceStatus = () => {
    if (!nextAction) return;

    const newHistory: ComplaintStatusHistory = {
      id: statusHistories.length + 1,
      fromStatus: status,
      toStatus: nextAction.nextStatus,
      changedByName: "Pak Darmanto",
      changedByRole: "admin",
      createdAtFull: "Baru saja",
      createdAtShort: "Baru saja",
    };

    setStatus(nextAction.nextStatus);
    setStatusHistories((prev) => [...prev, newHistory]);
    toast.success(nextAction.toastTitle);
  };

  const handleReplySubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isDone) return;

    const trimmed = replyMessage.trim();
    if (!trimmed) {
      setReplyError("Isi tanggapan wajib diisi");
      return;
    }

    const newReply: ComplaintResponseItem = {
      id: responses.length + 1,
      userName: "Pak Darmanto",
      userRole: "admin",
      userTitle: "Ketua RT",
      message: trimmed,
      createdAtShort: "Baru saja",
    };

    setResponses((prev) => [...prev, newReply]);
    setReplyMessage("");
    setReplyError(null);
    toast.success("Tanggapan terkirim");
  };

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
            <StatusBadge status={status} />
          </div>

          <h1 className="mt-3.5 text-lg leading-snug font-bold tracking-tight text-foreground sm:text-xl">
            {complaint.title}
          </h1>

          {/* Metadata Desktop */}
          <div className="mt-2 hidden flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:flex">
            <span>
              <span className="text-muted-foreground">Kategori: </span>
              <span className="font-semibold text-foreground">
                {complaint.category}
              </span>
            </span>
            <span>
              <span className="text-muted-foreground">Pelapor: </span>
              <span className="font-semibold text-foreground">
                {complaint.reporterName}, {complaint.reporterHouseNumber}
              </span>
            </span>
            <span className="text-muted-foreground">
              Dikirim {complaint.submittedAtFull}
            </span>
          </div>

          {/* Metadata Mobile */}
          <div className="mt-2 space-y-0.5 text-xs text-muted-foreground sm:hidden">
            <p>
              {complaint.category} &middot; {complaint.reporterName} (
              {complaint.reporterHouseNumber})
            </p>
            <p>Dikirim {complaint.submittedAtFull}</p>
          </div>

          <p className="mt-3.5 text-sm leading-relaxed whitespace-pre-line text-foreground">
            {complaint.description}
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
                  className={cn("font-semibold", STATUS_HIGHLIGHT_TEXT[status])}
                >
                  {STATUS_TIMELINE_LABELS[status]}
                </span>
                . Langkah berikutnya:
              </p>
              <Button
                type="button"
                className="mt-3.5 h-9 w-full rounded-lg text-xs font-semibold"
                onClick={handleAdvanceStatus}
              >
                {nextAction.buttonLabel}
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
                          STATUS_DOT_STYLES[history.toStatus]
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
                        {STATUS_TIMELINE_LABELS[history.toStatus]}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {history.changedByName} &middot; {history.createdAtFull}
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
                const isAdmin = item.userRole === "admin";
                const senderLabel =
                  isAdmin && item.userTitle
                    ? `${item.userName} (${item.userTitle})`
                    : item.userName;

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
                        {senderLabel}
                      </span>{" "}
                      &middot; {item.createdAtShort}
                    </p>

                    <div className="mt-1.5 w-fit max-w-[88%] rounded-xl bg-muted/80 px-4 py-3 text-sm leading-relaxed text-foreground">
                      {item.message}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Form Tanggapan (ditutup saat status Selesai) */}
          <div className="mt-5">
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
                    onChange={(e) => {
                      setReplyMessage(e.target.value);
                      if (replyError && e.target.value.trim()) {
                        setReplyError(null);
                      }
                    }}
                    placeholder="Tulis tanggapan untuk warga..."
                    aria-invalid={Boolean(replyError)}
                    className="min-h-20 resize-y rounded-lg bg-background px-3.5 py-2.5 text-sm"
                  />
                  {replyError ? (
                    <p className="text-xs text-destructive">{replyError}</p>
                  ) : null}
                </div>

                <div className="flex sm:justify-end">
                  <Button
                    type="submit"
                    className="h-9 w-full rounded-lg px-4 text-xs font-semibold sm:w-auto"
                  >
                    Kirim tanggapan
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