-- ============================================================================
-- MIGRATION 002: Galeri Dokumentasi Video (YouTube & YouTube Shorts)
-- Bersifat aditif: tidak mengubah tabel foto (gallery_items) maupun data lama.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.gallery_videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  youtube_video_id TEXT NOT NULL UNIQUE CHECK (youtube_video_id ~ '^[A-Za-z0-9_-]{11}$'),
  youtube_url TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL CHECK (
    category IN (
      'Kegiatan ALC',
      'PAUD Al-Muhzam',
      'Rumah Qur''an',
      'Majelis Taklim',
      'Kegiatan Guru',
      'Lainnya'
    )
  ),
  thumbnail_url TEXT,
  orientation TEXT NOT NULL DEFAULT 'landscape' CHECK (orientation IN ('portrait', 'landscape')),
  duration_label TEXT,
  display_order INTEGER NOT NULL DEFAULT 1,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gallery_videos_published_order
  ON public.gallery_videos (is_published, display_order, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_gallery_videos_category
  ON public.gallery_videos (category);

DROP TRIGGER IF EXISTS trg_gallery_videos_updated_at ON public.gallery_videos;
CREATE TRIGGER trg_gallery_videos_updated_at
  BEFORE UPDATE ON public.gallery_videos
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Menggunakan mekanisme otorisasi yang sama (public.is_admin() & admin_users)
-- ============================================================================

ALTER TABLE public.gallery_videos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Publik membaca video terbit" ON public.gallery_videos;
CREATE POLICY "Publik membaca video terbit"
  ON public.gallery_videos FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admin mengelola video" ON public.gallery_videos;
CREATE POLICY "Admin mengelola video"
  ON public.gallery_videos FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
