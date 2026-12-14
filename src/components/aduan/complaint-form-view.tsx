"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ApiClientError } from "@/services/api-client";
import {
  createComplaint,
  fetchCategories,
  fetchComplaintDetail,
  updateComplaint,
} from "@/services/complaint-service";
import type { Category, ComplaintDetail } from "@/types/api";

interface FormErrors {
  category?: string;
  title?: string;
  body?: string;
}

interface ComplaintFormContentProps {
  rawEditId: string | null;
}

function parsePositiveId(raw: string | null): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export function ComplaintFormView() {
  const searchParams = useSearchParams();
  const rawEditId = searchParams.get("id");

  return (
    <ComplaintFormContent
      key={rawEditId ?? "create"}
      rawEditId={rawEditId}
    />
  );
}

function ComplaintFormContent({ rawEditId }: ComplaintFormContentProps) {
  const router = useRouter();
  const isEditMode = rawEditId !== null && rawEditId.trim() !== "";
  const parsedEditId = useMemo(() => parsePositiveId(rawEditId), [rawEditId]);
  const hasInvalidEditId = isEditMode && !parsedEditId;

  const [categories, setCategories] = useState<Category[]>([]);
  const [existingComplaint, setExistingComplaint] =
    useState<ComplaintDetail | null>(null);

  const [isLoadingInitial, setIsLoadingInitial] = useState<boolean>(
    !hasInvalidEditId
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [blockedMessage, setBlockedMessage] = useState<string | null>(
    hasInvalidEditId
      ? "ID pengaduan tidak valid atau tidak dapat diubah."
      : null
  );
  const [retryCounter, setRetryCounter] = useState<number>(0);

  const [categoryId, setCategoryId] = useState<string>("");
  const [title, setTitle] = useState<string>("");
  const [body, setBody] = useState<string>("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (hasInvalidEditId) {
      return;
    }

    let cancelled = false;

    async function loadInitialData() {
      try {
        const [categoriesRes, detailRes] = await Promise.all([
          fetchCategories(true),
          isEditMode && parsedEditId
            ? fetchComplaintDetail(parsedEditId)
            : Promise.resolve(null),
        ]);

        if (cancelled) return;

        const activeCategories = categoriesRes.data;
        setCategories(activeCategories);

        if (detailRes) {
          const detail = detailRes.data;
          setExistingComplaint(detail);

          if (detail.status !== "pending") {
            const statusLabel =
              detail.status === "in_progress" ? "Diproses" : "Selesai";
            setBlockedMessage(
              `Aduan "${detail.title}" sudah berstatus ${statusLabel}, sehingga tidak dapat diubah lagi.`
            );
          } else {
            const isCategoryStillActive = activeCategories.some(
              (cat) => cat.id === detail.category_id
            );
            setCategoryId(
              isCategoryStillActive ? String(detail.category_id) : ""
            );
            setTitle(detail.title);
            setBody(detail.body);
          }
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiClientError) {
          if (err.status === 401) {
            router.replace("/login");
            return;
          }
          if (
            isEditMode &&
            (err.status === 400 || err.status === 404 || err.status === 409)
          ) {
            setBlockedMessage(err.message);
          } else {
            setLoadError(err.message);
          }
        } else {
          setLoadError("Terjadi kesalahan saat memuat data formulir.");
        }
      } finally {
        if (!cancelled) {
          setIsLoadingInitial(false);
        }
      }
    }

    void loadInitialData();
    return () => {
      cancelled = true;
    };
  }, [hasInvalidEditId, isEditMode, parsedEditId, retryCounter, router]);

  const categorySelectItems = useMemo<Record<string, string>>(
    () => ({
      "":
        categories.length > 0
          ? "Pilih kategori"
          : "Tidak ada kategori aktif",
      ...Object.fromEntries(
        categories.map((cat) => [String(cat.id), cat.name])
      ),
    }),
    [categories]
  );

  const validateForm = (): FormErrors => {
    const nextErrors: FormErrors = {};

    const numericCategoryId = Number(categoryId);
    if (
      !categoryId ||
      !Number.isInteger(numericCategoryId) ||
      numericCategoryId <= 0
    ) {
      nextErrors.category = "Kategori wajib dipilih";
    }

    if (!title.trim()) {
      nextErrors.title = "Judul aduan wajib diisi";
    }

    if (!body.trim()) {
      nextErrors.body = "Isi aduan wajib diisi";
    }

    return nextErrors;
  };

  const handleCategoryChange = (value: string | null) => {
    const nextValue = value ?? "";
    setCategoryId(nextValue);
    if (errors.category && nextValue.trim()) {
      setErrors((prev) => ({ ...prev, category: undefined }));
    }
    if (apiError) setApiError(null);
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (errors.title && value.trim()) {
      setErrors((prev) => ({ ...prev, title: undefined }));
    }
    if (apiError) setApiError(null);
  };

  const handleBodyChange = (value: string) => {
    setBody(value);
    if (errors.body && value.trim()) {
      setErrors((prev) => ({ ...prev, body: undefined }));
    }
    if (apiError) setApiError(null);
  };

  const handleRetry = () => {
    setIsLoadingInitial(true);
    setLoadError(null);
    setBlockedMessage(null);
    setApiError(null);
    setRetryCounter((prev) => prev + 1);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || blockedMessage) return;

    const validationErrors = validateForm();
    setErrors(validationErrors);
    setApiError(null);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const payload = {
      category_id: Number(categoryId),
      title: title.trim(),
      body: body.trim(),
    };

    setIsSubmitting(true);
    try {
      if (isEditMode && parsedEditId) {
        await updateComplaint(parsedEditId, payload);
        toast.success("Perubahan aduan berhasil disimpan");
      } else {
        await createComplaint(payload);
        toast.success("Aduan baru berhasil dikirim");
      }

      router.push("/aduan");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.status === 401) {
          router.replace("/login");
          return;
        }
        setApiError(err.message);
        toast.error(err.message);
      } else {
        const fallback = "Terjadi kesalahan saat menyimpan aduan.";
        setApiError(fallback);
        toast.error(fallback);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isEditable =
    !isEditMode ||
    (!blockedMessage && existingComplaint?.status === "pending");

  return (
    <div>
      {/* Tautan Kembali */}
      <Link
        href="/aduan"
        className="mb-4 inline-flex items-center gap-1 text-xs font-medium text-foreground transition-colors hover:text-foreground/75"
      >
        <ChevronLeft className="size-3.5" />
        Kembali ke Aduan Saya
      </Link>

      {/* Header Halaman */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {isEditMode ? "Ubah aduan" : "Buat aduan"}
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          {isEditMode
            ? "Perbarui detail aduan Anda sebelum pengurus mulai memprosesnya."
            : "Tulis masalahnya sejelas mungkin supaya pengurus bisa langsung menindaklanjuti."}
        </p>
      </div>

      {/* Konten Utama: Form di Kiri + Info Mode Ubah di Kanan */}
      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,540px)_270px]">
        {isLoadingInitial ? (
          <LoadingState count={3} />
        ) : loadError ? (
          <ErrorState
            title="Gagal memuat formulir aduan"
            message={loadError}
            onRetry={handleRetry}
          />
        ) : !isEditable ? (
          <div className="space-y-4 rounded-xl border border-border bg-card p-6">
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertTitle>Aduan tidak dapat diubah</AlertTitle>
              <AlertDescription>
                {blockedMessage ??
                  "Data aduan tidak ditemukan atau sudah tidak dapat diubah."}
              </AlertDescription>
            </Alert>

            <div className="flex justify-end">
              <Button
                nativeButton={false}
                render={<Link href="/aduan" />}
                variant="outline"
                className="h-9 rounded-lg px-4 text-xs font-medium"
              >
                Kembali ke Aduan Saya
              </Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5 rounded-xl border border-border bg-card p-5 sm:p-6"
          >
            {apiError ? (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertTitle>
                  {isEditMode
                    ? "Gagal menyimpan perubahan"
                    : "Gagal mengirim aduan"}
                </AlertTitle>
                <AlertDescription>{apiError}</AlertDescription>
              </Alert>
            ) : null}

            {/* Field 1: Kategori */}
            <div className="space-y-1.5">
              <Label
                htmlFor="category"
                className="text-xs font-semibold text-foreground"
              >
                Kategori
              </Label>
              <Select
                value={categoryId}
                items={categorySelectItems}
                onValueChange={handleCategoryChange}
                disabled={isSubmitting || categories.length === 0}
              >
                <SelectTrigger
                  id="category"
                  className={cn(
                    "h-9 w-full rounded-lg bg-background px-3 text-[13px] [&>svg]:text-foreground [&>svg]:opacity-80",
                    errors.category &&
                      "border-destructive focus-visible:border-destructive focus-visible:ring-0"
                  )}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="start">
                  {categories.map((cat) => (
                    <SelectItem
                      key={cat.id}
                      value={String(cat.id)}
                      className="text-[13px]"
                    >
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[11px] text-muted-foreground">
                Hanya kategori yang aktif yang muncul di sini.
              </p>
              {errors.category ? (
                <p
                  role="alert"
                  className="text-[11px] font-medium text-destructive"
                >
                  {errors.category}
                </p>
              ) : null}
            </div>

            {/* Field 2: Judul */}
            <div className="space-y-1.5">
              <Label
                htmlFor="title"
                className="text-xs font-semibold text-foreground"
              >
                Judul
              </Label>
              <Input
                id="title"
                type="text"
                value={title}
                disabled={isSubmitting}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Contoh: Lampu jalan depan rumah B-07 mati sejak Senin"
                className={cn(
                  "h-9 rounded-lg bg-background px-3 text-[13px] placeholder:text-muted-foreground/70",
                  errors.title &&
                    "border-destructive focus-visible:border-destructive focus-visible:ring-0"
                )}
              />
              {errors.title ? (
                <p
                  role="alert"
                  className="text-[11px] font-medium text-destructive"
                >
                  {errors.title}
                </p>
              ) : null}
            </div>

            {/* Field 3: Isi Aduan */}
            <div className="space-y-1.5">
              <Label
                htmlFor="description"
                className="text-xs font-semibold text-foreground"
              >
                Isi aduan
              </Label>
              <Textarea
                id="description"
                rows={6}
                value={body}
                disabled={isSubmitting}
                onChange={(e) => handleBodyChange(e.target.value)}
                className={cn(
                  "min-h-36 resize-y rounded-lg bg-background p-3 text-[13px]",
                  errors.body &&
                    "border-destructive focus-visible:border-destructive focus-visible:ring-0"
                )}
              />
              {errors.body ? (
                <p
                  role="alert"
                  className="text-[11px] font-medium text-destructive"
                >
                  {errors.body}
                </p>
              ) : null}
            </div>

            {/* Tombol Aksi */}
            <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
              <Button
                nativeButton={false}
                render={<Link href="/aduan" />}
                variant="outline"
                disabled={isSubmitting}
                className="h-9 w-full rounded-lg px-4 text-xs font-medium sm:w-auto"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || categories.length === 0}
                className="h-9 w-full rounded-lg px-4 text-xs font-medium sm:w-auto"
              >
                {isSubmitting
                  ? isEditMode
                    ? "Menyimpan..."
                    : "Mengirim..."
                  : isEditMode
                    ? "Simpan perubahan"
                    : "Kirim aduan"}
              </Button>
            </div>
          </form>
        )}

        {/* Kartu Penjelasan Mode Ubah Aduan */}
        <aside className="rounded-xl border border-border/80 bg-muted/40 p-5">
          <h2 className="text-[13px] font-semibold text-foreground">
            Mode ubah aduan
          </h2>
          <p className="mt-2.5 text-xs leading-[1.65] text-muted-foreground">
            Halaman yang sama dipakai untuk mengubah aduan: judul jadi
            &ldquo;Ubah aduan&rdquo;, form terisi data lama, tombol jadi
            &ldquo;Simpan perubahan&rdquo;.
          </p>
          <p className="mt-3 text-xs leading-[1.65] text-muted-foreground">
            Tombol ubah cuma muncul selama status{" "}
            <strong className="font-semibold text-foreground">Menunggu</strong>.
            Kalau status sudah Diproses atau Selesai, halaman ini tidak bisa
            dibuka.
          </p>
        </aside>
      </div>
    </div>
  );
} 