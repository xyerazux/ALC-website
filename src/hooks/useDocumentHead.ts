import { useEffect } from 'react';
import { applyDocumentSeo, type SeoParams } from '../utils/seo';

export function useDocumentHead({
  title,
  description,
  path,
  image,
  imageAlt,
  type,
  noIndex,
}: SeoParams): void {
  useEffect(() => {
    applyDocumentSeo({ title, description, path, image, imageAlt, type, noIndex });
  }, [title, description, path, image, imageAlt, type, noIndex]);
}
