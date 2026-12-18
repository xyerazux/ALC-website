# Panduan Pemeliharaan dan Backup Website ALC

Dokumen ini berisi langkah-langkah berkala untuk menjaga website Al-Muhzam Learning Center tetap aman, cepat, dan datanya terlindungi.

---

## 1. Pemeliharaan Konten Rutin (Oleh Pengelola)

- Login melalui `/admin/login` menggunakan email dan kata sandi pengelola.
- Gunakan **gambar dengan ukuran di bawah 500 KB** (maksimal 2 MB) dan format JPG/PNG/WebP agar halaman galeri dan artikel tetap cepat diakses lewat HP.
- Pastikan foto peserta didik (terutama anak-anak PAUD) yang diunggah ke galeri sudah mendapat izin publikasi dari orang tua/wali dan pengelola.
- Jika mengganti nomor WhatsApp di menu **Kontak & Pengaturan**, uji langsung tombol WhatsApp di halaman Beranda dan Kontak.

---

## 2. Mengantisipasi Batasan Supabase Free

Pada paket **Supabase Free**:
1. **Project Auto-Pause setelah 7 Hari Tanpa Aktivitas:**
   - Jika selama 7 hari tidak ada pengunjung maupun aktivitas API ke database, Supabase dapat menonaktifkan project sementara (*paused*).
   - **Dampak jika ter-pause:** Halaman admin tidak bisa login dan data dinamis dari database tidak muncul (website publik akan otomatis menampilkan data dasar bawaan yang tersimpan di kode, namun artikel/pengajar dari database tidak tampil sementara).
   - **Solusi cepat:** Buka dashboard Supabase, pilih project `alc-website`, lalu klik **Restore project**.
   - **Pencegahan:** Pengelola disarankan membuka website atau login dashboard minimal seminggu sekali, atau mengaktifkan pemantauan uptime gratis (seperti UptimeRobot) ke halaman publik jika diperlukan.
2. **Kuota Penyimpanan Foto (1 GB):**
   - Hapus foto galeri/artikel yang sudah tidak digunakan melalui menu Admin agar ruang penyimpanan tetap lega.

---

## 3. Cara Backup Database & Foto

### Backup Database (Disarankan Sebulan Sekali)
1. Buka dashboard Supabase → **Database** → **Backups** (atau **SQL Editor**).
   *(Catatan: Backup otomatis harian di dashboard Supabase hanya tersedia pada paket Pro; pada paket Free, backup dilakukan secara manual).*
2. Cara backup manual yang mudah:
   - Buka **Table Editor** di dashboard Supabase untuk setiap tabel (`site_profile`, `education_units`, `teachers`, `gallery_items`, `articles`, `contact_info`) dan klik **Export to CSV**, **atau**
   - Gunakan `pg_dump` dari komputer lokal menggunakan connection string Postgres di **Project Settings → Database**:
     ```bash
     pg_dump "postgresql://postgres:[PASSWORD]@db.[PROJECT_REF].supabase.co:5432/postgres" --schema=public --data-only > backup_alc_data.sql
     ```
3. Simpan file CSV atau `.sql` di Google Drive resmi lembaga (`almuhzamlearningcenter@gmail.com`).

### Backup File Foto
- Simpan salinan folder foto asli (`public/brand/`, `public/galeri/`, serta foto baru yang diunggah ke admin) di penyimpanan arsip Google Drive lembaga.

---

## 4. Pembaruan Keamanan Dependensi

Untuk developer yang memelihara kode:
- Jalankan `npm audit` secara berkala untuk memeriksa celah keamanan pada library pihak ketiga.
- Jangan menaruh secret/password di repository GitHub.
- Jika salah satu perangkat pengelola hilang atau akun dicurigai tidak aman, segera ganti kata sandi user tersebut di **Supabase → Authentication → Users** atau hapus aksesnya dari tabel `public.admin_users`.
