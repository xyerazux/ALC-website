import { useEffect, useState } from 'react';
import { Newspaper } from 'lucide-react';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { useContactInfo } from '../../hooks/useSiteData';
import { fetchPublishedArticles } from '../../services/publicContentService';
import type { Article, ArticleCategory } from '../../types/content';
import { EmptyState } from '../../components/common/EmptyState';
import { PageHeader } from '../../components/common/PageHeader';
import { WhatsAppButton } from '../../components/common/WhatsAppButton';
import { ArticleCard } from '../../components/public/ArticleCard';

const ARTICLE_CATEGORIES: Array<ArticleCategory | 'Semua'> = [
  'Semua',
  'Berita Lembaga',
  'Pengumuman',
  'Dokumentasi Kegiatan',
  'Pendidikan Islam',
  'Seputar Al-Qur\'an',
  'Kegiatan Dakwah',
];

const PAGE_SIZE = 9;

export function ArticlesPage() {
  const [selectedCategory, setSelectedCategory] = useState<ArticleCategory | 'Semua'>('Semua');
  const [page, setPage] = useState(1);
  const [articles, setArticles] = useState<Article[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const { contact } = useContactInfo();

  useDocumentHead({
    title: 'Artikel dan Informasi — Al-Muhzam Learning Center (ALC)',
    description:
      'Berita lembaga, pengumuman resmi, dokumentasi kegiatan, dan artikel pendidikan Islam dari Al-Muhzam Learning Center.',
    path: '/artikel',
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPublishedArticles({ category: selectedCategory, page, pageSize: PAGE_SIZE })
      .then((res) => {
        if (!active) return;
        setArticles(res.items);
        setTotal(res.total);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCategory, page]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <PageHeader
        eyebrow="Publikasi Resmi"
        title="Artikel dan Informasi"
        description="Berita lembaga, pengumuman kegiatan, dokumentasi, dan tulisan edukatif seputar pendidikan Islam serta Al-Qur'an."
        accentColor="teal"
      >
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori artikel">
          {ARTICLE_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setSelectedCategory(category);
                  setPage(1);
                }}
                aria-pressed={active}
                className={`min-h-[38px] rounded-[var(--radius-sm)] px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                  active
                    ? 'bg-[var(--alc-navy)] text-white shadow-xs'
                    : 'border border-[var(--alc-border)] bg-white text-[var(--alc-ink-muted)] hover:border-[var(--alc-teal)] hover:text-[var(--alc-navy)]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </PageHeader>

      <section className="bg-white py-11 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid gap-6 md:grid-cols-3" aria-busy="true">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-72 animate-pulse rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-[var(--alc-offwhite)]"
                />
              ))}
            </div>
          ) : articles.length === 0 ? (
            <EmptyState
              icon={Newspaper}
              title="Belum Ada Artikel yang Diterbitkan"
              description="Pengelola Al-Muhzam Learning Center belum mempublikasikan artikel pada kategori ini. Seluruh informasi resmi akan ditampilkan segera setelah diterbitkan melalui dashboard admin."
              action={
                <WhatsAppButton
                  phoneNumber={contact.whatsappNumber}
                  context="umum"
                  label="Tanya Informasi Terbaru via WhatsApp"
                />
              }
            />
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {articles.map((article) => (
                  <ArticleCard key={article.id} article={article} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="min-h-[40px] rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--alc-navy)] disabled:opacity-40"
                  >
                    Sebelumnya
                  </button>
                  <span className="text-sm text-[var(--alc-ink-muted)]">
                    Halaman {page} dari {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="min-h-[40px] rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--alc-navy)] disabled:opacity-40"
                  >
                    Berikutnya
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
