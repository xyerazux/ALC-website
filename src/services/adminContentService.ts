import { getSupabaseClient } from '../config/supabase';
import type {
  AdminStats,
  Article,
  ContactInfo,
  EducationUnit,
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
import { slugify } from '../utils/format';
import { formatAndSanitizeArticleBody, validateImageFile } from '../utils/sanitize';
import { invalidatePublicCache } from './publicContentService';

function requireClient() {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Koneksi backend Supabase belum dikonfigurasi.');
  }
  return client;
}

const STORAGE_BUCKET = 'alc-media';

export async function uploadMediaImage(
  file: File,
  folder: 'galeri' | 'pengajar' | 'artikel' | 'unit' | 'video',
): Promise<string> {
  const validation = await validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error ?? 'File gambar tidak valid.');
  }

  const supabase = requireClient();
  const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
  const baseName = slugify(file.name.replace(/\.[^.]+$/, '')) || 'gambar';
  const safePath = `${folder}/${Date.now()}-${baseName}.${ext}`;

  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(safePath, file, {
    cacheControl: '604800',
    upsert: false,
    contentType: file.type,
  });

  if (error) {
    throw new Error('Gagal mengunggah gambar. Pastikan bucket penyimpanan sudah aktif.');
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(safePath);
  return data.publicUrl;
}

export async function fetchAdminStats(): Promise<AdminStats> {
  const supabase = requireClient();

  const [publishedRes, draftRes, galleryRes, videosRes, teachersRes] = await Promise.all([
    supabase.from('articles').select('id', { count: 'exact', head: true }).eq('status', 'published'),
    supabase.from('articles').select('id', { count: 'exact', head: true }).eq('status', 'draft'),
    supabase.from('gallery_items').select('id', { count: 'exact', head: true }),
    supabase.from('gallery_videos').select('id', { count: 'exact', head: true }),
    supabase.from('teachers').select('id', { count: 'exact', head: true }),
  ]);

  return {
    publishedArticles: publishedRes.count ?? 0,
    draftArticles: draftRes.count ?? 0,
    galleryItems: galleryRes.count ?? 0,
    galleryVideos: videosRes.error ? 0 : (videosRes.count ?? 0),
    teachersCount: teachersRes.count ?? 0,
  };
}

export async function saveSiteProfile(profile: SiteProfile): Promise<void> {
  const supabase = requireClient();
  const payload = {
    institution_name: profile.institutionName.trim(),
    abbreviation: profile.abbreviation.trim(),
    field: profile.field.trim(),
    founded_year: profile.foundedYear.trim(),
    hero_title: profile.heroTitle.trim(),
    hero_subtitle: profile.heroSubtitle.trim(),
    short_intro: profile.shortIntro.trim(),
    full_profile: profile.fullProfile.map((p) => p.trim()).filter(Boolean),
    history_summary: profile.historySummary.map((p) => p.trim()).filter(Boolean),
    vision: profile.vision.trim(),
    missions: profile.missions.map((m) => m.trim()).filter(Boolean),
    values_and_strengths: profile.valuesAndStrengths.map((v) => v.trim()).filter(Boolean),
    location_relationship_note: profile.locationRelationshipNote.trim(),
  };

  const { data: existing } = await supabase
    .from('site_profile')
    .select('id')
    .limit(1)
    .maybeSingle<{ id: string }>();

  const { error } = existing
    ? await supabase.from('site_profile').update(payload).eq('id', existing.id)
    : await supabase.from('site_profile').insert(payload);

  if (error) {
    throw new Error('Gagal menyimpan profil lembaga.');
  }
  invalidatePublicCache();
}

