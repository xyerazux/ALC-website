import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryItem } from '../../types/content';
import { resolvePublicAssetUrl } from '../../utils/format';

interface GalleryLightboxProps {
  items: GalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
}

export function GalleryLightbox({
  items,
  activeIndex,
  onClose,
  onNavigate,
}: GalleryLightboxProps) {
  const isOpen = activeIndex !== null && items[activeIndex] !== undefined;
  const currentItem = isOpen ? items[activeIndex] : null;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onNavigate((activeIndex! + 1) % items.length);
      } else if (e.key === 'ArrowLeft') {
        onNavigate((activeIndex! - 1 + items.length) % items.length);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeIndex, items.length, onClose, onNavigate]);

  if (!isOpen || !currentItem || activeIndex === null) return null;

  const imgSrc = resolvePublicAssetUrl(currentItem.imageUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Pratinjau foto: ${currentItem.title}`}
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-[var(--radius-md)] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--alc-border)] px-4 py-3">
          <div className="min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--alc-teal)]">
              {currentItem.category}
            </span>
            <h3 className="truncate font-heading text-sm font-bold text-[var(--alc-navy)] sm:text-lg">
              {currentItem.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tampilan foto"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[var(--alc-ink-muted)] hover:bg-[var(--alc-warm)] hover:text-[var(--alc-navy)]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Proporsi asli gambar dipertahankan penuh (object-contain) tanpa pemotongan */}
        <div className="relative flex flex-1 items-center justify-center bg-slate-950 p-2 sm:p-4">
          <img
            src={imgSrc}
            alt={currentItem.title}
            width={currentItem.width}
            height={currentItem.height}
            className="max-h-[62vh] w-auto max-w-full object-contain sm:max-h-[66vh]"
          />

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onNavigate((activeIndex - 1 + items.length) % items.length)}
                aria-label="Foto sebelumnya"
                className="absolute left-2.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/92 text-[var(--alc-navy)] shadow hover:bg-white sm:left-4"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate((activeIndex + 1) % items.length)}
                aria-label="Foto berikutnya"
                className="absolute right-2.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/92 text-[var(--alc-navy)] shadow hover:bg-white sm:right-4"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-[var(--alc-border)] bg-[var(--alc-offwhite)] px-4 py-3 sm:flex-row sm:items-center">
          <p className="text-xs leading-relaxed text-[var(--alc-ink-muted)] sm:text-sm">
            {currentItem.caption}
          </p>
          <span className="shrink-0 text-xs font-semibold text-[var(--alc-ink-subtle)]">
            {activeIndex + 1} / {items.length}
          </span>
        </div>
      </div>
    </div>
  );
}
