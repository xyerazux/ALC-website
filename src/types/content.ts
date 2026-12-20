export interface SiteProfile {
  id: string;
  institutionName: string;
  abbreviation: string;
  field: string;
  foundedYear: string;
  heroTitle: string;
  heroSubtitle: string;
  shortIntro: string;
  fullProfile: string[];
  historySummary: string[];
  vision: string;
  missions: string[];
  valuesAndStrengths: string[];
  locationRelationshipNote: string;
  updatedAt?: string;
}

export interface UnitFeature {
  title: string;
  description: string;
}

export interface EducationUnit {
  id: string;
  slug: 'paud-al-muhzam' | 'rumah-quran-al-muhzam';
  name: string;
  subtitle: string;
  badgeText: string;
  ageOrAudience: string;
  shortDescription: string;
  fullDescription: string[];
  highlights: UnitFeature[];
  activities: string[];
  methodologyNote: string;
  primaryColor: 'navy' | 'teal' | 'brick';
  featuredImageUrl: string;
  featuredImageAlt: string;
  sortOrder: number;
  updatedAt?: string;
}

export interface TeacherProfile {
  id: string;
  fullName: string;
  roleTitle: string;
  unitScope: 'ALC' | 'PAUD Al-Muhzam' | 'Rumah Qur\'an Al-Muhzam';
  educationOrCertification: string;
  shortBio: string;
  photoUrl: string | null;
  isPublished: boolean;
  sortOrder: number;
  createdAt?: string;
}

export type GalleryCategory =
  | 'PAUD Al-Muhzam'
  | 'Rumah Qur\'an Al-Muhzam'
  | 'Majelis Taklim & Keagamaan'
  | 'Bangunan'
  | 'Fasilitas'
  | 'Kegiatan Masyarakat';

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: GalleryCategory;
  imageUrl: string;
  webpUrl?: string;
  width: number;
  height: number;
  isFeaturedHome: boolean;
  isPublished: boolean;
  sortOrder: number;
  createdAt?: string;
}

export type ArticleCategory =
  | 'Berita Lembaga'
  | 'Pengumuman'
  | 'Dokumentasi Kegiatan'
  | 'Pendidikan Islam'
  | 'Seputar Al-Qur\'an'
  | 'Kegiatan Dakwah';

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: ArticleCategory;
  thumbnailUrl: string | null;
  status: 'draft' | 'published';
  publishedAt: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContactInfo {
  id: string;
  address: string;
  whatsappDisplay: string;
  whatsappNumber: string;
  email: string;
  instagramHandle: string;
  instagramUrl: string;
  // TODO: Konfirmasi titik koordinat Google Maps resmi ALC
  googleMapsEmbedUrl: string | null;
  googleMapsDirectUrl: string;
  footerNotice: string;
  updatedAt?: string;
}

export type VideoOrientation = 'portrait' | 'landscape';

export type VideoCategory =
  | 'Kegiatan ALC'
  | 'PAUD Al-Muhzam'
  | 'Rumah Qur\'an'
  | 'Majelis Taklim'
  | 'Kegiatan Guru'
  | 'Lainnya';

export interface GalleryVideo {
  id: string;
  youtubeVideoId: string;
  youtubeUrl: string;
  title: string;
  description: string | null;
  category: VideoCategory;
  thumbnailUrl: string | null;
  orientation: VideoOrientation;
  durationLabel: string | null;
  displayOrder: number;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminStats {
  publishedArticles: number;
  draftArticles: number;
  galleryItems: number;
  galleryVideos: number;
  teachersCount: number;
}
