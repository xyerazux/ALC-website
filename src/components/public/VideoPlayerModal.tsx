import { useEffect, useState } from 'react';
import { AlertCircle, ExternalLink, Loader2, X } from 'lucide-react';
import type { GalleryVideo } from '../../types/content';
import { buildYouTubeEmbedUrl } from '../../utils/youtube';

interface VideoPlayerModalProps {
  video: GalleryVideo | null;
  onClose: () => void;
}

export function VideoPlayerModal({ video, onClose }: VideoPlayerModalProps) {
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeError, setIframeError] = useState(false);

  // Reset status loading setiap kali video yang dipilih berubah
  useEffect(() => {
    setIframeLoaded(false);
    setIframeError(false);
  }, [video?.id]);

  // Kunci scroll latar belakang saat modal terbuka & pulihkan saat tertutup/unmount
  useEffect(() => {
    if (!video) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [video, onClose]);

  if (!video) return null;

  const isPortrait = video.orientation === 'portrait';
  const embedUrl = buildYouTubeEmbedUrl(video.youtubeVideoId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      onClick={onClose}
    >
      <div
        className={`relative flex max-h-[94vh] w-full flex-col overflow-hidden rounded-[var(--radius-md)] bg-white shadow-2xl ${
          isPortrait ? 'max-w-[440px]' : 'max-w-4xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="flex items-start justify-between gap-3 border-b border-[var(--alc-border)] px-4 py-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider">
              <span className="text-[var(--alc-teal)]">{video.category}</span>
              <span aria-hidden="true" className="text-[var(--alc-border)]">
                •
              </span>
              <span className={isPortrait ? 'text-[var(--alc-brick)]' : 'text-[var(--alc-navy)]'}>
                {isPortrait ? 'YouTube Shorts' : 'Video Dokumentasi'}
              </span>
            </div>
            <h3
              id="video-modal-title"
              className="mt-0.5 truncate font-heading text-sm font-bold text-[var(--alc-navy)] sm:text-base"
            >
              {video.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pemutar video"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--alc-ink-muted)] hover:bg-[var(--alc-warm)] hover:text-[var(--alc-navy)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Area Pemutar Video (click-to-load & unmount saat modal ditutup) */}
        <div className="flex flex-1 items-center justify-center overflow-y-auto bg-slate-950 p-2 sm:p-4">
          <div
            className={`relative overflow-hidden rounded-[var(--radius-sm)] bg-black ${
              isPortrait
                ? 'mx-auto aspect-[9/16] max-h-[68vh] w-auto max-w-[340px] sm:max-w-[380px]'
                : 'aspect-video w-full'
            }`}
          >
            {!iframeLoaded && !iframeError && (
              <div
                role="status"
                aria-live="polite"
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#04193b] text-slate-200"
              >
                <Loader2 className="h-7 w-7 animate-spin text-[#7ad3d8]" aria-hidden="true" />
                <span className="text-xs font-medium">Memuat pemutar video...</span>
              </div>
            )}

            {iframeError ? (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#04193b] px-5 text-center text-white">
                <AlertCircle className="h-8 w-8 text-[#f2a2a8]" aria-hidden="true" />
                <p className="text-sm font-semibold">Pemutar video tidak dapat dimuat</p>
                <p className="text-xs leading-relaxed text-slate-300">
                  Video ini mungkin dibatasi oleh pengaturan embed YouTube atau koneksi sedang
                  terganggu.
                </p>
                <a
                  href={video.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--alc-teal)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--alc-teal-deep)]"
                >
                  <span>Tonton di YouTube</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            ) : (
              <iframe
                key={video.youtubeVideoId}
                src={embedUrl}
                title={video.title}
                className="h-full w-full border-0"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                onLoad={() => setIframeLoaded(true)}
                onError={() => setIframeError(true)}
              />
            )}
          </div>
        </div>

        {/* Footer Modal: deskripsi singkat & fallback tautan eksternal bila embed dibatasi */}
        <div className="flex flex-col justify-between gap-2.5 border-t border-[var(--alc-border)] bg-[var(--alc-offwhite)] px-4 py-3 sm:flex-row sm:items-center">
          <p className="text-xs leading-relaxed text-[var(--alc-ink-muted)] sm:text-sm">
            {video.description || 'Jika video tidak dapat diputar di sini, gunakan tautan YouTube.'}
          </p>
          <a
            href={video.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-3.5 py-1.5 text-xs font-semibold text-[var(--alc-navy)] hover:border-[var(--alc-teal)] hover:text-[var(--alc-teal)]"
          >
            <span>Tonton di YouTube</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
