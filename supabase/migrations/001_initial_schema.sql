-- ============================================================================
-- MIGRATION 001: Al-Muhzam Learning Center (ALC) Website Schema & Security
-- Scope: Company Profile V1 (tanpa sistem kelas, pendaftaran, pembayaran, LMS)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Tabel Admin yang Diotorisasi (diisi manual oleh pemilik via SQL Editor)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Fungsi aman pemeriksaan peran admin untuk kebijakan RLS
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

-- Trigger helper untuk memperbarui kolom updated_at otomatis
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 2. Profil Lembaga (1 baris utama)
CREATE TABLE IF NOT EXISTS public.site_profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_name TEXT NOT NULL,
  abbreviation TEXT NOT NULL DEFAULT 'ALC',
  field TEXT NOT NULL,
  founded_year TEXT NOT NULL DEFAULT '2015',
  hero_title TEXT NOT NULL,
  hero_subtitle TEXT NOT NULL,
  short_intro TEXT NOT NULL,
  full_profile JSONB NOT NULL DEFAULT '[]'::jsonb,
  history_summary JSONB NOT NULL DEFAULT '[]'::jsonb,
  vision TEXT NOT NULL,
  missions JSONB NOT NULL DEFAULT '[]'::jsonb,
  values_and_strengths JSONB NOT NULL DEFAULT '[]'::jsonb,
  location_relationship_note TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_site_profile_updated_at
  BEFORE UPDATE ON public.site_profile
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Unit Pendidikan (PAUD Al-Muhzam & Rumah Qur'an Al-Muhzam)
CREATE TABLE IF NOT EXISTS public.education_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (slug IN ('paud-al-muhzam', 'rumah-quran-al-muhzam')),
  name TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  badge_text TEXT NOT NULL,
  age_or_audience TEXT NOT NULL,
  short_description TEXT NOT NULL,
  full_description JSONB NOT NULL DEFAULT '[]'::jsonb,
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  activities JSONB NOT NULL DEFAULT '[]'::jsonb,
  methodology_note TEXT NOT NULL DEFAULT '',
  primary_color TEXT NOT NULL DEFAULT 'teal' CHECK (primary_color IN ('navy', 'teal', 'brick')),
  featured_image_url TEXT NOT NULL,
  featured_image_alt TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_education_units_updated_at
  BEFORE UPDATE ON public.education_units
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. Pengajar dan Pengelola
CREATE TABLE IF NOT EXISTS public.teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  role_title TEXT NOT NULL,
  unit_scope TEXT NOT NULL CHECK (unit_scope IN ('ALC', 'PAUD Al-Muhzam', 'Rumah Qur''an Al-Muhzam')),
  education_or_certification TEXT NOT NULL DEFAULT '',
  short_bio TEXT NOT NULL DEFAULT '',
  photo_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_teachers_published_sort
  ON public.teachers (is_published, sort_order);

-- 5. Galeri dan Dokumentasi
CREATE TABLE IF NOT EXISTS public.gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  caption TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL CHECK (
    category IN (
      'PAUD Al-Muhzam',
      'Rumah Qur''an Al-Muhzam',
      'Majelis Taklim & Keagamaan',
      'Bangunan',
      'Fasilitas',
      'Kegiatan Masyarakat'
    )
  ),
  image_url TEXT NOT NULL,
  webp_url TEXT,
  width INTEGER NOT NULL DEFAULT 1200,
  height INTEGER NOT NULL DEFAULT 900,
  is_featured_home BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gallery_published_featured
  ON public.gallery_items (is_published, is_featured_home, sort_order);

CREATE INDEX IF NOT EXISTS idx_gallery_category
  ON public.gallery_items (category);

-- 6. Artikel dan Informasi
CREATE TABLE IF NOT EXISTS public.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN (
      'Berita Lembaga',
      'Pengumuman',
      'Dokumentasi Kegiatan',
      'Pendidikan Islam',
      'Seputar Al-Qur''an',
      'Kegiatan Dakwah'
    )
  ),
  thumbnail_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  published_at TIMESTAMPTZ,
  seo_title TEXT,
  seo_description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_articles_status_published
  ON public.articles (status, published_at DESC);

