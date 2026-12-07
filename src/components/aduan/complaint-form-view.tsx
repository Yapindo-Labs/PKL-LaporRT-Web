"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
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
import {
  COMPLAINT_CATEGORIES,
  MOCK_COMPLAINTS,
} from "@/data/mock-complaints";
import { cn } from "@/lib/utils";

interface FormErrors {
  category?: string;
  title?: string;
  description?: string;
}

const CATEGORY_SELECT_ITEMS: Record<string, string> = {
  "": "Pilih kategori",
  ...Object.fromEntries(COMPLAINT_CATEGORIES.map((cat) => [cat, cat])),
};

export function ComplaintFormView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");

  const existingComplaint = editId
    ? MOCK_COMPLAINTS.find((item) => item.id === editId)
    : undefined;

  const isEditMode = Boolean(editId);
  const isEditable =
    !isEditMode || existingComplaint?.status === "pending";

  const [category, setCategory] = useState<string>(
    existingComplaint?.status === "pending" ? existingComplaint.category : ""
  );
  const [title, setTitle] = useState<string>(
    existingComplaint?.status === "pending" ? existingComplaint.title : ""
  );
  const [description, setDescription] = useState<string>(
    existingComplaint?.status === "pending" ? existingComplaint.description : ""
  );
  const [errors, setErrors] = useState<FormErrors>({});

  const validateForm = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!category.trim()) {
      nextErrors.category = "Kategori wajib dipilih";
    }

    if (!title.trim()) {
      nextErrors.title = "Judul aduan wajib diisi";
    } else if (title.trim().length < 5) {
      nextErrors.title = "Judul aduan minimal 5 karakter";
    }

    if (!description.trim()) {
      nextErrors.description = "Isi aduan wajib diisi";
    } else if (description.trim().length < 10) {
      nextErrors.description = "Isi aduan minimal 10 karakter";
    }

    return nextErrors;
  };

  const handleCategoryChange = (value: string | null) => {
    const nextValue = value ?? "";
    setCategory(nextValue);
    if (errors.category && nextValue.trim()) {
      setErrors((prev) => ({ ...prev, category: undefined }));
    }
  };

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (errors.title && value.trim().length >= 5) {
      setErrors((prev) => ({ ...prev, title: undefined }));
    }
  };

  const handleDescriptionChange = (value: string) => {
    setDescription(value);
    if (errors.description && value.trim().length >= 10) {
      setErrors((prev) => ({ ...prev, description: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    if (isEditMode) {
      toast.success("Perubahan aduan berhasil disimpan");
    } else {
      toast.success("Aduan baru berhasil dikirim");
    }

    router.push("/aduan");
  };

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
        {!isEditable ? (
          <div className="space-y-4 rounded-xl border border-border bg-card p-6">
            <Alert variant="destructive">
              <AlertCircle className="size-4" />
              <AlertTitle>Aduan tidak dapat diubah</AlertTitle>
              <AlertDescription>
                {existingComplaint
                  ? `Aduan "${existingComplaint.title}" sudah berstatus ${
                      existingComplaint.status === "in_progress"
                        ? "Diproses"
                        : "Selesai"
                    }, sehingga tidak dapat diubah lagi.`
                  : "Data aduan tidak ditemukan atau sudah tidak dapat diubah."}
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
            {/* Field 1: Kategori */}
            <div className="space-y-1.5">
              <Label
                htmlFor="category"
                className="text-xs font-semibold text-foreground"
              >
                Kategori
              </Label>
              <Select
                value={category}
                items={CATEGORY_SELECT_ITEMS}
                onValueChange={handleCategoryChange}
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
                  {COMPLAINT_CATEGORIES.map((item) => (
                    <SelectItem
                      key={item}
                      value={item}
                      className="text-[13px]"
                    >
                      {item}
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
                value={description}
                onChange={(e) => handleDescriptionChange(e.target.value)}
                className={cn(
                  "min-h-36 resize-y rounded-lg bg-background p-3 text-[13px]",
                  errors.description &&
                    "border-destructive focus-visible:border-destructive focus-visible:ring-0"
                )}
              />
              {errors.description ? (
                <p
                  role="alert"
                  className="text-[11px] font-medium text-destructive"
                >
                  {errors.description}
                </p>
              ) : null}
            </div>

            {/* Tombol Aksi */}
            <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
              <Button
                nativeButton={false}
                render={<Link href="/aduan" />}
                variant="outline"
                className="h-9 w-full rounded-lg px-4 text-xs font-medium sm:w-auto"
              >
                Batal
              </Button>
              <Button
                type="submit"
                className="h-9 w-full rounded-lg px-4 text-xs font-medium sm:w-auto"
              >
                {isEditMode ? "Simpan perubahan" : "Kirim aduan"}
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