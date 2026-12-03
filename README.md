# PKL-LaporRT-Web

Frontend aplikasi **LaporRT** (Sistem Pengaduan Warga tingkat RT) yang dibangun menggunakan Next.js App Router, TypeScript, Tailwind CSS, dan shadcn/ui.

## Prasyarat

Pastikan perangkat sudah terpasang:
- **Node.js** (disarankan versi 20 LTS atau lebih baru)
- **npm**

## Cara Menjalankan Project di Lokal

1. **Clone repository dan masuk ke folder project:**
   ```bash
   git clone https://github.com/Yapindo-Labs/PKL-LaporRT-Web.git
   cd PKL-LaporRT-Web
   ```

2. **Install dependensi:**
   ```bash
   npm ci
   ```

3. **Siapkan konfigurasi environment:**
   Salin berkas `.env.example` menjadi `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Pastikan variabel `NEXT_PUBLIC_API_URL` di dalam `.env.local` mengarah ke server backend (default: `http://localhost:8080/api/v1`).

4. **Jalankan server development:**
   ```bash
   npm run dev
   ```

5. **Buka aplikasi di browser:**
   Akses `http://localhost:3000` untuk melihat halaman awal aplikasi.

## Perintah Tambahan

- `npm run lint` — Memeriksa kualitas kode dan aturan ESLint.
- `npm run build` — Memastikan aplikasi dapat di-build tanpa error untuk produksi.