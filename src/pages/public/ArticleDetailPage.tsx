import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Tag } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { fetchPublishedArticleBySlug } from '../../services/publicContentService';
import type { Article } from '../../types/content';
import { formatDateId } from '../../utils/format';
import { sanitizeHtml } from '../../utils/sanitize';
import { OptimizedImage } from '../../components/common/OptimizedImage';

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!slug) {
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchPublishedArticleBySlug(slug)
      .then((res) => {
        if (active) setArticle(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useDocumentHead({
    title: article?.seoTitle || article?.title || 'Artikel — Al-Muhzam Learning Center (ALC)',
    description:
      article?.seoDescription ||
      article?.excerpt ||
      'Artikel dan pengumuman resmi Al-Muhzam Learning Center (ALC).',
    path: slug ? `/artikel/${slug}` : '/artikel',
    image: article?.thumbnailUrl || '/galeri/bangunan/tampakdepan.jpeg',
    type: 'article',
  });

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="h-8 w-48 animate-pulse rounded bg-[var(--alc-warm)]" />
        <div className="mt-6 h-12 w-full animate-pulse rounded bg-[var(--alc-warm)]" />
        <div className="mt-6 h-72 w-full animate-pulse rounded bg-[var(--alc-warm)]" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <h1 className="font-heading text-2xl font-bold text-[var(--alc-navy)]">
          Artikel Tidak Ditemukan
        </h1>
        <p className="mt-3 text-sm text-[var(--alc-ink-muted)]">
          Artikel yang Anda cari mungkin belum diterbitkan atau alamat tautannya telah berubah.
        </p>
        <Link
          to="/artikel"
          className="mt-6 inline-flex items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--alc-navy)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Daftar Artikel</span>
        </Link>
      </div>
    );
  }

  const safeBodyHtml = sanitizeHtml(article.content);

  return (
    <article className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Link
          to="/artikel"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--alc-teal)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Semua Artikel &amp; Informasi</span>
        </Link>

        <header className="mt-6">
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--alc-ink-subtle)]">
            <span className="inline-flex items-center gap-1 font-semibold uppercase tracking-wider text-[var(--alc-teal)]">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              {article.category}
            </span>
            {article.publishedAt && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {formatDateId(article.publishedAt)}
              </span>
            )}
          </div>

          <h1 className="mt-3 font-heading text-3xl font-bold leading-tight text-[var(--alc-navy)] sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--alc-ink-muted)] sm:text-lg">
            {article.excerpt}
          </p>
        </header>

        {article.thumbnailUrl && (
          <div className="mt-8 overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-[var(--alc-warm)]">
            <div className="aspect-[16/9]">
              <OptimizedImage
                src={article.thumbnailUrl}
                alt={article.title}
                width={1200}
                height={675}
                priority
              />
            </div>
          </div>
        )}

        <div
          className="prose-alc mt-8 space-y-4 text-base leading-relaxed text-[var(--alc-ink)] [&_h2]:mt-8 [&_h2]:font-heading [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[var(--alc-navy)] [&_h3]:mt-6 [&_h3]:font-heading [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-[var(--alc-navy)] [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--alc-teal)] [&_blockquote]:pl-4 [&_blockquote]:italic [&_a]:text-[var(--alc-teal)] [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: safeBodyHtml }}
        />
      </div>
    </article>
  );
}
