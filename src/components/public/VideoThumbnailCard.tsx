import { useEffect, useMemo, useState, type SyntheticEvent } from 'react';
import { Film, Play } from 'lucide-react';
import type { GalleryVideo } from '../../types/content';
import { getYouTubeThumbnailCandidates } from '../../utils/youtube';

interface VideoThumbnailCardProps {
  video: GalleryVideo;
  onPlay: (video: GalleryVideo) => void;
  showDescription?: boolean;
}

export function VideoThumbnailCard({
  video,
  onPlay,
  showDescription = true,
}: VideoThumbnailCardProps) {
  const candidates = useMemo(() => {
    const list: string[] = [];
    if (video.thumbnailUrl?.trim()) {
      list.push(video.thumbnailUrl.trim());
    }
    list.push(...getYouTubeThumbnailCandidates(video.youtubeVideoId));
    return list;
  }, [video.thumbnailUrl, video.youtubeVideoId]);

  const [candidateIndex, setCandidateIndex] = useState(0);

  useEffect(() => {
    setCandidateIndex(0);
  }, [candidates]);

  const currentThumb = candidates[candidateIndex] ?? null;
  const isPortrait = video.orientation === 'portrait';

  function advanceCandidate() {
    setCandidateIndex((prev) => prev + 1);
  }

  function handleImageLoad(e: SyntheticEvent<HTMLImageElement>) {
    const img = e.currentTarget;
    // YouTube mengembalikan placeholder abu-abu 120x90 jika resolusi yang diminta tidak tersedia
    if (
      img.src.includes('ytimg.com') &&
      img.naturalWidth === 120 &&
      img.naturalHeight === 90 &&
      candidateIndex < candidates.length - 1
    ) {
      advanceCandidate();
    }
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white shadow-[var(--shadow-subtle)] transition-colors hover:border-[var(--alc-teal)]">
      <button
        type="button"
        onClick={() => onPlay(video)}
        aria-label={`Putar video: ${video.title}`}
        className="relative block aspect-video w-full shrink-0 overflow-hidden bg-[var(--alc-navy-deep)] text-left"
      >
        {currentThumb ? (
          isPortrait ? (
            <>
              {/* Latar blur lembut agar thumbnail vertikal Shorts terbingkai penuh tanpa crop */}
              <img
                src={currentThumb}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-md"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[#04193b]/45"
              />
              <img
                src={currentThumb}
                alt={video.title}
                width={360}
                height={640}
                loading="lazy"
                decoding="async"
                onLoad={handleImageLoad}
                onError={advanceCandidate}
                className="relative z-10 mx-auto h-full w-auto max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </>
          ) : (
            <img
              src={currentThumb}
              alt={video.title}
              width={640}
              height={360}
              loading="lazy"
              decoding="async"
              onLoad={handleImageLoad}
              onError={advanceCandidate}
              className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
            />
          )
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[var(--alc-navy)] text-slate-300">
            <Film className="h-8 w-8 opacity-70" aria-hidden="true" />
            <span className="text-xs font-medium">Dokumentasi Video ALC</span>
          </div>
        )}

        {/* Scrim lembut + Tombol Play */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#04193b]/55 via-transparent to-[#04193b]/20"
        />

        <span
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 z-20 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--alc-navy)]/90 text-white shadow-md ring-2 ring-white/85 transition-transform duration-200 group-hover:scale-110 group-hover:bg-[var(--alc-brick)]"
        >
          <Play className="ml-0.5 h-5 w-5 fill-current" />
        </span>

        {/* Badge Format Video */}
        <span
          className={`absolute left-2.5 top-2.5 z-20 inline-flex items-center gap-1 rounded-[var(--radius-sm)] px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm ${
            isPortrait ? 'bg-[var(--alc-brick)]' : 'bg-[var(--alc-teal)]'
          }`}
        >
          <Film className="h-3 w-3" aria-hidden="true" />
          <span>{isPortrait ? 'Shorts' : 'Video'}</span>
        </span>

        {/* Label Durasi (jika tersedia) */}
        {video.durationLabel && (
          <span className="absolute bottom-2.5 right-2.5 z-20 rounded-[var(--radius-sm)] bg-[#04193b]/85 px-2 py-0.5 text-[11px] font-semibold text-white">
            {video.durationLabel}
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--alc-teal)]">
          {video.category}
        </span>
        <h3 className="mt-1 font-heading text-sm font-bold leading-snug text-[var(--alc-navy)] sm:text-base">
          <button
            type="button"
            onClick={() => onPlay(video)}
            className="text-left hover:text-[var(--alc-teal)]"
          >
            {video.title}
          </button>
        </h3>
        {showDescription && video.description && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--alc-ink-muted)] sm:text-sm">
            {video.description}
          </p>
        )}
      </div>
    </article>
  );
}
