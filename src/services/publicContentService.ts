import {
  DEFAULT_CONTACT_INFO,
  DEFAULT_EDUCATION_UNITS,
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_SITE_PROFILE,
} from '../config/site';
import { getSupabaseClient } from '../config/supabase';
import type {
  Article,
  ContactInfo,
  EducationUnit,
  GalleryCategory,
  GalleryItem,
  SiteProfile,
  TeacherProfile,
} from '../types/content';
import type {
  DbArticleRow,
  DbContactRow,
  DbEducationUnitRow,
  DbGalleryRow,
  DbSiteProfileRow,
  DbTeacherRow,
} from '../types/database';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

const CACHE_TTL_MS = 60_000; // 1 menit untuk mencegah request berulang saat navigasi
const memoryCache = new Map<string, CacheEntry<unknown>>();

function getCached<T>(key: string): T | null {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCached<T>(key: string, data: T): T {
  memoryCache.set(key, {
    data,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
  return data;
}

export function invalidatePublicCache(): void {
  memoryCache.clear();
}

function mapProfileRow(row: DbSiteProfileRow): SiteProfile {
  return {
    id: row.id,
    institutionName: row.institution_name,
    abbreviation: row.abbreviation,
    field: row.field,
    foundedYear: row.founded_year,
    heroTitle: row.hero_title,
    heroSubtitle: row.hero_subtitle,
    shortIntro: row.short_intro,
    fullProfile: row.full_profile ?? [],
    historySummary: row.history_summary ?? [],
    vision: row.vision,
    missions: row.missions ?? [],
    valuesAndStrengths: row.values_and_strengths ?? [],
    locationRelationshipNote: row.location_relationship_note,
    updatedAt: row.updated_at,
  };
}

function mapUnitRow(row: DbEducationUnitRow): EducationUnit {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    subtitle: row.subtitle,
    badgeText: row.badge_text,
    ageOrAudience: row.age_or_audience,
    shortDescription: row.short_description,
    fullDescription: row.full_description ?? [],
    highlights: row.highlights ?? [],
    activities: row.activities ?? [],
    methodologyNote: row.methodology_note,
    primaryColor: row.primary_color,
    featuredImageUrl: row.featured_image_url,
    featuredImageAlt: row.featured_image_alt,
    sortOrder: row.sort_order,
    updatedAt: row.updated_at,
  };
}

function mapTeacherRow(row: DbTeacherRow): TeacherProfile {
  return {
    id: row.id,
    fullName: row.full_name,
    roleTitle: row.role_title,
    unitScope: row.unit_scope,
    educationOrCertification: row.education_or_certification,
    shortBio: row.short_bio,
    photoUrl: row.photo_url,
    isPublished: row.is_published,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
  };
}

function mapGalleryRow(row: DbGalleryRow): GalleryItem {
  return {
    id: row.id,
    title: row.title,
    caption: row.caption,
    category: row.category,
    imageUrl: row.image_url,
    webpUrl: row.webp_url ?? undefined,
    width: row.width || 1200,
    height: row.height || 900,
    isFeaturedHome: row.is_featured_home,
    isPublished: row.is_published,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
  };
}

function mapArticleRow(row: DbArticleRow): Article {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    content: row.content,
    category: row.category,
    thumbnailUrl: row.thumbnail_url,
    status: row.status,
    publishedAt: row.published_at,
    seoTitle: row.seo_title,
    seoDescription: row.seo_description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapContactRow(row: DbContactRow): ContactInfo {
  return {
    id: row.id,
    address: row.address,
    whatsappDisplay: row.whatsapp_display,
    whatsappNumber: row.whatsapp_number,
    email: row.email,
    instagramHandle: row.instagram_handle,
    instagramUrl: row.instagram_url,
    googleMapsEmbedUrl: row.google_maps_embed_url,
    googleMapsDirectUrl: row.google_maps_direct_url,
    footerNotice: row.footer_notice,
    updatedAt: row.updated_at,
  };
}

export async function fetchSiteProfile(): Promise<SiteProfile> {
  const cached = getCached<SiteProfile>('site_profile');
  if (cached) return cached;

  const supabase = getSupabaseClient();
  if (!supabase) return DEFAULT_SITE_PROFILE;

  const { data, error } = await supabase
    .from('site_profile')
    .select(
      'id, institution_name, abbreviation, field, founded_year, hero_title, hero_subtitle, short_intro, full_profile, history_summary, vision, missions, values_and_strengths, location_relationship_note, updated_at',
    )
    .limit(1)
    .maybeSingle<DbSiteProfileRow>();

  if (error || !data) {
    return DEFAULT_SITE_PROFILE;
  }

  return setCached('site_profile', mapProfileRow(data));
}

export async function fetchEducationUnits(): Promise<EducationUnit[]> {
  const cached = getCached<EducationUnit[]>('education_units');
  if (cached) return cached;

  const supabase = getSupabaseClient();
  if (!supabase) return DEFAULT_EDUCATION_UNITS;

  const { data, error } = await supabase
    .from('education_units')
    .select(
      'id, slug, name, subtitle, badge_text, age_or_audience, short_description, full_description, highlights, activities, methodology_note, primary_color, featured_image_url, featured_image_alt, sort_order, updated_at',
    )
    .order('sort_order', { ascending: true })
    .returns<DbEducationUnitRow[]>();

  if (error || !data || data.length === 0) {
    return DEFAULT_EDUCATION_UNITS;
  }

  return setCached('education_units', data.map(mapUnitRow));
}

export async function fetchContactInfo(): Promise<ContactInfo> {
  const cached = getCached<ContactInfo>('contact_info');
  if (cached) return cached;

  const supabase = getSupabaseClient();
  if (!supabase) return DEFAULT_CONTACT_INFO;

  const { data, error } = await supabase
    .from('contact_info')
    .select(
      'id, address, whatsapp_display, whatsapp_number, email, instagram_handle, instagram_url, google_maps_embed_url, google_maps_direct_url, footer_notice, updated_at',
    )
    .limit(1)
    .maybeSingle<DbContactRow>();

  if (error || !data) {
    return DEFAULT_CONTACT_INFO;
  }

  return setCached('contact_info', mapContactRow(data));
}

export async function fetchPublishedTeachers(): Promise<TeacherProfile[]> {
  const cached = getCached<TeacherProfile[]>('teachers_published');
  if (cached) return cached;

  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('teachers')
    .select(
      'id, full_name, role_title, unit_scope, education_or_certification, short_bio, photo_url, is_published, sort_order, created_at',
    )
    .eq('is_published', true)
    .order('sort_order', { ascending: true })
    .returns<DbTeacherRow[]>();

  if (error || !data) return [];
  return setCached('teachers_published', data.map(mapTeacherRow));
}

export async function fetchFeaturedGallery(): Promise<GalleryItem[]> {
  const cached = getCached<GalleryItem[]>('gallery_featured');
  if (cached) return cached;

  const supabase = getSupabaseClient();
  if (!supabase) {
    return DEFAULT_GALLERY_ITEMS.filter((item) => item.isFeaturedHome);
  }

  const { data, error } = await supabase
    .from('gallery_items')
    .select(
      'id, title, caption, category, image_url, webp_url, width, height, is_featured_home, is_published, sort_order, created_at',
    )
    .eq('is_published', true)
    .eq('is_featured_home', true)
    .order('sort_order', { ascending: true })
    .limit(6)
    .returns<DbGalleryRow[]>();

  if (error || !data || data.length === 0) {
    return DEFAULT_GALLERY_ITEMS.filter((item) => item.isFeaturedHome);
  }

  return setCached('gallery_featured', data.map(mapGalleryRow));
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export async function fetchPublishedGallery(params: {
  category?: GalleryCategory | 'Semua';
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResult<GalleryItem>> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, params.pageSize ?? 12));
  const category = params.category ?? 'Semua';
  const cacheKey = `gallery_${category}_${page}_${pageSize}`;

  const cached = getCached<PaginatedResult<GalleryItem>>(cacheKey);
  if (cached) return cached;

  const supabase = getSupabaseClient();
  if (!supabase) {
    const filtered =
      category === 'Semua'
        ? DEFAULT_GALLERY_ITEMS
        : DEFAULT_GALLERY_ITEMS.filter((item) => item.category === category);
    const start = (page - 1) * pageSize;
    return {
      items: filtered.slice(start, start + pageSize),
      total: filtered.length,
      page,
      pageSize,
    };
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('gallery_items')
    .select(
      'id, title, caption, category, image_url, webp_url, width, height, is_featured_home, is_published, sort_order, created_at',
      { count: 'exact' },
    )
    .eq('is_published', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (category !== 'Semua') {
    query = query.eq('category', category);
  }

  const { data, error, count } = await query.returns<DbGalleryRow[]>();

  if (error || !data || (count === 0 && category === 'Semua')) {
    const filtered =
      category === 'Semua'
        ? DEFAULT_GALLERY_ITEMS
        : DEFAULT_GALLERY_ITEMS.filter((item) => item.category === category);
    return {
      items: filtered.slice(from, to + 1),
      total: filtered.length,
      page,
      pageSize,
    };
  }

  return setCached(cacheKey, {
    items: data.map(mapGalleryRow),
    total: count ?? data.length,
    page,
    pageSize,
  });
}

export async function fetchPublishedArticles(params: {
  category?: string;
  page?: number;
  pageSize?: number;
}): Promise<PaginatedResult<Article>> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, params.pageSize ?? 9));
  const category = params.category ?? 'Semua';
  const cacheKey = `articles_${category}_${page}_${pageSize}`;

  const cached = getCached<PaginatedResult<Article>>(cacheKey);
  if (cached) return cached;

  const supabase = getSupabaseClient();
  if (!supabase) {
    return { items: [], total: 0, page, pageSize };
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('articles')
    .select(
      'id, slug, title, excerpt, content, category, thumbnail_url, status, published_at, seo_title, seo_description, created_at, updated_at',
      { count: 'exact' },
    )
    .eq('status', 'published')
    .order('published_at', { ascending: false, nullsFirst: false })
    .range(from, to);

  if (category !== 'Semua') {
    query = query.eq('category', category);
  }

  const { data, error, count } = await query.returns<DbArticleRow[]>();
  if (error || !data) {
    return { items: [], total: 0, page, pageSize };
  }

  return setCached(cacheKey, {
    items: data.map(mapArticleRow),
    total: count ?? data.length,
    page,
    pageSize,
  });
}

export async function fetchPublishedArticleBySlug(slug: string): Promise<Article | null> {
  const cacheKey = `article_slug_${slug}`;
  const cached = getCached<Article | null>(cacheKey);
  if (cached !== null) return cached;

  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('articles')
    .select(
      'id, slug, title, excerpt, content, category, thumbnail_url, status, published_at, seo_title, seo_description, created_at, updated_at',
    )
    .eq('slug', slug)
    .eq('status', 'published')
    .limit(1)
    .maybeSingle<DbArticleRow>();

  if (error || !data) return null;
  return setCached(cacheKey, mapArticleRow(data));
}
