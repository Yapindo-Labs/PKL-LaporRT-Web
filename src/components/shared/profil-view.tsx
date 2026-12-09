"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UserProfileData } from "@/data/mock-profile";

interface ProfilViewProps {
  profile: UserProfileData;
}

interface PasswordFormErrors {
  oldPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

export function ProfilView({ profile }: ProfilViewProps) {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<PasswordFormErrors>({});
  const [isSuccess, setIsSuccess] = useState(false);

  const accountItems = [
    { label: "Nama", value: profile.name },
    { label: profile.houseOrUnitLabel, value: profile.houseOrUnitValue },
    { label: "Username", value: profile.username },
    { label: "Peran", value: profile.roleLabel },
    { label: "Terdaftar sejak", value: profile.registeredSince },
  ];

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSuccess(false);

    const nextErrors: PasswordFormErrors = {};

    if (!oldPassword.trim()) {
      nextErrors.oldPassword = "Password lama wajib diisi";
    } else if (oldPassword.trim().toLowerCase() === "salah") {
      nextErrors.oldPassword = "Password lama salah";
    }

    if (!newPassword.trim()) {
      nextErrors.newPassword = "Password baru wajib diisi";
    } else if (newPassword.length < 8) {
      nextErrors.newPassword = "Password baru minimal 8 karakter";
    }

    if (!confirmPassword.trim()) {
      nextErrors.confirmPassword = "Ulangi password baru wajib diisi";
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = "Konfirmasi password baru tidak cocok";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setIsSuccess(true);
  };

  return (
    <div className="space-y-5">
      {/* Header Halaman */}
      <div>
        <h1 className="text-2xl leading-tight font-bold tracking-tight text-foreground">
          Profil
        </h1>
      </div>

      {/* Grid 2 Kolom: Data Akun (Kiri) + Ganti Password (Kanan) */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-6">
        {/* Kartu Data Akun */}
        <Card className="gap-0 rounded-xl border-border bg-card p-4 shadow-none sm:p-6">
          <h2 className="text-base font-bold text-foreground">Data akun</h2>

          <dl className="mt-5 space-y-4">
            {accountItems.map((item) => (
              <div key={item.label}>
                <dt className="text-xs text-muted-foreground">{item.label}</dt>
                <dd className="mt-1 text-sm font-semibold wrap-break-word text-foreground">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </Card>

        {/* Kartu Ganti Password */}
        <Card className="gap-0 rounded-xl border-border bg-card p-4 shadow-none sm:p-6">
          <h2 className="text-base font-bold text-foreground">
            Ganti password
          </h2>

          {isSuccess ? (
            <div
              role="status"
              className="mt-4 rounded-lg border border-emerald-200/80 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800"
            >
              Password berhasil diperbarui
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor="old-password"
                className="text-xs font-semibold text-foreground"
              >
                Password lama
              </Label>
              <Input
                id="old-password"
                type="password"
                value={oldPassword}
                onChange={(e) => {
                  setOldPassword(e.target.value);
                  if (errors.oldPassword) {
                    setErrors((prev) => ({ ...prev, oldPassword: undefined }));
                  }
                  if (isSuccess) setIsSuccess(false);
                }}
                placeholder="Masukkan password lama"
                aria-invalid={Boolean(errors.oldPassword)}
                className="h-10 rounded-lg bg-background px-3 text-sm"
              />
              {errors.oldPassword ? (
                <p className="text-xs text-destructive">{errors.oldPassword}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="new-password"
                className="text-xs font-semibold text-foreground"
              >
                Password baru
              </Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (errors.newPassword) {
                    setErrors((prev) => ({ ...prev, newPassword: undefined }));
                  }
                  if (isSuccess) setIsSuccess(false);
                }}
                placeholder="Minimal 8 karakter"
                aria-invalid={Boolean(errors.newPassword)}
                className="h-10 rounded-lg bg-background px-3 text-sm"
              />
              {errors.newPassword ? (
                <p className="text-xs text-destructive">{errors.newPassword}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="confirm-password"
                className="text-xs font-semibold text-foreground"
              >
                Ulangi password baru
              </Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword) {
                    setErrors((prev) => ({
                      ...prev,
                      confirmPassword: undefined,
                    }));
                  }
                  if (isSuccess) setIsSuccess(false);
                }}
                placeholder="Ketik ulang password baru"
                aria-invalid={Boolean(errors.confirmPassword)}
                className="h-10 rounded-lg bg-background px-3 text-sm"
              />
              {errors.confirmPassword ? (
                <p className="text-xs text-destructive">
                  {errors.confirmPassword}
                </p>
              ) : null}
            </div>

            <div className="flex pt-1.5 sm:justify-end">
              <Button
                type="submit"
                className="h-10 w-full rounded-lg px-5 text-xs font-semibold sm:w-auto"
              >
                Simpan password
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
