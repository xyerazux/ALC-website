import { useEffect, useMemo, useState } from 'react';
import { Camera, Film, LayoutGrid } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { fetchPublishedGallery } from '../../services/publicContentService';
import { fetchPublishedVideos } from '../../services/videoService';
import type { GalleryCategory, GalleryItem, GalleryVideo, VideoCategory } from '../../types/content';
import { VIDEO_CATEGORIES } from '../../utils/youtube';
import { EmptyState } from '../../components/common/EmptyState';
import { PageHeader } from '../../components/common/PageHeader';
import { GalleryLightbox } from '../../components/public/GalleryLightbox';
import { GalleryThumbCard } from '../../components/public/GalleryThumbCard';
import { VideoPlayerModal } from '../../components/public/VideoPlayerModal';
import { VideoThumbnailCard } from '../../components/public/VideoThumbnailCard';

type MediaTab = 'semua' | 'foto' | 'video';

const PHOTO_CATEGORIES: Array<GalleryCategory | 'Semua'> = [
  'Semua',
  'Bangunan',
  'Fasilitas',
  'PAUD Al-Muhzam',
  'Rumah Qur\'an Al-Muhzam',
  'Majelis Taklim & Keagamaan',
  'Kegiatan Masyarakat',
];

const VIDEO_FILTER_CATEGORIES: Array<VideoCategory | 'Semua'> = ['Semua', ...VIDEO_CATEGORIES];

const PAGE_SIZE = 12;

type MixedGalleryEntry =
  | { kind: 'photo'; key: string; sortOrder: number; createdAt: string; item: GalleryItem; photoIndex: number }
  | { kind: 'video'; key: string; sortOrder: number; createdAt: string; video: GalleryVideo };

function parseInitialTab(param: string | null): MediaTab {
  if (param === 'foto' || param === 'video') return param;
  return 'semua';
}

