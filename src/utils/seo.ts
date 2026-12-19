import { env } from '../config/env';

export interface SeoParams {
  title: string;
  description: string;
  path?: string;
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
}

function upsertMeta(selector: string, attrName: 'name' | 'property', attrValue: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function applyDocumentSeo({
  title,
  description,
  path = '/',
  image = '/og-alc.jpg',
  imageAlt = 'Al-Muhzam Learning Center (ALC) — PAUD Al-Muhzam dan Rumah Qur\'an Al-Muhzam',
  type = 'website',
  noIndex = false,
}: SeoParams): void {
  document.title = title;

  const canonicalUrl = `${env.siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
  const ogImageUrl = image.startsWith('http')
    ? image
    : `${env.siteUrl}${image.startsWith('/') ? image : `/${image}`}`;

  upsertMeta('meta[name="description"]', 'name', 'description', description);
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', title);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
  upsertMeta('meta[property="og:type"]', 'property', 'og:type', type);
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  upsertMeta('meta[property="og:image"]', 'property', 'og:image', ogImageUrl);
  upsertMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', imageAlt);
  upsertMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
  upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
  upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImageUrl);
  upsertMeta(
    'meta[name="robots"]',
    'name',
    'robots',
    noIndex ? 'noindex, nofollow' : 'index, follow',
  );

  upsertCanonical(canonicalUrl);
}
