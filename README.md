# Website Resmi Al-Muhzam Learning Center (ALC)

Website company profile resmi **Al-Muhzam Learning Center (ALC)** yang menaungi **PAUD Al-Muhzam – Islamic Bilingual School** dan **Rumah Qur'an Al-Muhzam** di Perumahan Permata Puri Harmoni 1, Blok B10 No. 1, Desa Situsari, Cileungsi, Bogor.

> **Cakupan Versi Pertama:** Website ini difokuskan sepenuhnya sebagai company profile dan landing page resmi beserta dashboard admin sederhana untuk mengelola konten publik (tanpa sistem pendaftaran online, katalog biaya/jadwal, pembayaran, ataupun LMS).

---

## Teknologi yang Digunakan

- **Frontend:** React 19, Vite, TypeScript (strict), Tailwind CSS v4, React Router DOM, Lucide React, DOMPurify
- **Backend & Database:** Supabase (PostgreSQL, Supabase Auth, Supabase Storage, Row Level Security)
- **Hosting Target:** Cloudflare Pages (paket gratis) + Supabase (paket gratis) + GitHub

---

## Struktur Direktori

```text
ALC-website/
├── docs/
│   ├── ALC_CONTENT.md          # Sumber informasi resmi ALC
│   ├── SUPABASE_SETUP.md       # Panduan setup Supabase & pembuatan admin pertama
│   ├── DEPLOYMENT.md           # Panduan deploy ke GitHub & Cloudflare Pages Free
│   └── MAINTENANCE_BACKUP.md   # Panduan pemeliharaan & backup data
├── public/
│   ├── brand/                  # Logo asli & ukuran favicon/header
│   ├── galeri/                 # Dokumentasi foto gedung & fasilitas asli ALC
│   ├── og-alc.jpg              # Gambar pratinjau Open Graph / WhatsApp (1200x630)
│   ├── _headers                # Security & caching headers Cloudflare Pages
│   ├── _redirects              # Dukungan SPA routing di Cloudflare Pages
│   ├── robots.txt
│   └── sitemap.xml
├── supabase/
│   ├── migrations/001_initial_schema.sql
│   └── seed.sql
└── src/
    ├── config/                 # Konfigurasi environment, Supabase client, data fallback resmi
    ├── hooks/                  # React hooks autentikasi, SEO, data situs
    ├── layouts/                # Layout publik & layout admin
    ├── pages/
    │   ├── public/             # Beranda, Tentang, Unit Pendidikan, Pengajar, Galeri, Artikel, Kontak
    │   └── admin/              # Login & CRUD konten website
    ├── services/               # Layanan query publik (dengan cache & pagination) dan mutasi admin
    ├── styles/                 # Design tokens dari warna logo asli ALC & base CSS
    ├── types/                  # Tipe TypeScript ketat
    └── utils/                  # Sanitasi XSS, validasi upload, WhatsApp helper, SEO helper
```

---

## Setup Lokal untuk Developer

1. **Prasyarat:** Node.js versi `^22.22.2`, `^24.15.0`, atau `>=26.0.0` (menyesuaikan kebutuhan `jsdom` pada environment test `vitest`) dan npm.
2. **Instalasi dependensi:**
   ```bash
   npm install
   ```
3. **Konfigurasi environment:**
   Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
   Isi `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (lihat [docs/SUPABASE_SETUP.md](./docs/SUPABASE_SETUP.md)), dan `VITE_SITE_URL` (`https://alc-website-2m8.pages.dev`).
   > Website tetap dapat dijalankan secara lokal dalam mode pratinjau tanpa koneksi Supabase (menggunakan data resmi bawaan dari `docs/ALC_CONTENT.md`), namun login & penyimpanan di Dashboard Admin memerlukan Supabase aktif.
4. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
5. **Pemeriksaan tipe, lint, pengujian, dan build produksi:**
   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```

---

## Catatan Keamanan Penting

- **Jangan pernah** menaruh `service_role` key Supabase di file `.env` frontend atau kode `src/`.
- File `.env` sudah masuk `.gitignore` agar kredensial tidak ikut terunggah ke GitHub.
- Seluruh tabel di Supabase dilindungi oleh **Row Level Security (RLS)**: pengunjung hanya bisa membaca konten yang berstatus terbit, sedangkan perubahan data hanya dapat dilakukan oleh akun yang terdaftar pada tabel `admin_users`.
- Tidak tersedia fitur registrasi admin publik pada website.
- **Domain produksi aktif:** `https://alc-website-2m8.pages.dev`.
- **Catatan pratinjau artikel (SPA):** Karena situs menggunakan SPA statis di Cloudflare Pages, crawler media sosial (seperti WhatsApp) membaca metadata Open Graph statis dari `index.html` (`https://alc-website-2m8.pages.dev/og-alc.jpg`). Metadata per-artikel tetap diperbarui secara dinamis di browser melalui `useDocumentHead`.
