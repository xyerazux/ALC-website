import { useEffect, useState } from 'react';
import { Camera } from 'lucide-react';
import { DEFAULT_GALLERY_ITEMS } from '../../config/site';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { fetchPublishedGallery } from '../../services/publicContentService';
import type { GalleryCategory, GalleryItem } from '../../types/content';
import { EmptyState } from '../../components/common/EmptyState';
import { PageHeader } from '../../components/common/PageHeader';
import { GalleryLightbox } from '../../components/public/GalleryLightbox';
import { GalleryThumbCard } from '../../components/public/GalleryThumbCard';

const GALLERY_CATEGORIES: Array<GalleryCategory | 'Semua'> = [
  'Semua',
  'Bangunan',
  'Fasilitas',
  'PAUD Al-Muhzam',
  'Rumah Qur\'an Al-Muhzam',
  'Majelis Taklim & Keagamaan',
  'Kegiatan Masyarakat',
];

const PAGE_SIZE = 12;

export function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory | 'Semua'>('Semua');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<GalleryItem[]>(DEFAULT_GALLERY_ITEMS);
  const [total, setTotal] = useState(DEFAULT_GALLERY_ITEMS.length);
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useDocumentHead({
    title: 'Kegiatan dan Galeri — Al-Muhzam Learning Center (ALC)',
    description:
      'Dokumentasi foto gedung, fasilitas ruang belajar, kegiatan PAUD Al-Muhzam, Rumah Qur\'an Al-Muhzam, dan kegiatan keagamaan ALC.',
    path: '/galeri',
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPublishedGallery({ category: selectedCategory, page, pageSize: PAGE_SIZE })
      .then((res) => {
        if (!active) return;
        setItems(res.items);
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

  function handleSelectCategory(cat: GalleryCategory | 'Semua') {
    setSelectedCategory(cat);
    setPage(1);
    setLightboxIndex(null);
  }

  return (
    <>
      <PageHeader
        eyebrow="Dokumentasi Visual"
        title="Kegiatan dan Galeri ALC"
        description="Dokumentasi resmi bangunan, ruang kelas, fasilitas pembelajaran, dan kegiatan di lingkungan Al-Muhzam Learning Center. Klik foto mana saja untuk melihat ukuran penuh sesuai proporsi aslinya."
        accentColor="teal"
      >
        {/* Filter Kategori: horizontal scroll rapi di HP sangat kecil, wrap di layar lebih lebar */}
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter kategori galeri"
        >
          {GALLERY_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleSelectCategory(category)}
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

      <section className="bg-white py-10 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-[var(--alc-offwhite)]"
                >
                  <div className="aspect-[4/3] w-full animate-pulse bg-[var(--alc-warm)]" />
                  <div className="space-y-2 p-4">
                    <div className="h-3 w-20 animate-pulse rounded bg-[var(--alc-warm)]" />
                    <div className="h-4 w-3/4 animate-pulse rounded bg-[var(--alc-warm)]" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={Camera}
              title={`Belum Ada Foto pada Kategori "${selectedCategory}"`}
              description="Dokumentasi untuk kategori ini akan segera ditambahkan oleh pengelola ALC melalui dashboard admin."
            />
          ) : (
            <>
              {/* Grid seragam rasio 4:3 agar susunan rapi & konsisten di seluruh ukuran layar */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item, idx) => (
                  <GalleryThumbCard
                    key={item.id}
                    item={item}
                    onOpen={() => setLightboxIndex(idx)}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="min-h-[42px] rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--alc-navy)] hover:bg-[var(--alc-warm)] disabled:opacity-40"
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
        items={items}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
