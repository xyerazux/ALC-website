export interface DbSiteProfileRow {
  id: string;
  institution_name: string;
  abbreviation: string;
  field: string;
  founded_year: string;
  hero_title: string;
  hero_subtitle: string;
  short_intro: string;
  full_profile: string[];
  history_summary: string[];
  vision: string;
  missions: string[];
  values_and_strengths: string[];
  location_relationship_note: string;
  updated_at: string;
}

export interface DbEducationUnitRow {
  id: string;
  slug: 'paud-al-muhzam' | 'rumah-quran-al-muhzam';
  name: string;
  subtitle: string;
  badge_text: string;
  age_or_audience: string;
  short_description: string;
  full_description: string[];
  highlights: Array<{ title: string; description: string }>;
  activities: string[];
  methodology_note: string;
  primary_color: 'navy' | 'teal' | 'brick';
  featured_image_url: string;
  featured_image_alt: string;
  sort_order: number;
  updated_at: string;
}

export interface DbTeacherRow {
  id: string;
  full_name: string;
  role_title: string;
  unit_scope: 'ALC' | 'PAUD Al-Muhzam' | 'Rumah Qur\'an Al-Muhzam';
  education_or_certification: string;
  short_bio: string;
  photo_url: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
}

export interface DbGalleryRow {
  id: string;
  title: string;
  caption: string;
  category:
    | 'PAUD Al-Muhzam'
    | 'Rumah Qur\'an Al-Muhzam'
    | 'Majelis Taklim & Keagamaan'
    | 'Bangunan'
    | 'Fasilitas'
    | 'Kegiatan Masyarakat';
  image_url: string;
  webp_url: string | null;
  width: number;
  height: number;
  is_featured_home: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
}

export interface DbArticleRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category:
    | 'Berita Lembaga'
    | 'Pengumuman'
    | 'Dokumentasi Kegiatan'
    | 'Pendidikan Islam'
    | 'Seputar Al-Qur\'an'
    | 'Kegiatan Dakwah';
  thumbnail_url: string | null;
  status: 'draft' | 'published';
  published_at: string | null;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface DbGalleryVideoRow {
  id: string;
  youtube_video_id: string;
  youtube_url: string;
  title: string;
  description: string | null;
  category:
    | 'Kegiatan ALC'
    | 'PAUD Al-Muhzam'
    | 'Rumah Qur\'an'
    | 'Majelis Taklim'
    | 'Kegiatan Guru'
    | 'Lainnya';
  thumbnail_url: string | null;
  orientation: 'portrait' | 'landscape';
  duration_label: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface DbContactRow {
  id: string;
  address: string;
  whatsapp_display: string;
  whatsapp_number: string;
  email: string;
  instagram_handle: string;
  instagram_url: string;
  google_maps_embed_url: string | null;
  google_maps_direct_url: string;
  footer_notice: string;
  updated_at: string;
}
