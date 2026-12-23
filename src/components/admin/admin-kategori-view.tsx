"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthError } from "@/hooks/use-auth-error";
import { ApiClientError } from "@/services/api-client";
import {
  createCategory,
  fetchCategories,
  updateCategory,
} from "@/services/complaint-service";
import type { Category } from "@/types/api";

export function AdminKategoriView() {
  const { handleUnauthorized } = useAuthError();

  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState(0);

  // State form tambah kategori
  const [newName, setNewName] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // State ubah nama kategori (inline edit)
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // State aktif/nonaktif kategori
  const [togglingId, setTogglingId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const res = await fetchCategories(false);
        if (cancelled) return;
        setCategories(res.data);
      } catch (err) {
        if (cancelled) return;
        if (handleUnauthorized(err)) return;
        if (err instanceof ApiClientError) {
          setLoadError(err.message);
        } else {
          setLoadError("Terjadi kesalahan saat memuat daftar kategori.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadCategories();
    return () => {
      cancelled = true;
    };
  }, [retryCounter, handleUnauthorized]);

  const isDuplicateName = (candidate: string, excludeId?: number) => {
    const normalized = candidate.trim().toLowerCase();
    return categories.some(
      (item) =>
        item.id !== excludeId && item.name.trim().toLowerCase() === normalized
    );
  };

  const handleAddCategory = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isAdding) return;

    const trimmed = newName.trim();

    if (!trimmed) {
      setAddError("Nama kategori wajib diisi");
      return;
    }

    if (isDuplicateName(trimmed)) {
      setAddError("Nama kategori sudah digunakan");
      return;
    }

    setIsAdding(true);
    setAddError(null);

    try {
      const res = await createCategory({ name: trimmed });
      setCategories((prev) => [...prev, res.data]);
      setNewName("");
      toast.success(`Kategori "${res.data.name}" berhasil ditambahkan`);
    } catch (err) {
      if (handleUnauthorized(err)) return;
      if (err instanceof ApiClientError) {
        setAddError(err.message);
        toast.error(err.message);
      } else {
        const fallback = "Gagal menambahkan kategori";
        setAddError(fallback);
        toast.error(fallback);
      }
    } finally {
      setIsAdding(false);
    }
  };

  const handleStartEdit = (category: Category) => {
    setEditingId(category.id);
    setEditName(category.name);
    setEditError(null);
  };

  const handleCancelEdit = () => {
    if (isSavingEdit) return;
    setEditingId(null);
    setEditName("");
    setEditError(null);
  };

  const handleSaveEdit = async (category: Category) => {
    if (isSavingEdit) return;

    const trimmed = editName.trim();

    if (!trimmed) {
      setEditError("Nama kategori wajib diisi");
      return;
    }

    if (isDuplicateName(trimmed, category.id)) {
      setEditError("Nama kategori sudah digunakan");
      return;
    }

    if (trimmed === category.name) {
      setEditingId(null);
      setEditName("");
      setEditError(null);
      return;
    }

    setIsSavingEdit(true);
    setEditError(null);

    try {
      const res = await updateCategory(category.id, { name: trimmed });
      setCategories((prev) =>
        prev.map((item) => (item.id === category.id ? res.data : item))
      );
      setEditingId(null);
      setEditName("");
      toast.success(`Nama kategori diperbarui menjadi "${res.data.name}"`);
    } catch (err) {
      if (handleUnauthorized(err)) return;
      if (err instanceof ApiClientError) {
        setEditError(err.message);
        toast.error(err.message);
      } else {
        const fallback = "Gagal memperbarui nama kategori";
        setEditError(fallback);
        toast.error(fallback);
      }
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleToggleStatus = async (category: Category) => {
    if (togglingId !== null) return;

    const nextStatus = !category.is_active;
    setTogglingId(category.id);

    try {
      const res = await updateCategory(category.id, { is_active: nextStatus });
      setCategories((prev) =>
        prev.map((item) => (item.id === category.id ? res.data : item))
      );
      toast.success(
        res.data.is_active
          ? `Kategori "${res.data.name}" diaktifkan`
          : `Kategori "${res.data.name}" dinonaktifkan`
      );
    } catch (err) {
      if (handleUnauthorized(err)) return;
      if (err instanceof ApiClientError) {
        toast.error(err.message);
      } else {
        toast.error("Gagal mengubah status kategori");
      }
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Halaman */}
      <div>
        <h1 className="text-2xl leading-tight font-bold tracking-tight text-foreground">
          Kategori
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Kategori nonaktif tidak muncul di form warga, tapi aduan lama tetap
          memakai kategorinya. Kategori tidak bisa dihapus.
        </p>
      </div>

      {isLoading ? (
        <LoadingState count={4} />
      ) : loadError ? (
        <ErrorState
          title="Gagal memuat daftar kategori"
          message={loadError}
          onRetry={() => setRetryCounter((prev) => prev + 1)}
        />
      ) : (
        /* Grid Utama: Daftar Kategori (Kiri) + Tambah Kategori (Kanan) */
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.9fr)_minmax(300px,1fr)] lg:gap-6">
          {/* Kartu Daftar Kategori */}
          <Card className="gap-0 overflow-hidden rounded-xl border-border bg-card p-0 shadow-none">
            <div className="border-b border-border px-4 py-3.5 sm:px-6">
              <p className="text-xs text-muted-foreground">
                {categories.length} kategori
              </p>
            </div>

            {categories.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-muted-foreground sm:px-6">
                Belum ada kategori pengaduan.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {categories.map((category) => {
                  const isEditing = editingId === category.id;
                  const isToggling = togglingId === category.id;

                  return (
                    <div
                      key={category.id}
                      className="px-4 py-4 sm:px-6 sm:py-4.5"
                    >
                      {isEditing ? (
                        <div className="space-y-3">
                          <div className="space-y-1.5">
                            <Label
                              htmlFor={`edit-category-${category.id}`}
                              className="text-xs font-medium text-muted-foreground"
                            >
                              Ubah nama kategori
                            </Label>
                            <Input
                              id={`edit-category-${category.id}`}
                              value={editName}
                              disabled={isSavingEdit}
                              onChange={(e) => {
                                setEditName(e.target.value);
                                if (editError) setEditError(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  void handleSaveEdit(category);
                                } else if (e.key === "Escape") {
                                  handleCancelEdit();
                                }
                              }}
                              aria-invalid={Boolean(editError)}
                              className="h-10 rounded-lg bg-background px-3 text-sm"
                              autoFocus
                            />
                            {editError ? (
                              <p className="text-xs text-destructive">
                                {editError}
                              </p>
                            ) : null}
                          </div>

                          <div className="grid grid-cols-2 gap-2 sm:flex sm:justify-end">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isSavingEdit}
                              onClick={handleCancelEdit}
                              className="h-9 w-full rounded-lg text-xs font-medium sm:w-24"
                            >
                              Batal
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              disabled={isSavingEdit}
                              onClick={() => void handleSaveEdit(category)}
                              className="h-9 w-full rounded-lg text-xs font-medium sm:w-24"
                            >
                              {isSavingEdit ? "Menyimpan..." : "Simpan"}
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                          {/* Baris Atas Mobile / Kiri Desktop */}
                          <div className="flex min-w-0 items-center justify-between gap-2">
                            <span className="text-sm font-semibold wrap-break-word text-foreground">
                              {category.name}
                            </span>
                            <Badge
                              variant={category.is_active ? "done" : "outline"}
                              className={
                                category.is_active
                                  ? "sm:hidden"
                                  : "border-border bg-muted/70 text-muted-foreground sm:hidden"
                              }
                            >
                              {category.is_active ? "Aktif" : "Nonaktif"}
                            </Badge>
                          </div>

                          {/* Grup Badge & Tombol Aksi */}
                          <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:items-center sm:gap-2.5">
                            <Badge
                              variant={category.is_active ? "done" : "outline"}
                              className={
                                category.is_active
                                  ? "mr-0.5 hidden sm:inline-flex"
                                  : "mr-0.5 hidden border-border bg-muted/70 text-muted-foreground sm:inline-flex"
                              }
                            >
                              {category.is_active ? "Aktif" : "Nonaktif"}
                            </Badge>

                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={isToggling}
                              onClick={() => handleStartEdit(category)}
                              className="h-9 w-full rounded-lg text-xs font-medium sm:w-24"
                            >
                              Ubah nama
                            </Button>

                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={togglingId !== null}
                              onClick={() => void handleToggleStatus(category)}
                              className="h-9 w-full rounded-lg text-xs font-medium sm:w-28"
                            >
                              {isToggling
                                ? "Memproses..."
                                : category.is_active
                                  ? "Nonaktifkan"
                                  : "Aktifkan"}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Kartu Form Tambah Kategori */}
          <Card className="gap-0 rounded-xl border-border bg-card p-4 shadow-none sm:p-6">
            <h2 className="text-base font-bold text-foreground">
              Tambah kategori
            </h2>

            <form onSubmit={handleAddCategory} className="mt-4 space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="new-category-name"
                  className="text-xs font-semibold text-foreground"
                >
                  Nama kategori
                </Label>
                <Input
                  id="new-category-name"
                  value={newName}
                  disabled={isAdding}
                  onChange={(e) => {
                    setNewName(e.target.value);
                    if (addError) setAddError(null);
                  }}
                  placeholder="Contoh: Drainase"
                  aria-invalid={Boolean(addError)}
                  className="h-10 rounded-lg bg-background px-3 text-sm"
                />
                {addError ? (
                  <p className="text-xs text-destructive">{addError}</p>
                ) : null}
              </div>

              <Button
                type="submit"
                disabled={isAdding}
                className="h-10 w-full rounded-lg text-xs font-semibold"
              >
                {isAdding ? "Menambahkan..." : "Tambah"}
              </Button>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}