CREATE TRIGGER trg_articles_updated_at
  BEFORE UPDATE ON public.articles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 7. Informasi Kontak & Pengaturan Website
CREATE TABLE IF NOT EXISTS public.contact_info (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  address TEXT NOT NULL,
  whatsapp_display TEXT NOT NULL,
  whatsapp_number TEXT NOT NULL,
  email TEXT NOT NULL,
  instagram_handle TEXT NOT NULL,
  instagram_url TEXT NOT NULL,
  google_maps_embed_url TEXT,
  google_maps_direct_url TEXT NOT NULL,
  footer_notice TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_contact_info_updated_at
  BEFORE UPDATE ON public.contact_info
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_info ENABLE ROW LEVEL SECURITY;

-- admin_users: hanya dapat membaca baris miliknya sendiri (tidak ada akses tulis publik)
DROP POLICY IF EXISTS "Admin dapat membaca status dirinya sendiri" ON public.admin_users;
CREATE POLICY "Admin dapat membaca status dirinya sendiri"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- site_profile
DROP POLICY IF EXISTS "Publik membaca profil lembaga" ON public.site_profile;
CREATE POLICY "Publik membaca profil lembaga"
  ON public.site_profile FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin mengelola profil lembaga" ON public.site_profile;
CREATE POLICY "Admin mengelola profil lembaga"
  ON public.site_profile FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- education_units
DROP POLICY IF EXISTS "Publik membaca unit pendidikan" ON public.education_units;
CREATE POLICY "Publik membaca unit pendidikan"
  ON public.education_units FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin mengelola unit pendidikan" ON public.education_units;
CREATE POLICY "Admin mengelola unit pendidikan"
  ON public.education_units FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- teachers: publik hanya boleh melihat yang statusnya published
DROP POLICY IF EXISTS "Publik membaca pengajar terbit" ON public.teachers;
CREATE POLICY "Publik membaca pengajar terbit"
  ON public.teachers FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin mengelola pengajar" ON public.teachers;
CREATE POLICY "Admin mengelola pengajar"
  ON public.teachers FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- gallery_items: publik hanya boleh melihat yang statusnya published
DROP POLICY IF EXISTS "Publik membaca galeri terbit" ON public.gallery_items;
CREATE POLICY "Publik membaca galeri terbit"
  ON public.gallery_items FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin mengelola galeri" ON public.gallery_items;
CREATE POLICY "Admin mengelola galeri"
  ON public.gallery_items FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- articles: publik hanya boleh melihat artikel yang sudah diterbitkan ('published')
DROP POLICY IF EXISTS "Publik membaca artikel terbit" ON public.articles;
CREATE POLICY "Publik membaca artikel terbit"
  ON public.articles FOR SELECT
  TO anon, authenticated
  USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "Admin mengelola artikel" ON public.articles;
CREATE POLICY "Admin mengelola artikel"
  ON public.articles FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- contact_info
DROP POLICY IF EXISTS "Publik membaca kontak resmi" ON public.contact_info;
CREATE POLICY "Publik membaca kontak resmi"
  ON public.contact_info FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admin mengelola kontak resmi" ON public.contact_info;
CREATE POLICY "Admin mengelola kontak resmi"
  ON public.contact_info FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- STORAGE BUCKET & KEBIJAKAN KEAMANAN GAMBAR
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'alc-media',
  'alc-media',
  true,
  2097152,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

DROP POLICY IF EXISTS "Publik membaca media ALC" ON storage.objects;
CREATE POLICY "Publik membaca media ALC"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'alc-media');

DROP POLICY IF EXISTS "Admin mengunggah media ALC" ON storage.objects;
CREATE POLICY "Admin mengunggah media ALC"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'alc-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin memperbarui media ALC" ON storage.objects;
CREATE POLICY "Admin memperbarui media ALC"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'alc-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'alc-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin menghapus media ALC" ON storage.objects;
CREATE POLICY "Admin menghapus media ALC"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'alc-media' AND public.is_admin());