export async function saveEducationUnit(unit: EducationUnit): Promise<void> {
  const supabase = requireClient();
  const payload = {
    slug: unit.slug,
    name: unit.name.trim(),
    subtitle: unit.subtitle.trim(),
    badge_text: unit.badgeText.trim(),
    age_or_audience: unit.ageOrAudience.trim(),
    short_description: unit.shortDescription.trim(),
    full_description: unit.fullDescription.map((p) => p.trim()).filter(Boolean),
    highlights: unit.highlights
      .map((h) => ({ title: h.title.trim(), description: h.description.trim() }))
      .filter((h) => h.title && h.description),
    activities: unit.activities.map((a) => a.trim()).filter(Boolean),
    methodology_note: unit.methodologyNote.trim(),
    primary_color: unit.primaryColor,
    featured_image_url: unit.featuredImageUrl.trim(),
    featured_image_alt: unit.featuredImageAlt.trim(),
    sort_order: unit.sortOrder,
  };

  const { data: existing } = await supabase
    .from('education_units')
    .select('id')
    .eq('slug', unit.slug)
    .limit(1)
    .maybeSingle<{ id: string }>();

  const { error } = existing
    ? await supabase.from('education_units').update(payload).eq('id', existing.id)
    : await supabase.from('education_units').insert(payload);

  if (error) {
    throw new Error('Gagal menyimpan informasi unit pendidikan.');
  }
  invalidatePublicCache();
}

export async function fetchAllTeachersAdmin(): Promise<TeacherProfile[]> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('teachers')
    .select(
      'id, full_name, role_title, unit_scope, education_or_certification, short_bio, photo_url, is_published, sort_order, created_at',
    )
    .order('sort_order', { ascending: true })
    .returns<DbTeacherRow[]>();

  if (error) throw new Error('Gagal memuat daftar pengajar.');
  return (data ?? []).map((row) => ({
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
  }));
}

export async function upsertTeacherAdmin(
  teacher: Omit<TeacherProfile, 'id' | 'createdAt'> & { id?: string },
): Promise<void> {
  const supabase = requireClient();
  const payload = {
    full_name: teacher.fullName.trim(),
    role_title: teacher.roleTitle.trim(),
    unit_scope: teacher.unitScope,
    education_or_certification: teacher.educationOrCertification.trim(),
    short_bio: teacher.shortBio.trim(),
    photo_url: teacher.photoUrl?.trim() || null,
    is_published: teacher.isPublished,
    sort_order: teacher.sortOrder,
  };

  const { error } = teacher.id
    ? await supabase.from('teachers').update(payload).eq('id', teacher.id)
    : await supabase.from('teachers').insert(payload);

  if (error) throw new Error('Gagal menyimpan data pengajar.');
  invalidatePublicCache();
}

export async function deleteTeacherAdmin(id: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('teachers').delete().eq('id', id);
  if (error) throw new Error('Gagal menghapus data pengajar.');
  invalidatePublicCache();
}

export async function fetchAllGalleryAdmin(): Promise<GalleryItem[]> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('gallery_items')
    .select(
      'id, title, caption, category, image_url, webp_url, width, height, is_featured_home, is_published, sort_order, created_at',
    )
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })
    .returns<DbGalleryRow[]>();

  if (error) throw new Error('Gagal memuat daftar galeri.');
  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    caption: row.caption,
    category: row.category,
    imageUrl: row.image_url,
    webpUrl: row.webp_url ?? undefined,
    width: row.width,
    height: row.height,
    isFeaturedHome: row.is_featured_home,
    isPublished: row.is_published,
    sortOrder: row.sort_order,
    createdAt: row.created_at,
  }));
}

export async function upsertGalleryItemAdmin(
  item: Omit<GalleryItem, 'id' | 'createdAt'> & { id?: string },
): Promise<void> {
  const supabase = requireClient();
  const payload = {
    title: item.title.trim(),
    caption: item.caption.trim(),
    category: item.category,
    image_url: item.imageUrl.trim(),
    webp_url: item.webpUrl?.trim() || null,
    width: item.width || 1200,
    height: item.height || 900,
    is_featured_home: item.isFeaturedHome,
    is_published: item.isPublished,
    sort_order: item.sortOrder,
  };

  const { error } = item.id
    ? await supabase.from('gallery_items').update(payload).eq('id', item.id)
    : await supabase.from('gallery_items').insert(payload);

  if (error) throw new Error('Gagal menyimpan dokumentasi galeri.');
  invalidatePublicCache();
}

