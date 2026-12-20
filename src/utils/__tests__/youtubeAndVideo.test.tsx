import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { GalleryVideo } from '../../types/content';
import { VideoPlayerModal } from '../../components/public/VideoPlayerModal';
import {
  buildYouTubeEmbedUrl,
  getYouTubeThumbnailCandidates,
  isValidYouTubeVideoId,
  parseYouTubeUrl,
} from '../youtube';
import { fetchPublishedVideos, invalidateVideoCache, validateVideoInput } from '../../services/videoService';
import * as supabaseConfig from '../../config/supabase';

// Mengizinkan React.act() tanpa peringatan pada Vitest jsdom
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const SAMPLE_ID = 'dQw4w9WgXcQ'; // 11-char ID fixture hanya untuk unit test lokal

describe('Parsing & Validasi URL YouTube', () => {
  it('mem-parsing URL watch standar', () => {
    const res = parseYouTubeUrl(`https://www.youtube.com/watch?v=${SAMPLE_ID}&feature=share`);
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.videoId).toBe(SAMPLE_ID);
      expect(res.isShort).toBe(false);
      expect(res.detectedOrientation).toBe('landscape');
      expect(res.normalizedUrl).toBe(`https://www.youtube.com/watch?v=${SAMPLE_ID}`);
      expect(res.embedUrl).toBe(
        `https://www.youtube-nocookie.com/embed/${SAMPLE_ID}?rel=0&modestbranding=1`,
      );
    }
  });

  it('mem-parsing URL singkat youtu.be', () => {
    const res = parseYouTubeUrl(`https://youtu.be/${SAMPLE_ID}?t=12`);
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.videoId).toBe(SAMPLE_ID);
      expect(res.sourceType).toBe('youtu.be');
      expect(res.normalizedUrl).toBe(`https://www.youtube.com/watch?v=${SAMPLE_ID}`);
    }
  });

  it('mem-parsing YouTube Shorts dan mendeteksi orientasi portrait', () => {
    const res = parseYouTubeUrl(`https://www.youtube.com/shorts/${SAMPLE_ID}`);
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.videoId).toBe(SAMPLE_ID);
      expect(res.isShort).toBe(true);
      expect(res.detectedOrientation).toBe('portrait');
      expect(res.normalizedUrl).toBe(`https://www.youtube.com/shorts/${SAMPLE_ID}`);
    }
  });

  it('mem-parsing URL embed dan live', () => {
    const embedRes = parseYouTubeUrl(`https://www.youtube.com/embed/${SAMPLE_ID}`);
    expect(embedRes.valid).toBe(true);
    if (embedRes.valid) expect(embedRes.sourceType).toBe('embed');

    const liveRes = parseYouTubeUrl(`https://www.youtube.com/live/${SAMPLE_ID}`);
    expect(liveRes.valid).toBe(true);
    if (liveRes.valid) expect(liveRes.sourceType).toBe('live');
  });

  it('menormalisasi tautan YouTube Studio ke URL publik (bukan URL Studio)', () => {
    const res = parseYouTubeUrl(`https://studio.youtube.com/video/${SAMPLE_ID}/edit`);
    expect(res.valid).toBe(true);
    if (res.valid) {
      expect(res.videoId).toBe(SAMPLE_ID);
      expect(res.sourceType).toBe('studio');
      expect(res.normalizedUrl).toBe(`https://www.youtube.com/watch?v=${SAMPLE_ID}`);
      expect(res.embedUrl).not.toContain('studio.youtube.com');
    }
  });

  it('menolak URL tidak valid, non-YouTube, atau ID tidak sesuai', () => {
    expect(parseYouTubeUrl('').valid).toBe(false);
    expect(parseYouTubeUrl('bukan-url').valid).toBe(false);
    expect(parseYouTubeUrl('https://vimeo.com/123456789').valid).toBe(false);
    expect(parseYouTubeUrl('https://www.youtube.com/watch?v=terlalu_pendek').valid).toBe(false);
    expect(parseYouTubeUrl(`javascript://youtube.com/watch?v=${SAMPLE_ID}`).valid).toBe(false);
    expect(isValidYouTubeVideoId(SAMPLE_ID)).toBe(true);
    expect(isValidYouTubeVideoId('bad')).toBe(false);
  });

  it('menghasilkan URL embed privacy-enhanced tanpa autoplay dan kandidat thumbnail bertingkat', () => {
    const embed = buildYouTubeEmbedUrl(SAMPLE_ID);
    expect(embed).toContain('https://www.youtube-nocookie.com/embed/');
    expect(embed).not.toContain('autoplay=1');

    const thumbs = getYouTubeThumbnailCandidates(SAMPLE_ID);
    expect(thumbs[0]).toContain('maxresdefault.jpg');
    expect(thumbs.some((u) => u.includes('hqdefault.jpg'))).toBe(true);
  });
});

