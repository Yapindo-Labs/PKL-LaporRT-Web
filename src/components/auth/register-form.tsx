"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { ApiClientError, internalApiRequest } from "@/services/api-client";
import type { ApiSuccessResponse, User } from "@/types/api";

interface RegisterFormValues {
  fullName: string;
  houseNumber: string;
  username: string;
  password: string;
}

interface RegisterFieldErrors {
  fullName?: string;
  houseNumber?: string;
  username?: string;
  password?: string;
}

export function RegisterForm() {
  const router = useRouter();
  const [values, setValues] = useState<RegisterFormValues>({
    fullName: "",
    houseNumber: "",
    username: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate(data: RegisterFormValues): RegisterFieldErrors {
    const errors: RegisterFieldErrors = {};

    if (!data.fullName.trim()) {
      errors.fullName = "Nama lengkap wajib diisi";
    }

    if (!data.houseNumber.trim()) {
      errors.houseNumber = "Nomor rumah wajib diisi";
    }

    const trimmedUsername = data.username.trim();
    if (trimmedUsername.length < 3 || /\s/.test(data.username)) {
      errors.username =
        "Username minimal 3 karakter dan tidak boleh ada spasi";
    }

    if (data.password.length < 6) {
      errors.password = "Password minimal 6 karakter";
    } else if (new TextEncoder().encode(data.password).length > 72) {
      errors.password = "Password maksimal 72 byte";
    }

    return errors;
  }

  function handleChange(field: keyof RegisterFormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));

    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }

    if (globalError) {
      setGlobalError(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setGlobalError(null);

    const errors = validate(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const response = await internalApiRequest<
        ApiSuccessResponse<{ user: User; autoLoggedIn: boolean }>
      >("/api/auth/register", {
        method: "POST",
        body: {
          name: values.fullName.trim(),
          house_number: values.houseNumber.trim(),
          username: values.username.trim(),
          password: values.password,
        },
      });

      toast.success("Akun warga berhasil dibuat");

      if (response.data.autoLoggedIn) {
        router.push("/aduan");
      } else {
        router.push("/login");
      }
      router.refresh();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setGlobalError(err.message);
      } else {
        setGlobalError("Terjadi kesalahan pada server");
      }
      setIsSubmitting(false);
    }
  }

  return (
    <Card className="w-full gap-0 rounded-xl border border-neutral-200/90 bg-white py-0 shadow-none">
      <CardHeader className="space-y-1 px-5 pt-6 pb-0 sm:px-7 sm:pt-7">
        <CardTitle className="text-2xl font-bold tracking-tight text-neutral-950">
          Daftar akun warga
        </CardTitle>
        <CardDescription className="text-sm text-neutral-500">
          Isi data sesuai rumah Anda di RT 04.
        </CardDescription>
      </CardHeader>

      <CardContent className="px-5 pt-5 pb-6 sm:px-7 sm:pb-7">
        {globalError && (
          <Alert
            variant="destructive"
            className="mb-4 rounded-lg border-red-200 bg-red-50 px-3.5 py-2.5 text-red-700"
          >
            <AlertDescription className="text-sm font-normal text-red-700">
              {globalError}
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          <div className="space-y-1.5">
            <Label
              htmlFor="fullName"
              className="text-sm font-semibold text-neutral-900"
            >
              Nama lengkap
            </Label>
            <Input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              placeholder="Sri Wahyuni"
              disabled={isSubmitting}
              value={values.fullName}
              onChange={(e) => handleChange("fullName", e.target.value)}
              aria-invalid={Boolean(fieldErrors.fullName)}
              aria-describedby={
                fieldErrors.fullName ? "fullName-error" : undefined
              }
              className={cn(
                "h-10 rounded-lg border-neutral-200 bg-white px-3 text-sm text-neutral-900 placeholder:text-neutral-400",
                fieldErrors.fullName &&
                  "border-red-400 focus-visible:ring-red-400"
              )}
            />
            {fieldErrors.fullName && (
              <p id="fullName-error" className="text-xs text-red-600">
                {fieldErrors.fullName}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="houseNumber"
              className="text-sm font-semibold text-neutral-900"
            >
              Nomor rumah
            </Label>
            <Input
              id="houseNumber"
              name="houseNumber"
              type="text"
              placeholder="B-07"
              disabled={isSubmitting}
              value={values.houseNumber}
              onChange={(e) => handleChange("houseNumber", e.target.value)}
              aria-invalid={Boolean(fieldErrors.houseNumber)}
              aria-describedby={
                fieldErrors.houseNumber
                  ? "houseNumber-error"
                  : "houseNumber-hint"
              }
              className={cn(
                "h-10 rounded-lg border-neutral-200 bg-white px-3 text-sm text-neutral-900 placeholder:text-neutral-400",
                fieldErrors.houseNumber &&
                  "border-red-400 focus-visible:ring-red-400"
              )}
            />
            {fieldErrors.houseNumber ? (
              <p id="houseNumber-error" className="text-xs text-red-600">
                {fieldErrors.houseNumber}
              </p>
            ) : (
              <p id="houseNumber-hint" className="text-xs text-neutral-500">
                Contoh: A-12, B-07
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="username"
              className="text-sm font-semibold text-neutral-900"
            >
              Username
            </Label>
            <Input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              placeholder="sri.wahyuni"
              disabled={isSubmitting}
              value={values.username}
              onChange={(e) => handleChange("username", e.target.value)}
              aria-invalid={Boolean(fieldErrors.username)}
              aria-describedby={
                fieldErrors.username ? "username-error" : undefined
              }
              className={cn(
                "h-10 rounded-lg border-neutral-200 bg-white px-3 text-sm text-neutral-900 placeholder:text-neutral-400",
                fieldErrors.username &&
                  "border-red-400 focus-visible:ring-red-400"
              )}
            />
            {fieldErrors.username && (
              <p id="username-error" className="text-xs text-red-600">
                {fieldErrors.username}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="password"
              className="text-sm font-semibold text-neutral-900"
            >
              Password
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="•••••••••"
              disabled={isSubmitting}
              value={values.password}
              onChange={(e) => handleChange("password", e.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={
                fieldErrors.password ? "password-error" : "password-hint"
              }
              className={cn(
                "h-10 rounded-lg border-neutral-200 bg-white px-3 text-sm text-neutral-900 placeholder:text-neutral-400",
                fieldErrors.password &&
                  "border-red-400 focus-visible:ring-red-400"
              )}
            />
            {fieldErrors.password ? (
              <p id="password-error" className="text-xs text-red-600">
                {fieldErrors.password}
              </p>
            ) : (
              <p id="password-hint" className="text-xs text-neutral-500">
                Minimal 6 karakter
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 h-10 w-full rounded-lg bg-[#181818] text-sm font-medium text-white hover:bg-neutral-800"
          >
            {isSubmitting ? "Mendaftarkan..." : "Daftar"}
          </Button>
        </form>

        <p className="mt-5 text-center text-sm text-neutral-500">
          Sudah punya akun?{" "}
          <Link
            href="/login"
            className="font-semibold text-neutral-950 underline underline-offset-4 hover:text-neutral-700"
          >
            Masuk
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}