"use client";

import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { UserProfileData } from "@/data/mock-profile";
import { useAuthError } from "@/hooks/use-auth-error";
import { ApiClientError } from "@/services/api-client";
import { fetchCurrentUser, updatePassword } from "@/services/complaint-service";
import type { User } from "@/types/api";

interface ProfilViewProps {
  profile?: UserProfileData;
}

interface PasswordFormErrors {
  oldPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

function formatRegisteredDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

function mapUserToProfileData(user: User): UserProfileData {
  return {
    name: user.name,
    houseOrUnitLabel:
      user.role === "admin" ? "Unit / Nomor rumah" : "Nomor rumah",
    houseOrUnitValue: user.house_number || "-",
    username: user.username,
    roleLabel: user.role === "admin" ? "Admin (Pengurus RT)" : "Warga",
    registeredSince: formatRegisteredDate(user.created_at),
  };
}

export function ProfilView({ profile: initialProfile }: ProfilViewProps) {
  const { handleUnauthorized } = useAuthError();

  const [profileData, setProfileData] = useState<UserProfileData | null>(
    initialProfile ?? null
  );
  const [isLoadingProfile, setIsLoadingProfile] = useState<boolean>(
    !initialProfile
  );
  const [profileError, setProfileError] = useState<string | null>(null);
  const [retryCounter, setRetryCounter] = useState<number>(0);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<PasswordFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (initialProfile) {
      return;
    }

    let cancelled = false;

    async function loadProfile() {
      setIsLoadingProfile(true);
      setProfileError(null);

      try {
        const res = await fetchCurrentUser();
        if (cancelled) return;
        setProfileData(mapUserToProfileData(res.data));
      } catch (err) {
        if (cancelled) return;
        if (handleUnauthorized(err)) return;
        if (err instanceof ApiClientError) {
          setProfileError(err.message);
        } else {
          setProfileError("Terjadi kesalahan saat memuat data profil.");
        }
      } finally {
        if (!cancelled) {
          setIsLoadingProfile(false);
        }
      }
    }

    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, [initialProfile, retryCounter, handleUnauthorized]);

  const accountItems = profileData
    ? [
        { label: "Nama", value: profileData.name },
        {
          label: profileData.houseOrUnitLabel,
          value: profileData.houseOrUnitValue,
        },
        { label: "Username", value: profileData.username },
        { label: "Peran", value: profileData.roleLabel },
        { label: "Terdaftar sejak", value: profileData.registeredSince },
      ]
    : [];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSuccess(false);
    setSubmitError(null);

    const nextErrors: PasswordFormErrors = {};

    if (!oldPassword.trim()) {
      nextErrors.oldPassword = "Password lama wajib diisi";
    }

    if (!newPassword.trim()) {
      nextErrors.newPassword = "Password baru wajib diisi";
    } else if (newPassword.length < 6) {
      nextErrors.newPassword = "Password baru minimal 6 karakter";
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
    setIsSubmitting(true);

    try {
      const res = await updatePassword({
        old_password: oldPassword,
        new_password: newPassword,
      });
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setIsSuccess(true);
      toast.success(res.data.message || "Password berhasil diperbarui");
    } catch (err) {
      if (handleUnauthorized(err)) return;
      if (err instanceof ApiClientError) {
        setSubmitError(err.message);
        toast.error(err.message);
      } else {
        const fallback = "Terjadi kesalahan saat memperbarui password.";
        setSubmitError(fallback);
        toast.error(fallback);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Halaman */}
      <div>
        <h1 className="text-2xl leading-tight font-bold tracking-tight text-foreground">
          Profil
        </h1>
      </div>

      {isLoadingProfile ? (
        <LoadingState count={3} />
      ) : profileError || !profileData ? (
        <ErrorState
          title="Gagal memuat profil"
          message={profileError ?? "Data profil tidak tersedia."}
          onRetry={() => setRetryCounter((prev) => prev + 1)}
        />
      ) : (
        /* Grid 2 Kolom: Data Akun (Kiri) + Ganti Password (Kanan) */
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:gap-6">
          {/* Kartu Data Akun */}
          <Card className="gap-0 rounded-xl border-border bg-card p-4 shadow-none sm:p-6">
            <h2 className="text-base font-bold text-foreground">Data akun</h2>

            <dl className="mt-5 space-y-4">
              {accountItems.map((item) => (
                <div key={item.label}>
                  <dt className="text-xs text-muted-foreground">
                    {item.label}
                  </dt>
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

            {submitError ? (
              <Alert variant="destructive" className="mt-4">
                <AlertCircle className="size-4" />
                <AlertTitle>Gagal mengganti password</AlertTitle>
                <AlertDescription>{submitError}</AlertDescription>
              </Alert>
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
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setOldPassword(e.target.value);
                    if (errors.oldPassword) {
                      setErrors((prev) => ({
                        ...prev,
                        oldPassword: undefined,
                      }));
                    }
                    if (submitError) setSubmitError(null);
                    if (isSuccess) setIsSuccess(false);
                  }}
                  placeholder="Masukkan password lama"
                  aria-invalid={Boolean(errors.oldPassword)}
                  className="h-10 rounded-lg bg-background px-3 text-sm"
                />
                {errors.oldPassword ? (
                  <p className="text-xs text-destructive">
                    {errors.oldPassword}
                  </p>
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
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    if (errors.newPassword) {
                      setErrors((prev) => ({
                        ...prev,
                        newPassword: undefined,
                      }));
                    }
                    if (submitError) setSubmitError(null);
                    if (isSuccess) setIsSuccess(false);
                  }}
                  placeholder="Minimal 6 karakter"
                  aria-invalid={Boolean(errors.newPassword)}
                  className="h-10 rounded-lg bg-background px-3 text-sm"
                />
                {errors.newPassword ? (
                  <p className="text-xs text-destructive">
                    {errors.newPassword}
                  </p>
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
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (errors.confirmPassword) {
                      setErrors((prev) => ({
                        ...prev,
                        confirmPassword: undefined,
                      }));
                    }
                    if (submitError) setSubmitError(null);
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
                  disabled={isSubmitting}
                  className="h-10 w-full rounded-lg px-5 text-xs font-semibold sm:w-auto"
                >
                  {isSubmitting ? "Menyimpan..." : "Simpan password"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