describe('Validasi & Retrieval Video Service', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    invalidateVideoCache();
  });

  it('memvalidasi input admin video (valid, judul kosong, URL salah, thumbnail berbahaya)', () => {
    const valid = validateVideoInput({
      youtubeUrl: `https://www.youtube.com/shorts/${SAMPLE_ID}`,
      title: 'Test Dokumentasi Shorts',
      category: 'PAUD Al-Muhzam',
      displayOrder: 1,
      isPublished: false,
    });
    expect(valid.valid).toBe(true);
    if (valid.valid) {
      expect(valid.normalized.orientation).toBe('portrait');
      expect(valid.normalized.youtube_video_id).toBe(SAMPLE_ID);
    }

    expect(
      validateVideoInput({
        youtubeUrl: `https://youtu.be/${SAMPLE_ID}`,
        title: '   ',
        category: 'Kegiatan ALC',
        displayOrder: 1,
        isPublished: true,
      }).valid,
    ).toBe(false);

    expect(
      validateVideoInput({
        youtubeUrl: 'https://example.com/video',
        title: 'Salah domain',
        category: 'Kegiatan ALC',
        displayOrder: 1,
        isPublished: true,
      }).valid,
    ).toBe(false);

    expect(
      validateVideoInput({
        youtubeUrl: `https://youtu.be/${SAMPLE_ID}`,
        title: 'Thumbnail bahaya',
        category: 'Kegiatan ALC',
        thumbnailUrl: 'javascript:alert(1)',
        displayOrder: 1,
        isPublished: true,
      }).valid,
    ).toBe(false);
  });

  it('mengembalikan hasil kosong aman saat Supabase belum dikonfigurasi', async () => {
    vi.spyOn(supabaseConfig, 'getSupabaseClient').mockReturnValue(null);
    const res = await fetchPublishedVideos({ page: 1, pageSize: 12 });
    expect(res.items).toEqual([]);
    expect(res.total).toBe(0);
  });

  it('memfilter is_published=true saat mengambil video publik dari Supabase', async () => {
    const eqSpy = vi.fn().mockReturnThis();
    const chain = {
      select: vi.fn().mockReturnThis(),
      eq: eqSpy,
      order: vi.fn().mockReturnThis(),
      range: vi.fn().mockReturnThis(),
      returns: vi.fn().mockResolvedValue({
        data: [
          {
            id: 'vid-1',
            youtube_video_id: SAMPLE_ID,
            youtube_url: `https://www.youtube.com/watch?v=${SAMPLE_ID}`,
            title: 'Contoh Video Terbit',
            description: 'Uji lokal',
            category: 'Kegiatan ALC',
            thumbnail_url: null,
            orientation: 'landscape',
            duration_label: '01:20',
            display_order: 1,
            is_published: true,
            created_at: '2026-12-20T00:00:00Z',
            updated_at: '2026-12-20T00:00:00Z',
          },
        ],
        error: null,
        count: 1,
      }),
    };

    vi.spyOn(supabaseConfig, 'getSupabaseClient').mockReturnValue({
      from: vi.fn().mockReturnValue(chain),
    } as never);

    const res = await fetchPublishedVideos({ category: 'Kegiatan ALC', page: 1, pageSize: 6 });
    expect(eqSpy).toHaveBeenCalledWith('is_published', true);
    expect(eqSpy).toHaveBeenCalledWith('category', 'Kegiatan ALC');
    expect(res.items).toHaveLength(1);
    expect(res.items[0]?.title).toBe('Contoh Video Terbit');
  });
});

describe('VideoPlayerModal', () => {
  const sampleVideo: GalleryVideo = {
    id: 'vid-test',
    youtubeVideoId: SAMPLE_ID,
    youtubeUrl: `https://www.youtube.com/shorts/${SAMPLE_ID}`,
    title: 'Uji Shorts Modal',
    description: 'Deskripsi uji',
    category: 'PAUD Al-Muhzam',
    thumbnailUrl: null,
    orientation: 'portrait',
    durationLabel: '00:45',
    displayOrder: 1,
    isPublished: true,
  };

  it('merender iframe privacy-enhanced portrait, mengunci scroll, menutup dengan Escape, dan menghapus iframe saat ditutup', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    const onClose = vi.fn();
    document.body.style.overflow = 'auto';

    act(() => {
      root.render(<VideoPlayerModal video={sampleVideo} onClose={onClose} />);
    });

    const iframe = container.querySelector('iframe');
    expect(iframe).not.toBeNull();
    expect(iframe?.getAttribute('src')).toBe(
      `https://www.youtube-nocookie.com/embed/${SAMPLE_ID}?rel=0&modestbranding=1`,
    );
    expect(container.innerHTML).toContain('aspect-[9/16]');
    expect(document.body.style.overflow).toBe('hidden');

    // Simulasi tombol Escape
    act(() => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);

    // Saat modal ditutup (video = null), iframe dilepas dan scroll dipulihkan
    act(() => {
      root.render(<VideoPlayerModal video={null} onClose={onClose} />);
    });
    expect(container.querySelector('iframe')).toBeNull();
    expect(document.body.style.overflow).toBe('auto');

    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('merender pemain landscape (aspect-video) untuk video horizontal', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    act(() => {
      root.render(
        <VideoPlayerModal
          video={{ ...sampleVideo, orientation: 'landscape' }}
          onClose={() => {}}
        />,
      );
    });

    expect(container.innerHTML).toContain('aspect-video');

    act(() => {
      root.unmount();
    });
    container.remove();
  });
});
