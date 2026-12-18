import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { resolvePublicAssetUrl } from '../../utils/format';

interface OptimizedImageProps {
  src: string;
  webpSrc?: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

export function OptimizedImage({
  src,
  webpSrc,
  alt,
  width,
  height,
  className = 'h-full w-full object-cover',
  priority = false,
  sizes,
}: OptimizedImageProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolvePublicAssetUrl(src);
  const resolvedWebp = webpSrc ? resolvePublicAssetUrl(webpSrc) : undefined;

  if (failed || !resolvedSrc) {
    return (
      <div
        className="flex h-full w-full items-center justify-center bg-[var(--alc-warm)] text-[var(--alc-ink-muted)]"
        role="img"
        aria-label={alt}
      >
        <ImageOff className="h-7 w-7 opacity-60" aria-hidden="true" />
      </div>
    );
  }

  return (
    <picture className="block h-full w-full">
      {resolvedWebp && <source srcSet={resolvedWebp} type="image/webp" sizes={sizes} />}
      <img
        src={resolvedSrc}
        alt={alt}
        width={width}
        height={height}
        sizes={sizes}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onError={() => setFailed(true)}
        className={className}
      />
    </picture>
  );
}
