import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="max-w-lg space-y-4">
        <span className="inline-block rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
          Sistem Informasi Pengaduan Warga
        </span>
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          LaporRT
        </h1>
        <p className="text-base text-muted-foreground sm:text-lg">
          Sampaikan laporan, keluhan, dan aspirasi lingkungan RT dengan mudah,
          cepat, dan terpantau langsung oleh pengurus RT.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/login" className={buttonVariants({ size: "lg" })}>
            Masuk
          </Link>
          <Link
            href="/register"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Daftar Warga
          </Link>
        </div>
      </div>
    </main>
  );
}