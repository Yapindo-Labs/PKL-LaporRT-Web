# Panduan Kontribusi & Aturan Kerja (`PKL-LaporRT-Web`)

Dokumen ini mengatur alur kerja Git, standar commit, pembuatan Pull Request (PR), dan aturan pengembangan frontend pada repository **PKL-LaporRT-Web**.

## 1. Alur Branching & Rilis

- **Format Penamaan Branch:**
  Gunakan format `<tipe>/<kode-tiket>-<ringkas>` (contoh: `feat/ui-1-layout-dasar`, `chore/setup-7-rapikan-staging`).
- **Pengembangan Fitur (`feat/`):**
  Buat branch baru dari `staging` sesuai format penamaan branch di atas, lalu buka Pull Request (PR) ke branch `staging`.
- **Perbaikan Bug Production (`hotfix/`):**
  Buat branch baru dari `main` (contoh: `hotfix/bug-1-fix-auth-cookie`), buka PR ke `main`, lalu setelah di-merge ke `main`, buka PR dari `main` ke `staging` agar branch `staging` tetap sinkron.
- **Rilis ke Production:**
  Buka PR dari branch `staging` ke `main` setelah seluruh fitur pada siklus sprint selesai diuji.

## 2. Format Pesan Commit (Conventional Commits)

Gunakan awalan tipe commit yang sesuai dengan jenis perubahan:

- `feat:` — Penambahan fitur atau halaman baru.
- `fix:` — Perbaikan bug atau error.
- `chore:` — Perubahan konfigurasi, dependency, linter, atau build setup.
- `docs:` — Penambahan atau pembaruan dokumentasi (`README.md`, `CONTRIBUTING.md`, dll.).
- `test:` — Penambahan atau pembaruan pengujian komponen/alur aplikasi.

Contoh:
```text
feat: add login and register pages
fix: handle unauthorized redirect when session expires
chore: configure shadcn/ui components
docs: add frontend contributing guidelines and PR template
test: add form validation tests for complaint submission
```

## 3. Aturan Pull Request (PR) & Code Review

- **Satu PR untuk Satu Task:** Setiap PR hanya mencakup satu kartu task agar perubahan fokus dan mudah direview.
- **Wajib Menggunakan Template PR:** Deskripsi PR wajib mengikuti format pada `.github/PULL_REQUEST_TEMPLATE.md` yang berisi **Perubahan**, **Cara Mengetes**, dan **Screenshot** (jika ada perubahan tampilan).
- **Lolos Pengecekan Lokal:** Sebelum membuka PR atau meminta review, pastikan `npm run lint` dan `npm run build` berjalan sukses tanpa error maupun warning.
- **Aturan Review & Merge PR:**
  - Setiap PR wajib mendapatkan approval dari pasangan (**Habibi / `@AhmadHasanHabibie`**) dan mentor (**`@prana10`**) sebelum di-merge.
  - Pembuat PR tidak boleh melakukan merge terhadap PR-nya sendiri sebelum mendapatkan approval mentor.
  - (Sebagai pasangan kerja, PR pada repository API `PKL-LaporRT-API` direview oleh pasangan kerja **Rifqi / `@Rifqi-programer`** dan mentor **`@prana10`**).

## 4. Standar Pengembangan Frontend

- **Stack & Kode:** Menggunakan Next.js App Router, **TypeScript strict** (hindari penggunaan `any`), **Tailwind CSS**, dan komponen **`shadcn/ui`**.
- **Bahasa Antarmuka:** Seluruh teks UI yang tampil ke pengguna menggunakan Bahasa Indonesia (`lang="id"`).
- **Integrasi API & Keamanan Token:**
  - Akses endpoint backend menggunakan prefix `/api/v1` sesuai kontrak [`docs/api.md` (`PKL-LaporRT-API`)](https://github.com/Yapindo-Labs/PKL-LaporRT-API/blob/docs/api-contract/docs/api.md) dengan format response `{ data, meta }` dan `{ error }`.
  - Token autentikasi wajib disimpan di `httpOnly` cookie melalui Route Handler Next.js, bukan di `localStorage`.