export function GalleryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mediaTab, setMediaTab] = useState<MediaTab>(() =>
    parseInitialTab(searchParams.get('jenis')),
  );

  // State foto (mempertahankan kategori, pagination, dan lightbox lama)
  const [selectedPhotoCategory, setSelectedPhotoCategory] = useState<GalleryCategory | 'Semua'>('Semua');
  const [photoPage, setPhotoPage] = useState(1);
  const [photos, setPhotos] = useState<GalleryItem[]>([]);
  const [photoTotal, setPhotoTotal] = useState(0);
  const [photosLoading, setPhotosLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // State video
  const [selectedVideoCategory, setSelectedVideoCategory] = useState<VideoCategory | 'Semua'>('Semua');
  const [videoPage, setVideoPage] = useState(1);
  const [videos, setVideos] = useState<GalleryVideo[]>([]);
  const [videoTotal, setVideoTotal] = useState(0);
  const [videosLoading, setVideosLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState<GalleryVideo | null>(null);

  useDocumentHead({
    title: 'Kegiatan dan Galeri — Al-Muhzam Learning Center (ALC)',
    description:
      'Dokumentasi foto dan video kegiatan, bangunan, fasilitas ruang belajar PAUD Al-Muhzam, dan Rumah Qur\'an Al-Muhzam.',
    path: '/galeri',
  });

  // Sinkronisasi apabila navigasi berasal dari ?jenis=video atau ?jenis=foto
  useEffect(() => {
    const tabParam = parseInitialTab(searchParams.get('jenis'));
    setMediaTab(tabParam);
  }, [searchParams]);

  // Muat foto ketika tab Semua atau Foto aktif
  useEffect(() => {
    if (mediaTab === 'video') return;
    let active = true;
    setPhotosLoading(true);
    const category = mediaTab === 'semua' ? 'Semua' : selectedPhotoCategory;
    const page = mediaTab === 'semua' ? 1 : photoPage;
    fetchPublishedGallery({ category, page, pageSize: PAGE_SIZE })
      .then((res) => {
        if (!active) return;
        setPhotos(res.items);
        setPhotoTotal(res.total);
      })
      .finally(() => {
        if (active) setPhotosLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mediaTab, selectedPhotoCategory, photoPage]);

  // Muat video ketika tab Semua atau Video aktif
  useEffect(() => {
    if (mediaTab === 'foto') return;
    let active = true;
    setVideosLoading(true);
    const category = mediaTab === 'semua' ? 'Semua' : selectedVideoCategory;
    const page = mediaTab === 'semua' ? 1 : videoPage;
    fetchPublishedVideos({ category, page, pageSize: PAGE_SIZE })
      .then((res) => {
        if (!active) return;
        setVideos(res.items);
        setVideoTotal(res.total);
      })
      .finally(() => {
        if (active) setVideosLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mediaTab, selectedVideoCategory, videoPage]);

  const mixedEntries = useMemo<MixedGalleryEntry[]>(() => {
    const photoEntries: MixedGalleryEntry[] = photos.map((item, idx) => ({
      kind: 'photo',
      key: `photo-${item.id}`,
      sortOrder: item.sortOrder,
      createdAt: item.createdAt ?? '',
      item,
      photoIndex: idx,
    }));
    const videoEntries: MixedGalleryEntry[] = videos.map((video) => ({
      kind: 'video',
      key: `video-${video.id}`,
      sortOrder: video.displayOrder,
      createdAt: video.createdAt ?? '',
      video,
    }));

    return [...videoEntries, ...photoEntries].sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [photos, videos]);

  function handleTabChange(nextTab: MediaTab) {
    setMediaTab(nextTab);
    setLightboxIndex(null);
    setActiveVideo(null);
    if (nextTab === 'semua') {
      setSearchParams({});
    } else {
      setSearchParams({ jenis: nextTab });
    }
  }

  const totalPhotoPages = Math.max(1, Math.ceil(photoTotal / PAGE_SIZE));
  const totalVideoPages = Math.max(1, Math.ceil(videoTotal / PAGE_SIZE));

  const isLoadingCurrent =
    mediaTab === 'semua'
      ? photosLoading || videosLoading
      : mediaTab === 'foto'
        ? photosLoading
        : videosLoading;

  return (
    <>
      <PageHeader
        eyebrow="Dokumentasi Visual"
        title="Kegiatan dan Galeri ALC"
        description="Dokumentasi resmi foto dan video kegiatan, bangunan, ruang kelas, serta fasilitas di lingkungan Al-Muhzam Learning Center."
        accentColor="teal"
      >
        {/* Tab Filter Utama: Semua / Foto / Video */}
        <div
          className="inline-flex flex-wrap gap-2 rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-1.5"
          role="tablist"
          aria-label="Filter jenis dokumentasi"
        >
          {(
            [
              { id: 'semua', label: 'Semua', icon: LayoutGrid },
              { id: 'foto', label: 'Foto', icon: Camera },
              { id: 'video', label: 'Video', icon: Film },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = mediaTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleTabChange(tab.id)}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? 'bg-[var(--alc-navy)] text-white shadow-xs'
                    : 'text-[var(--alc-ink-muted)] hover:bg-[var(--alc-warm)] hover:text-[var(--alc-navy)]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Sub-filter kategori untuk Foto */}
        {mediaTab === 'foto' && (
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter kategori foto">
            {PHOTO_CATEGORIES.map((category) => {
              const active = selectedPhotoCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setSelectedPhotoCategory(category);
                    setPhotoPage(1);
                    setLightboxIndex(null);
                  }}
                  aria-pressed={active}
                  className={`min-h-[38px] rounded-[var(--radius-sm)] px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'bg-[var(--alc-teal)] text-white'
                      : 'border border-[var(--alc-border)] bg-white text-[var(--alc-ink-muted)] hover:border-[var(--alc-teal)] hover:text-[var(--alc-navy)]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}

        {/* Sub-filter kategori untuk Video */}
        {mediaTab === 'video' && (
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter kategori video">
            {VIDEO_FILTER_CATEGORIES.map((category) => {
              const active = selectedVideoCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setSelectedVideoCategory(category);
                    setVideoPage(1);
                    setActiveVideo(null);
                  }}
                  aria-pressed={active}
                  className={`min-h-[38px] rounded-[var(--radius-sm)] px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'bg-[var(--alc-teal)] text-white'
                      : 'border border-[var(--alc-border)] bg-white text-[var(--alc-ink-muted)] hover:border-[var(--alc-teal)] hover:text-[var(--alc-navy)]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        )}
      </PageHeader>

      <section className="bg-white py-10 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {isLoadingCurrent ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-[var(--alc-offwhite)]"
                >
                  <div
                    className={`${
                      mediaTab === 'foto' ? 'aspect-[4/3]' : 'aspect-video'
                    } w-full animate-pulse bg-[var(--alc-warm)]`}
                  />
                  <div className="space-y-2 p-4">
                    <div className="h-3 w-20 animate-pulse rounded bg-[var(--alc-warm)]" />
                    <div className="h-4 w-3/4 animate-pulse rounded bg-[var(--alc-warm)]" />
                  </div>
                </div>
              ))}
            </div>
          ) : mediaTab === 'semua' ? (
            mixedEntries.length === 0 ? (
              <EmptyState
                icon={LayoutGrid}
                title="Belum Ada Dokumentasi yang Dipublikasikan"
                description="Foto dan video kegiatan resmi ALC akan tampil di halaman ini setelah dipublikasikan oleh pengelola melalui dashboard admin."
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {mixedEntries.map((entry) =>
                  entry.kind === 'photo' ? (
                    <GalleryThumbCard
                      key={entry.key}
                      item={entry.item}
                      aspectClass="aspect-video"
                      onOpen={() => setLightboxIndex(entry.photoIndex)}
                    />
                  ) : (
                    <VideoThumbnailCard
                      key={entry.key}
                      video={entry.video}
                      onPlay={setActiveVideo}
                    />
                  ),
                )}
              </div>
            )
          ) : mediaTab === 'foto' ? (
            photos.length === 0 ? (
              <EmptyState
                icon={Camera}
                title={`Belum Ada Foto pada Kategori "${selectedPhotoCategory}"`}
                description="Dokumentasi untuk kategori ini akan segera ditambahkan oleh pengelola ALC melalui dashboard admin."
              />
            ) : (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {photos.map((item, idx) => (
                    <GalleryThumbCard
                      key={item.id}
                      item={item}
                      onOpen={() => setLightboxIndex(idx)}
                    />
                  ))}
                </div>

                {totalPhotoPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      disabled={photoPage <= 1}
                      onClick={() => setPhotoPage((p) => Math.max(1, p - 1))}
                      className="min-h-[42px] rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--alc-navy)] hover:bg-[var(--alc-warm)] disabled:opacity-40"
                    >
                      Sebelumnya
                    </button>
                    <span className="text-sm text-[var(--alc-ink-muted)]">
                      Halaman {photoPage} dari {totalPhotoPages}
                    </span>
                    <button
                      type="button"
                      disabled={photoPage >= totalPhotoPages}
                      onClick={() => setPhotoPage((p) => Math.min(totalPhotoPages, p + 1))}
                      className="min-h-[42px] rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--alc-navy)] hover:bg-[var(--alc-warm)] disabled:opacity-40"
                    >
                      Berikutnya
                    </button>
                  </div>
                )}
              </>
            )
          ) : videos.length === 0 ? (
            <EmptyState
              icon={Film}
              title={
                selectedVideoCategory === 'Semua'
                  ? 'Belum Ada Video Dokumentasi yang Dipublikasikan'
                  : `Belum Ada Video pada Kategori "${selectedVideoCategory}"`
              }
              description="Video dokumentasi kegiatan ALC (YouTube maupun YouTube Shorts) akan tampil di sini setelah ditambahkan dan diterbitkan oleh pengelola melalui dashboard admin."
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {videos.map((video) => (
                  <VideoThumbnailCard
                    key={video.id}
                    video={video}
                    onPlay={setActiveVideo}
                  />
                ))}
              </div>

              {totalVideoPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={videoPage <= 1}
                    onClick={() => setVideoPage((p) => Math.max(1, p - 1))}
                    className="min-h-[42px] rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--alc-navy)] hover:bg-[var(--alc-warm)] disabled:opacity-40"
                  >
                    Sebelumnya
                  </button>
                  <span className="text-sm text-[var(--alc-ink-muted)]">
                    Halaman {videoPage} dari {totalVideoPages}
                  </span>
                  <button
                    type="button"
                    disabled={videoPage >= totalVideoPages}
                    onClick={() => setVideoPage((p) => Math.min(totalVideoPages, p + 1))}
                    className="min-h-[42px] rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--alc-navy)] hover:bg-[var(--alc-warm)] disabled:opacity-40"
                  >
                    Berikutnya
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <GalleryLightbox
        items={photos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />

      <VideoPlayerModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </>
  );
}