export async function deleteGalleryItemAdmin(id: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('gallery_items').delete().eq('id', id);
  if (error) throw new Error('Gagal menghapus dokumentasi galeri.');
  invalidatePublicCache();
}

export async function fetchAllArticlesAdmin(): Promise<Article[]> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('articles')
    .select(
      'id, slug, title, excerpt, content, category, thumbnail_url, status, published_at, seo_title, seo_description, created_at, updated_at',
    )
    .order('updated_at', { ascending: false })
    .returns<DbArticleRow[]>();

  if (error) throw new Error('Gagal memuat daftar artikel.');
  return (data ?? []).map((row) => ({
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
  }));
}

export async function upsertArticleAdmin(article: {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: Article['category'];
  thumbnailUrl: string | null;
  status: 'draft' | 'published';
  seoTitle?: string | null;
  seoDescription?: string | null;
}): Promise<void> {
  const supabase = requireClient();
  const cleanSlug = slugify(article.slug || article.title);
  if (!cleanSlug) {
    throw new Error('Judul atau slug artikel tidak valid.');
  }

  const sanitizedBody = formatAndSanitizeArticleBody(article.content);
  const payload = {
    slug: cleanSlug,
    title: article.title.trim(),
    excerpt: article.excerpt.trim(),
    content: sanitizedBody,
    category: article.category,
    thumbnail_url: article.thumbnailUrl?.trim() || null,
    status: article.status,
    published_at: article.status === 'published' ? new Date().toISOString() : null,
    seo_title: article.seoTitle?.trim() || null,
    seo_description: article.seoDescription?.trim() || null,
  };

  const { error } = article.id
    ? await supabase.from('articles').update(payload).eq('id', article.id)
    : await supabase.from('articles').insert(payload);

  if (error) {
    throw new Error('Gagal menyimpan artikel. Pastikan slug belum digunakan artikel lain.');
  }
  invalidatePublicCache();
}

export async function deleteArticleAdmin(id: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('articles').delete().eq('id', id);
  if (error) throw new Error('Gagal menghapus artikel.');
  invalidatePublicCache();
}

export async function saveContactInfoAdmin(contact: ContactInfo): Promise<void> {
  const supabase = requireClient();
  const payload = {
    address: contact.address.trim(),
    whatsapp_display: contact.whatsappDisplay.trim(),
    whatsapp_number: contact.whatsappNumber.replace(/\D/g, ''),
    email: contact.email.trim(),
    instagram_handle: contact.instagramHandle.trim(),
    instagram_url: contact.instagramUrl.trim(),
    google_maps_embed_url: contact.googleMapsEmbedUrl?.trim() || null,
    google_maps_direct_url: contact.googleMapsDirectUrl.trim(),
    footer_notice: contact.footerNotice.trim(),
  };

  const { data: existing } = await supabase
    .from('contact_info')
    .select('id')
    .limit(1)
    .maybeSingle<{ id: string }>();

  const { error } = existing
    ? await supabase.from('contact_info').update(payload).eq('id', existing.id)
    : await supabase.from('contact_info').insert(payload);

  if (error) throw new Error('Gagal menyimpan informasi kontak.');
  invalidatePublicCache();
}

export async function fetchRawProfileForAdmin(): Promise<DbSiteProfileRow | null> {
  const supabase = requireClient();
  const { data } = await supabase.from('site_profile').select('*').limit(1).maybeSingle<DbSiteProfileRow>();
  return data ?? null;
}

export async function fetchRawUnitsForAdmin(): Promise<DbEducationUnitRow[]> {
  const supabase = requireClient();
  const { data } = await supabase
    .from('education_units')
    .select('*')
    .order('sort_order', { ascending: true })
    .returns<DbEducationUnitRow[]>();
  return data ?? [];
}

export async function fetchRawContactForAdmin(): Promise<DbContactRow | null> {
  const supabase = requireClient();
  const { data } = await supabase.from('contact_info').select('*').limit(1).maybeSingle<DbContactRow>();
  return data ?? null;
}
