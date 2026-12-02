# PKL-LaporRT-Web

Frontend **LaporRT**, aplikasi pengaduan warga dalam satu RT. Proyek latihan PKL Yapindo.

Warga mendaftar, mengirim aduan, dan memantau statusnya. Admin RT menangani aduan dari `pending` ke `in_progress` sampai `done`, membalas tanggapan, mengelola kategori, dan melihat statistik.

## Stack

- Next.js App Router dengan TypeScript
- Login lewat cookie httpOnly

Backend-nya ada di [PKL-LaporRT-API](https://github.com/Yapindo-Labs/PKL-LaporRT-API).

## Cara kerja

- `main` diproteksi: perubahan masuk lewat pull request dengan minimal 1 approval.
- PR repo ini di-review oleh pemegang backend, dan sebaliknya.
- Nama branch `feat/...`, `fix/...`, atau `chore/...`, pesan commit conventional commit.
- `.env` tidak pernah di-commit, cukup `.env.example`.

## Menjalankan

Langkah menjalankan di laptop ditulis di sini saat setup repo.
