import type { Metadata } from "next";
import { Home } from "lucide-react";

import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Masuk - LaporRT",
  description: "Masuk ke aplikasi pengaduan warga LaporRT.",
};

const STEPS: readonly string[] = [
  "Tulis aduan dan pilih kategorinya",
  "Pengurus RT memproses dan membalas",
  "Status berubah sampai selesai",
];

export default function LoginPage() {
  return (
    <main className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      <section className="flex flex-col justify-between bg-[#181818] px-6 py-8 text-white sm:px-10 sm:py-10 lg:px-14 lg:py-12">
        <div className="flex items-center gap-2.5">
          <Home className="h-5 w-5 text-white" strokeWidth={2} />
          <span className="text-base font-bold tracking-tight text-white">
            LaporRT
          </span>
        </div>

        <div className="my-8 max-w-md space-y-4 lg:my-0">
          <h1 className="text-2xl font-bold leading-tight tracking-tight text-white sm:text-4xl sm:leading-[1.18]">
            Laporkan masalah di lingkungan RT, pantau sampai beres.
          </h1>
          <p className="text-sm leading-relaxed text-neutral-300 sm:text-[15px]">
            Lampu jalan mati, saluran mampet, sampah menumpuk. Tulis aduannya,
            Pak RT menanggapi, dan Anda bisa melihat statusnya kapan saja.
          </p>
        </div>

        <ol className="hidden space-y-3 sm:block">
          {STEPS.map((step, index) => (
            <li
              key={step}
              className="flex items-center gap-3 text-sm text-neutral-200"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-700 text-xs font-semibold text-white">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex items-center justify-center bg-white px-6 py-10 sm:px-10 lg:py-12">
        <LoginForm />
      </section>
    </main>
  );
}