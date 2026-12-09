"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { INITIAL_CATEGORIES, type CategoryItem } from "@/data/mock-categories";

export function AdminKategoriView() {
  const [categories, setCategories] =
    useState<CategoryItem[]>(INITIAL_CATEGORIES);

  // State form tambah kategori
  const [newName, setNewName] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  // State ubah nama kategori (inline edit)
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editError, setEditError] = useState<string | null>(null);

  const isDuplicateName = (candidate: string, excludeId?: string) => {
    const normalized = candidate.trim().toLowerCase();
    return categories.some(
      (item) =>
        item.id !== excludeId && item.name.trim().toLowerCase() === normalized
    );
  };

  const handleAddCategory = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = newName.trim();

    if (!trimmed) {
      setAddError("Nama kategori wajib diisi");
      return;
    }

    if (isDuplicateName(trimmed)) {
      setAddError("Nama kategori sudah digunakan");
      return;
    }

    const created: CategoryItem = {
      id: `cat-${Date.now()}`,
      name: trimmed,
      isActive: true,
    };

    setCategories((prev) => [...prev, created]);
    setNewName("");
    setAddError(null);
    toast.success(`Kategori "${trimmed}" berhasil ditambahkan`);
  };

  const handleStartEdit = (category: CategoryItem) => {
    setEditingId(category.id);
    setEditName(category.name);
    setEditError(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditError(null);
  };

  const handleSaveEdit = (id: string) => {
    const trimmed = editName.trim();

    if (!trimmed) {
      setEditError("Nama kategori wajib diisi");
      return;
    }

    if (isDuplicateName(trimmed, id)) {
      setEditError("Nama kategori sudah digunakan");
      return;
    }

    setCategories((prev) =>
      prev.map((item) => (item.id === id ? { ...item, name: trimmed } : item))
    );
    setEditingId(null);
    setEditName("");
    setEditError(null);
    toast.success(`Nama kategori diperbarui menjadi "${trimmed}"`);
  };

  const handleToggleStatus = (category: CategoryItem) => {
    const nextStatus = !category.isActive;
    setCategories((prev) =>
      prev.map((item) =>
        item.id === category.id ? { ...item, isActive: nextStatus } : item
      )
    );
    toast.success(
      nextStatus
        ? `Kategori "${category.name}" diaktifkan`
        : `Kategori "${category.name}" dinonaktifkan`
    );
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

      {/* Grid Utama: Daftar Kategori (Kiri) + Tambah Kategori (Kanan) */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.9fr)_minmax(300px,1fr)] lg:gap-6">
        {/* Kartu Daftar Kategori */}
        <Card className="gap-0 overflow-hidden rounded-xl border-border bg-card p-0 shadow-none">
          <div className="border-b border-border px-4 py-3.5 sm:px-6">
            <p className="text-xs text-muted-foreground">
              {categories.length} kategori
            </p>
          </div>

          <div className="divide-y divide-border">
            {categories.map((category) => {
              const isEditing = editingId === category.id;

              return (
                <div key={category.id} className="px-4 py-4 sm:px-6 sm:py-4.5">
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
                          onChange={(e) => {
                            setEditName(e.target.value);
                            if (editError) setEditError(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleSaveEdit(category.id);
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
                          onClick={handleCancelEdit}
                          className="h-9 w-full rounded-lg text-xs font-medium sm:w-24"
                        >
                          Batal
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleSaveEdit(category.id)}
                          className="h-9 w-full rounded-lg text-xs font-medium sm:w-24"
                        >
                          Simpan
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
                          variant={category.isActive ? "done" : "outline"}
                          className={
                            category.isActive
                              ? "sm:hidden"
                              : "border-border bg-muted/70 text-muted-foreground sm:hidden"
                          }
                        >
                          {category.isActive ? "Aktif" : "Nonaktif"}
                        </Badge>
                      </div>

                      {/* Grup Badge & Tombol Aksi */}
                      <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0 sm:items-center sm:gap-2.5">
                        <Badge
                          variant={category.isActive ? "done" : "outline"}
                          className={
                            category.isActive
                              ? "mr-0.5 hidden sm:inline-flex"
                              : "mr-0.5 hidden border-border bg-muted/70 text-muted-foreground sm:inline-flex"
                          }
                        >
                          {category.isActive ? "Aktif" : "Nonaktif"}
                        </Badge>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleStartEdit(category)}
                          className="h-9 w-full rounded-lg text-xs font-medium sm:w-24"
                        >
                          Ubah nama
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleStatus(category)}
                          className="h-9 w-full rounded-lg text-xs font-medium sm:w-28"
                        >
                          {category.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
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
              className="h-10 w-full rounded-lg text-xs font-semibold"
            >
              Tambah
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
