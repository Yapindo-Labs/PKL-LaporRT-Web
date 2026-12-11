"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { ApiClientError, internalApiRequest } from "@/services/api-client";
import type { ApiSuccessResponse, User } from "@/types/api";

interface LoginFormValues {
  username: string;
  password: string;
}

interface LoginFieldErrors {
  username?: string;
  password?: string;
}

export function LoginForm() {
  const router = useRouter();
  const [values, setValues] = useState<LoginFormValues>({
    username: "",
    password: "",
  });
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function validate(data: LoginFormValues): LoginFieldErrors {
    const errors: LoginFieldErrors = {};

    if (!data.username.trim()) {
      errors.username = "Username wajib diisi";
    }

    if (!data.password) {
      errors.password = "Password wajib diisi";
    }

    return errors;
  }

  function handleChange(field: keyof LoginFormValues, value: string) {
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
        ApiSuccessResponse<{ user: User }>
      >("/api/auth/login", {
        method: "POST",
        body: {
          username: values.username.trim(),
          password: values.password,
        },
      });

      const loggedInUser = response.data.user;
      toast.success(`Selamat datang, ${loggedInUser.name}`);

      const destination =
        loggedInUser.role === "admin" ? "/admin/aduan" : "/aduan";
      router.push(destination);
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
    <div className="w-full max-w-95 space-y-5">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight text-neutral-950">
          Masuk
        </h2>
        <p className="text-sm text-neutral-500">
          Masuk dengan username dan password akun Anda.
        </p>
      </div>

      {globalError && (
        <Alert
          variant="destructive"
          className="rounded-lg border-red-200 bg-red-50 px-3.5 py-2.5 text-red-700"
        >
          <AlertDescription className="text-sm font-normal text-red-700">
            {globalError}
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
            autoComplete="current-password"
            placeholder="•••••••••"
            disabled={isSubmitting}
            value={values.password}
            onChange={(e) => handleChange("password", e.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? "password-error" : undefined
            }
            className={cn(
              "h-10 rounded-lg border-neutral-200 bg-white px-3 text-sm text-neutral-900 placeholder:text-neutral-400",
              fieldErrors.password &&
                "border-red-400 focus-visible:ring-red-400"
            )}
          />
          {fieldErrors.password && (
            <p id="password-error" className="text-xs text-red-600">
              {fieldErrors.password}
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="mt-1 h-10 w-full rounded-lg bg-[#181818] text-sm font-medium text-white hover:bg-neutral-800"
        >
          {isSubmitting ? "Memproses..." : "Masuk"}
        </Button>
      </form>

      <div className="space-y-3 pt-1 text-center">
        <p className="text-xs text-neutral-500 sm:text-sm">
          Belum punya akun?{" "}
          <Link
            href="/register"
            className="font-semibold text-neutral-950 underline underline-offset-4 hover:text-neutral-700"
          >
            Daftar sebagai warga
          </Link>
        </p>
        <p className="text-xs text-neutral-400">
          Akun admin dibuat oleh pengurus, tidak lewat halaman daftar.
        </p>
      </div>
    </div>
  );
}