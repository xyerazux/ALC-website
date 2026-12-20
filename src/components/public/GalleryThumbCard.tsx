import { Maximize2 } from 'lucide-react';
import type { GalleryItem } from '../../types/content';
import { OptimizedImage } from '../common/OptimizedImage';

interface GalleryThumbCardProps {
  item: GalleryItem;
  onOpen: () => void;
  showCaption?: boolean;
  sizes?: string;
  aspectClass?: string;
}

/**
 * Menentukan fokus crop thumbnail (4:3) berdasarkan isi visual agar bagian penting tetap terlihat rapi.
 */
function resolveObjectPosition(imageUrl: string): string {
  if (imageUrl.includes('tampakdepan')) {
    return 'object-[50%_38%]';
  }
  if (imageUrl.includes('ruangutama')) {
    return 'object-[50%_45%]';
  }
  if (imageUrl.includes('WhatsApp')) {
    return 'object-[50%_58%]';
  }
  return 'object-center';
}

export function GalleryThumbCard({
  item,
  onOpen,
  showCaption = true,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 360px',
  aspectClass = 'aspect-[4/3]',
}: GalleryThumbCardProps) {
  const objectPos = resolveObjectPosition(item.imageUrl);

  return (
    <figure className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white shadow-[var(--shadow-subtle)] transition-colors hover:border-[var(--alc-teal)]">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Lihat foto ukuran penuh: ${item.title}`}
        className={`relative block ${aspectClass} w-full shrink-0 overflow-hidden bg-[var(--alc-warm)] text-left`}
      >
        <OptimizedImage
          src={item.imageUrl}
          webpSrc={item.webpUrl}
          alt={item.title}
          width={item.width}
          height={item.height}
          sizes={sizes}
          className={`h-full w-full object-cover ${objectPos} transition-transform duration-300 group-hover:scale-[1.03]`}
        />
        <span className="pointer-events-none absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/92 text-[var(--alc-navy)] shadow-sm transition-transform group-hover:scale-105">
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </button>

      <figcaption className="flex flex-1 flex-col p-4">
        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--alc-teal)]">
          {item.category}
        </span>
        <h3 className="mt-1 font-heading text-sm font-bold leading-snug text-[var(--alc-navy)] sm:text-base">
          {item.title}
        </h3>
        {showCaption && item.caption && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--alc-ink-muted)] sm:text-sm">
            {item.caption}
          </p>
        )}
      </figcaption>
    </figure>
  );
}
