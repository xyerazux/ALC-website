import type { VideoCategory, VideoOrientation } from '../types/content';

export const VIDEO_CATEGORIES: VideoCategory[] = [
  'Kegiatan ALC',
  'PAUD Al-Muhzam',
  'Rumah Qur\'an',
  'Majelis Taklim',
  'Kegiatan Guru',
  'Lainnya',
];

const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

const SUPPORTED_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'www.youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
  'studio.youtube.com',
]);

export interface ParsedYouTubeVideo {
  valid: true;
  videoId: string;
  normalizedUrl: string;
  embedUrl: string;
  isShort: boolean;
  detectedOrientation: VideoOrientation;
  sourceType: 'watch' | 'short' | 'embed' | 'live' | 'youtu.be' | 'studio';
}

export interface ParsedYouTubeError {
  valid: false;
  error: string;
}

export type ParseYouTubeResult = ParsedYouTubeVideo | ParsedYouTubeError;

export function isValidYouTubeVideoId(id: string): boolean {
  return YOUTUBE_ID_REGEX.test(id.trim());
}

/**
 * Membangun URL embed YouTube privacy-enhanced tanpa autoplay.
 */
export function buildYouTubeEmbedUrl(videoId: string): string {
  const safeId = encodeURIComponent(videoId.trim());
  return `https://www.youtube-nocookie.com/embed/${safeId}?rel=0&modestbranding=1`;
}

/**
 * Daftar kandidat thumbnail YouTube dari resolusi tertinggi ke terendah untuk fallback otomatis.
 */
export function getYouTubeThumbnailCandidates(videoId: string): string[] {
  const safeId = encodeURIComponent(videoId.trim());
  return [
    `https://i.ytimg.com/vi/${safeId}/maxresdefault.jpg`,
    `https://i.ytimg.com/vi/${safeId}/sddefault.jpg`,
    `https://i.ytimg.com/vi/${safeId}/hqdefault.jpg`,
    `https://i.ytimg.com/vi/${safeId}/mqdefault.jpg`,
  ];
}

/**
 * Membangun URL publik YouTube yang aman berdasarkan ID video dan orientasi.
 */
export function buildNormalizedYouTubeUrl(videoId: string, isShort = false): string {
  const safeId = encodeURIComponent(videoId.trim());
  return isShort
    ? `https://www.youtube.com/shorts/${safeId}`
    : `https://www.youtube.com/watch?v=${safeId}`;
}

/**
 * Mem-parsing dan memvalidasi berbagai format tautan YouTube:
 * - youtube.com/watch?v=VIDEO_ID
 * - m.youtube.com/watch?v=VIDEO_ID
 * - youtu.be/VIDEO_ID
 * - youtube.com/shorts/VIDEO_ID
 * - youtube.com/embed/VIDEO_ID & youtube-nocookie.com/embed/VIDEO_ID
 * - youtube.com/live/VIDEO_ID
 * - studio.youtube.com/video/VIDEO_ID/edit (dinormalisasi ke URL publik, tidak dipakai sebagai iframe)
 */
export function parseYouTubeUrl(rawUrl: string): ParseYouTubeResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, error: 'Tautan YouTube wajib diisi.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      valid: false,
      error: 'Format tautan tidak valid. Pastikan diawali dengan https://',
    };
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return {
      valid: false,
      error: 'Tautan harus menggunakan protokol http:// atau https://.',
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (!SUPPORTED_HOSTS.has(host)) {
    return {
      valid: false,
      error: 'Tautan harus berasal dari domain resmi YouTube (youtube.com, youtu.be, atau studio.youtube.com).',
    };
  }

  const segments = parsed.pathname.split('/').filter(Boolean);
  let videoId = '';
  let isShort = false;
  let sourceType: ParsedYouTubeVideo['sourceType'] = 'watch';

  if (host === 'youtu.be' || host === 'www.youtu.be') {
    videoId = segments[0] ?? '';
    sourceType = 'youtu.be';
  } else if (host === 'studio.youtube.com') {
    // Format: /video/VIDEO_ID/...
    if (segments[0] === 'video' && segments[1]) {
      videoId = segments[1];
      sourceType = 'studio';
    }
  } else if (segments[0] === 'watch') {
    videoId = parsed.searchParams.get('v') ?? '';
    sourceType = 'watch';
  } else if (segments[0] === 'shorts' && segments[1]) {
    videoId = segments[1];
    isShort = true;
    sourceType = 'short';
  } else if (segments[0] === 'embed' && segments[1]) {
    videoId = segments[1];
    sourceType = 'embed';
  } else if (segments[0] === 'live' && segments[1]) {
    videoId = segments[1];
    sourceType = 'live';
  }

  if (!isValidYouTubeVideoId(videoId)) {
    return {
      valid: false,
      error:
        'ID video YouTube tidak ditemukan atau tidak valid. Gunakan tautan watch, youtu.be, shorts, embed, live, atau Studio yang valid.',
    };
  }

  return {
    valid: true,
    videoId,
    normalizedUrl: buildNormalizedYouTubeUrl(videoId, isShort),
    embedUrl: buildYouTubeEmbedUrl(videoId),
    isShort,
    detectedOrientation: isShort ? 'portrait' : 'landscape',
    sourceType,
  };
}
