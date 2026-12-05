import type { Metadata } from "next";
import Link from "next/link";
import { Home } from "lucide-react";

import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Daftar Akun Warga - LaporRT",
  description: "Buat akun warga untuk melaporkan masalah lingkungan RT.",
};

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-4 py-8 sm:px-6 sm:py-12">
      <div className="w-full max-w-105 space-y-4">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-neutral-950 hover:opacity-80"
        >
          <Home className="h-5 w-5" strokeWidth={2} />
          <span className="text-base font-bold tracking-tight">LaporRT</span>
        </Link>

        <RegisterForm />
      </div>
    </main>
  );
}