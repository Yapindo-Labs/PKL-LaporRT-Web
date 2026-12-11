"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ChevronLeft, Lock } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import {
  StatusBadge,
} from "@/components/shared/status-badge";
import type { ComplaintStatus } from "@/types/api";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  MOCK_COMPLAINTS,
  type ComplaintResponseItem,
} from "@/data/mock-complaints";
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

export function ComplaintDetailView({ complaintId }: ComplaintDetailViewProps) {
  const normalizedId = decodeURIComponent(complaintId).trim().toLowerCase();
  const complaint = MOCK_COMPLAINTS.find(
    (item) => item.id.toLowerCase() === normalizedId
  );

  const [responses, setResponses] = useState<ComplaintResponseItem[]>(
    () => complaint?.responses ?? []
  );
  const [replyMessage, setReplyMessage] = useState("");
  const [replyError, setReplyError] = useState<string | null>(null);

  if (!complaint) {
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
          description="Data aduan yang Anda cari tidak tersedia atau sudah tidak dapat diakses."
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

  const handleReplySubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isLocked) return;

    const trimmed = replyMessage.trim();
    if (!trimmed) {
      setReplyError("Isi tanggapan wajib diisi");
      return;
    }

    const newReply: ComplaintResponseItem = {
      id: responses.length + 1,
      userName: complaint.reporterName,
      userRole: "resident",
      message: trimmed,
      createdAtShort: "Baru saja",
    };

    setResponses((prev) => [...prev, newReply]);
    setReplyMessage("");
    setReplyError(null);
  };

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
            <p>{complaint.category}</p>
            <p>Dikirim {complaint.submittedAtFull}</p>
          </div>

          <p className="mt-3.5 text-sm leading-relaxed whitespace-pre-line text-foreground">
            {complaint.description}
          </p>
        </section>

        {/* 2. Kartu Riwayat Status */}
        <aside className="rounded-xl border border-border bg-card p-4 sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <h2 className="text-sm font-bold text-foreground sm:text-base">
            Riwayat status
          </h2>

          <ol className="mt-4">
            {complaint.statusHistories.map((history, index) => {
              const isLast = index === complaint.statusHistories.length - 1;
              return (
                <li key={history.id} className="relative flex gap-3">
                  {/* Indikator Titik & Garis Vertikal (tetap tampil di item terakhir sesuai desain) */}
                  <div className="flex flex-col items-center">
                    <span
                      className={cn(
                        "mt-0.5 size-3 shrink-0 rounded-full",
                        STATUS_DOT_STYLES[history.toStatus]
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
                      {STATUS_TIMELINE_LABELS[history.toStatus]}
                    </p>
                    <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
                      {history.changedByName} &middot; {history.createdAtFull}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground sm:hidden">
                      {history.changedByName} &middot; {history.createdAtShort}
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
                const isResident = item.userRole === "resident";
                const senderLabel =
                  !isResident && item.userTitle
                    ? `${item.userName} (${item.userTitle})`
                    : item.userName;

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
                      {!isResident && item.userTitle ? (
                        <>
                          <span className="font-semibold text-foreground sm:hidden">
                            {item.userName}
                          </span>
                          <span className="hidden font-semibold text-foreground sm:inline">
                            {senderLabel}
                          </span>
                        </>
                      ) : (
                        <span className="font-semibold text-foreground">
                          {item.userName}
                        </span>
                      )}{" "}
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

          {/* Form Balas Tanggapan */}
          <div className="mt-5">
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
                    onChange={(e) => {
                      setReplyMessage(e.target.value);
                      if (replyError && e.target.value.trim()) {
                        setReplyError(null);
                      }
                    }}
                    placeholder="Tulis balasan untuk pengurus RT"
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
                    className="h-9 w-full px-4 text-xs font-medium sm:w-auto"
                  >
                    Kirim balasan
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