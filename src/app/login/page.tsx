import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="w-full max-w-md space-y-4 rounded-xl border bg-card p-6 text-card-foreground shadow-sm">
        <span className="inline-block rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
          LaporRT
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Masuk
        </h1>
        <p className="text-sm text-muted-foreground">
          Halaman masuk untuk warga dan pengurus RT akan dilengkapi pada tahap
          UI-2.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/" className={buttonVariants()}>
            Kembali ke Beranda
          </Link>
          <Link
            href="/register"
            className={buttonVariants({ variant: "outline" })}
          >
            Daftar Warga
          </Link>
        </div>
      </div>
    </main>
  );
}