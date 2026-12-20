# Panduan Konfigurasi Supabase & Pembuatan Admin Pertama

Panduan ini disusun langkah demi langkah agar dapat diikuti dengan mudah oleh pengelola maupun developer pemula menggunakan paket **Supabase Free**.

---

## 1. Membuat Project Supabase Baru

1. Buka [https://supabase.com](https://supabase.com) dan masuk menggunakan akun GitHub Anda.
2. Klik **New Project**.
3. Pilih organisasi Anda, isi nama project (misalnya `alc-website`), buat **Database Password** yang kuat dan simpan di tempat aman, lalu pilih region terdekat (misalnya **Singapore / ap-southeast-1**).
4. Pilih paket **Free** ($0/bulan, tidak memerlukan kartu kredit) lalu klik **Create new project**.
5. Tunggu 1–2 menit hingga project selesai disiapkan.

---

## 2. Menjalankan SQL Migration & Seed Data Resmi

1. Di dashboard Supabase sebelah kiri, buka menu **SQL Editor**.
2. Klik **New query**.
3. Salin seluruh isi file `supabase/migrations/001_initial_schema.sql`, tempel ke editor, lalu klik **Run**.
   - Script ini akan membuat 7 tabel (`admin_users`, `site_profile`, `education_units`, `teachers`, `gallery_items`, `articles`, `contact_info`), mengaktifkan **Row Level Security (RLS)**, dan membuat bucket penyimpanan `alc-media` (batas ukuran file 2 MB, khusus JPG/PNG/WebP).
4. Buka tab query baru (**New query**), salin seluruh isi file `supabase/migrations/002_gallery_videos.sql`, lalu klik **Run**.
   - Script aditif ini membuat tabel `gallery_videos` untuk fitur Galeri Dokumentasi Video (YouTube & YouTube Shorts) lengkap dengan index, trigger `updated_at`, dan kebijakan RLS berbasis `public.is_admin()`.
   - Tidak mengubah tabel foto (`gallery_items`) maupun data lama.
5. Buka tab query baru (**New query**), salin seluruh isi file `supabase/seed.sql`, lalu klik **Run**.
   - Script ini mengisi profil resmi ALC, informasi PAUD Al-Muhzam & Rumah Qur'an Al-Muhzam, kontak resmi, serta daftar foto bangunan/fasilitas yang sudah ada. (Video dokumentasi sengaja tidak diisi data fiktif.)

---

## 3. Membuat Akun Admin Pertama Secara Aman

Website ini **tidak menyediakan halaman pendaftaran admin publik** demi keamanan. Admin pertama dibuat langsung dari dashboard Supabase:

1. Buka menu **Authentication** → **Users** di dashboard Supabase.
2. Klik **Add user** → **Create new user**.
3. Masukkan **Email** dan **Password** yang kuat untuk pengelola website ALC, centang **Auto Confirm User**, lalu klik **Create user**.
4. Salin **User UID** (berformat UUID seperti `a1b2c3d4-...`) dari user yang baru saja dibuat.
5. Kembali ke **SQL Editor** → **New query**, lalu jalankan perintah berikut (ganti `USER_UID_ANDA` dan `email_admin@contoh.com`):
   ```sql
   INSERT INTO public.admin_users (user_id, email)
   VALUES ('USER_UID_ANDA', 'email_admin@contoh.com');
   ```
6. Sekarang akun tersebut dapat login melalui halaman `/admin/login` di website ALC.

> **Catatan:** Jangan menonaktifkan **Confirm email** atau membuka registrasi publik. Jika perlu menambah admin kedua di kemudian hari, ulangi langkah 2–5 di atas.

---

## 4. Mengambil Kunci API untuk `.env`

1. Buka **Project Settings** (ikon roda gigi di kiri bawah) → **API** (atau **Data API / API Keys**).
2. Salin:
   - **Project URL** → masukkan ke `VITE_SUPABASE_URL`
   - **anon / public key** (atau **Publishable key**) → masukkan ke `VITE_SUPABASE_ANON_KEY`
3. **PERINGATAN KEAMANAN:** Jangan pernah menyalin `service_role` / `secret` key ke file `.env` frontend atau mengunggahnya ke GitHub.

---

## 5. Penjelasan Batasan Paket Supabase Free

Paket gratis Supabase sangat memadai untuk website company profile sekolah, namun pengelola perlu memahami batasannya:
- **Database:** Maksimal 500 MB (sangat cukup untuk ribuan artikel dan profil).
- **Storage (Foto):** Maksimal 1 GB (disarankan mengunggah foto berukuran wajar di bawah 500 KB – 2 MB).
- **Bandwidth (Egress):** Maksimal 5 GB per bulan.
- **Auto-Pause saat Tidak Aktif:** Pada paket gratis, project Supabase dapat otomatis di-*pause* apabila **tidak ada aktivitas/kunjungan sama sekali selama 7 hari berturut-turut**. Jika ter-*pause*, pemilik cukup login ke dashboard Supabase dan klik tombol **Restore project** (membutuhkan waktu beberapa menit). Lihat `docs/MAINTENANCE_BACKUP.md` untuk tips menjaga project tetap aktif.
