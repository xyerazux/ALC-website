import { getSupabaseClient } from '../config/supabase';
import type { GalleryVideo, VideoCategory, VideoOrientation } from '../types/content';
import type { DbGalleryVideoRow } from '../types/database';
import { isSafeUrl } from '../utils/sanitize';
import { parseYouTubeUrl, VIDEO_CATEGORIES } from '../utils/youtube';

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

export interface PaginatedVideosResult {
  items: GalleryVideo[];
  total: number;
  page: number;
  pageSize: number;
}

const CACHE_TTL_MS = 60_000;
const videoCache = new Map<string, CacheEntry<unknown>>();

function getCached<T>(key: string): T | null {
  const entry = videoCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    videoCache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCached<T>(key: string, data: T): T {
  videoCache.set(key, {
    data,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
  return data;
}

export function invalidateVideoCache(): void {
  videoCache.clear();
}

function mapVideoRow(row: DbGalleryVideoRow): GalleryVideo {
  return {
    id: row.id,
    youtubeVideoId: row.youtube_video_id,
    youtubeUrl: row.youtube_url,
    title: row.title,
    description: row.description,
    category: row.category,
    thumbnailUrl: row.thumbnail_url,
    orientation: row.orientation,
    durationLabel: row.duration_label,
    displayOrder: row.display_order,
    isPublished: row.is_published,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function requireClient() {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error('Koneksi backend Supabase belum dikonfigurasi.');
  }
  return client;
}

const VIDEO_SELECT_COLUMNS =
  'id, youtube_video_id, youtube_url, title, description, category, thumbnail_url, orientation, duration_label, display_order, is_published, created_at, updated_at';

export async function fetchPublishedVideos(params: {
  category?: VideoCategory | 'Semua';
  page?: number;
  pageSize?: number;
}): Promise<PaginatedVideosResult> {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(24, Math.max(1, params.pageSize ?? 12));
  const category = params.category ?? 'Semua';
  const cacheKey = `videos_${category}_${page}_${pageSize}`;

  const cached = getCached<PaginatedVideosResult>(cacheKey);
  if (cached) return cached;

  const supabase = getSupabaseClient();
  if (!supabase) {
    return { items: [], total: 0, page, pageSize };
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('gallery_videos')
    .select(VIDEO_SELECT_COLUMNS, { count: 'exact' })
    .eq('is_published', true)
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (category !== 'Semua') {
    query = query.eq('category', category);
  }

  const { data, error, count } = await query.returns<DbGalleryVideoRow[]>();
  if (error || !data) {
    return { items: [], total: 0, page, pageSize };
  }

  return setCached(cacheKey, {
    items: data.map(mapVideoRow),
    total: count ?? data.length,
    page,
    pageSize,
  });
}

export async function fetchRecentPublishedVideos(limit = 3): Promise<GalleryVideo[]> {
  const safeLimit = Math.min(6, Math.max(1, limit));
  const cacheKey = `videos_recent_${safeLimit}`;
  const cached = getCached<GalleryVideo[]>(cacheKey);
  if (cached) return cached;

  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('gallery_videos')
    .select(VIDEO_SELECT_COLUMNS)
    .eq('is_published', true)
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false })
    .limit(safeLimit)
    .returns<DbGalleryVideoRow[]>();

  if (error || !data) return [];
  return setCached(cacheKey, data.map(mapVideoRow));
}

export interface VideoInputPayload {
  id?: string;
  youtubeUrl: string;
  title: string;
  description?: string | null;
  category: VideoCategory;
  thumbnailUrl?: string | null;
  orientation?: VideoOrientation;
  durationLabel?: string | null;
  displayOrder: number;
  isPublished: boolean;
}

export interface VideoValidationSuccess {
  valid: true;
  normalized: {
    youtube_video_id: string;
    youtube_url: string;
    title: string;
    description: string | null;
    category: VideoCategory;
    thumbnail_url: string | null;
    orientation: VideoOrientation;
    duration_label: string | null;
    display_order: number;
    is_published: boolean;
  };
}

export interface VideoValidationError {
  valid: false;
  error: string;
}

export function validateVideoInput(
  input: VideoInputPayload,
): VideoValidationSuccess | VideoValidationError {
  const parsed = parseYouTubeUrl(input.youtubeUrl);
  if (!parsed.valid) {
    return { valid: false, error: parsed.error };
  }

  const title = input.title.trim();
  if (!title) {
    return { valid: false, error: 'Judul video wajib diisi.' };
  }
  if (title.length > 160) {
    return { valid: false, error: 'Judul video maksimal 160 karakter.' };
  }

  if (!VIDEO_CATEGORIES.includes(input.category)) {
    return { valid: false, error: 'Kategori video tidak valid.' };
  }

  const thumbnailUrl = input.thumbnailUrl?.trim() || null;
  if (thumbnailUrl && !isSafeUrl(thumbnailUrl)) {
    return { valid: false, error: 'URL thumbnail kustom tidak valid.' };
  }

  const orientation: VideoOrientation =
    input.orientation === 'portrait' || input.orientation === 'landscape'
      ? input.orientation
      : parsed.detectedOrientation;

  const durationLabel = input.durationLabel?.trim() || null;
  if (durationLabel && durationLabel.length > 16) {
    return { valid: false, error: 'Label durasi maksimal 16 karakter (contoh: 02:35).' };
  }

  const description = input.description?.trim() || null;
  const displayOrder = Number.isFinite(input.displayOrder)
    ? Math.max(1, Math.floor(input.displayOrder))
    : 1;

  return {
    valid: true,
    normalized: {
      youtube_video_id: parsed.videoId,
      youtube_url: parsed.normalizedUrl,
      title,
      description,
      category: input.category,
      thumbnail_url: thumbnailUrl,
      orientation,
      duration_label: durationLabel,
      display_order: displayOrder,
      is_published: Boolean(input.isPublished),
    },
  };
}

export async function fetchAllVideosAdmin(): Promise<GalleryVideo[]> {
  const supabase = requireClient();
  const { data, error } = await supabase
    .from('gallery_videos')
    .select(VIDEO_SELECT_COLUMNS)
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false })
    .returns<DbGalleryVideoRow[]>();

  if (error) {
    throw new Error(
      'Gagal memuat daftar video. Pastikan migrasi database 002_gallery_videos.sql sudah dijalankan di Supabase.',
    );
  }
  return (data ?? []).map(mapVideoRow);
}

export async function upsertVideoAdmin(input: VideoInputPayload): Promise<void> {
  const validation = validateVideoInput(input);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const supabase = requireClient();
  const payload = validation.normalized;

  const { error } = input.id
    ? await supabase.from('gallery_videos').update(payload).eq('id', input.id)
    : await supabase.from('gallery_videos').insert(payload);

  if (error) {
    if (error.code === '23505') {
      throw new Error('Video YouTube dengan ID yang sama sudah terdaftar di galeri.');
    }
    throw new Error(
      'Gagal menyimpan data video. Pastikan migrasi 002_gallery_videos.sql sudah dijalankan dan akun Anda memiliki akses admin.',
    );
  }
  invalidateVideoCache();
}

export async function toggleVideoPublishAdmin(id: string, isPublished: boolean): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase
    .from('gallery_videos')
    .update({ is_published: isPublished })
    .eq('id', id);

  if (error) {
    throw new Error('Gagal memperbarui status publikasi video.');
  }
  invalidateVideoCache();
}

export async function deleteVideoAdmin(id: string): Promise<void> {
  const supabase = requireClient();
  const { error } = await supabase.from('gallery_videos').delete().eq('id', id);

  if (error) {
    throw new Error('Gagal menghapus video dokumentasi.');
  }
  invalidateVideoCache();
}
