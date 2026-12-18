# Panduan Deployment (GitHub + Cloudflare Pages Free)

Panduan ini menjelaskan cara menayangkan website Al-Muhzam Learning Center ke internet menggunakan layanan gratis **GitHub** dan **Cloudflare Pages Free**, terhubung ke backend **Supabase Free**.

---

## 1. Mengunggah Kode ke GitHub

1. Pastikan file `.env` **tidak** masuk ke commit Git (sudah dilindungi oleh `.gitignore`).
2. Buat repository baru di [https://github.com](https://github.com) (bisa Private maupun Public).
3. Dari folder project `ALC-website`, jalankan:
   ```bash
   git init
   git add .
   git commit -m "Initial release website Al-Muhzam Learning Center"
   git branch -M main
   git remote add origin https://github.com/USERNAME_ANDA/alc-website.git
   git push -u origin main
   ```

---

## 2. Menghubungkan ke Cloudflare Pages Free

1. Daftar atau masuk ke [https://dash.cloudflare.com](https://dash.cloudflare.com).
2. Pada menu sebelah kiri, buka **Workers & Pages** → **Create** → tab **Pages** → **Connect to Git**.
3. Pilih akun GitHub Anda dan pilih repository `alc-website`.
4. Isi konfigurasi build persis seperti berikut:
   - **Project name:** `alc-website` (akan menghasilkan alamat bawaan gratis `https://alc-website.pages.dev`)
   - **Production branch:** `main`
   - **Framework preset:** `Vite` (atau `None`)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
5. Buka bagian **Environment variables** (untuk Production dan Preview), lalu tambahkan:
   - `VITE_SUPABASE_URL` = *(Project URL dari Supabase)*
   - `VITE_SUPABASE_ANON_KEY` = *(anon/publishable key dari Supabase)*
   - `VITE_SITE_URL` = `https://alc-website.pages.dev` *(sesuaikan dengan URL `.pages.dev` Anda)*
6. Klik **Save and Deploy**.
7. Tunggu sekitar 1–2 menit hingga proses build selesai dan website dapat diakses secara online.

---

## 3. Pengaturan Domain & File Pendukung

- **Domain Bawaan Gratis:** Cloudflare Pages menyediakan subdomain `*.pages.dev` secara gratis beserta sertifikat HTTPS otomatis.
- **Custom Domain (Opsional):** Jika di kemudian hari ALC membeli domain resmi (misalnya `.sch.id` atau `.or.id`), domain berbayar tersebut dapat dihubungkan ke Cloudflare Pages tanpa biaya tambahan hosting, lalu perbarui `VITE_SITE_URL`, `public/robots.txt`, dan `public/sitemap.xml`.
- **Keamanan & Routing:** File `public/_headers` dan `public/_redirects` otomatis dibaca oleh Cloudflare Pages untuk menerapkan header keamanan (CSP, X-Frame-Options, nosniff) serta memastikan seluruh URL halaman React Router (`/tentang`, `/unit-pendidikan`, `/admin`, dll.) tidak menampilkan 404 saat di-refresh.

---

## 4. Cara Memperbarui Website di Masa Mendatang

### Perubahan Konten (Teks, Foto, Artikel, Pengajar, Kontak)
Tidak perlu menyentuh kode atau melakukan deploy ulang:
1. Buka `https://alamat-website-anda/admin`.
2. Masuk menggunakan akun admin yang sudah dibuat.
3. Ubah konten atau terbitkan artikel baru; perubahan langsung aktif di website publik.

### Perubahan Kode / Tampilan
1. Lakukan perubahan pada kode sumber di komputer lokal.
2. Uji dengan `npm run typecheck`, `npm run test`, dan `npm run build`.
3. `git add . && git commit -m "Pembaruan ..." && git push`.
4. Cloudflare Pages akan otomatis membangun dan menayangkan versi terbaru dalam 1–2 menit.
