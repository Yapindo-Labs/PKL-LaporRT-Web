import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: "LaporRT — Layanan Pengaduan Warga",
  description:
    "Aplikasi pengaduan dan aspirasi warga tingkat RT secara transparan dan terpantau.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <TooltipProvider>
          {children}
          <Toaster position="bottom-left" />
        </TooltipProvider>
      </body>
    </html>
  );
}