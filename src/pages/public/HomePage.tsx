import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  Check,
  Instagram,
  MapPin,
  Newspaper,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DEFAULT_EDUCATION_UNITS, DEFAULT_GALLERY_ITEMS } from '../../config/site';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { useContactInfo, useSiteProfile } from '../../hooks/useSiteData';
import {
  fetchEducationUnits,
  fetchFeaturedGallery,
  fetchPublishedArticles,
} from '../../services/publicContentService';
import type { Article, EducationUnit, GalleryItem } from '../../types/content';
import { OptimizedImage } from '../../components/common/OptimizedImage';
import { SectionHeader } from '../../components/common/SectionHeader';
import { WhatsAppButton } from '../../components/common/WhatsAppButton';
import { ArticleCard } from '../../components/public/ArticleCard';
import { GalleryLightbox } from '../../components/public/GalleryLightbox';
import { GalleryThumbCard } from '../../components/public/GalleryThumbCard';
import { HeroEditorial } from '../../components/public/HeroEditorial';

export function HomePage() {
  const { profile } = useSiteProfile();
  const { contact } = useContactInfo();
  const [units, setUnits] = useState<EducationUnit[]>(DEFAULT_EDUCATION_UNITS);
  const [featuredGallery, setFeaturedGallery] = useState<GalleryItem[]>(
    DEFAULT_GALLERY_ITEMS.filter((item) => item.isFeaturedHome),
  );
  const [latestArticles, setLatestArticles] = useState<Article[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useDocumentHead({
    title: 'Al-Muhzam Learning Center (ALC) — Pendidikan dan Dakwah Islam',
    description:
      'Profil resmi Al-Muhzam Learning Center (ALC) di Cileungsi, Bogor. Menaungi PAUD Al-Muhzam – Islamic Bilingual School dan Rumah Qur\'an Al-Muhzam sejak 2015.',
    path: '/',
    image: '/galeri/bangunan/tampakdepan.jpeg',
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchEducationUnits(),
      fetchFeaturedGallery(),
      fetchPublishedArticles({ page: 1, pageSize: 3 }),
    ]).then(([unitRows, galleryRows, articlePage]) => {
      if (!active) return;
      setUnits(unitRows);
      setFeaturedGallery(galleryRows);
      setLatestArticles(articlePage.items);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* 1. Hero: Identitas ALC, Penjelasan Ringkas & CTA */}
      <HeroEditorial profile={profile} contact={contact} />

      {/* 2. Pengenalan Singkat Lembaga (White + Fakta Visual Ringkas) */}
      <section className="border-b border-[var(--alc-border)] bg-white py-11 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-7">
              <SectionHeader
                eyebrow="Mengenal ALC"
                title="Pusat Pendidikan Islam dan Pembinaan Masyarakat"
                accentColor="teal"
              />
              <p className="mt-4 max-w-prose text-sm leading-relaxed text-[var(--alc-ink-muted)] sm:text-base">
                {profile.shortIntro}
              </p>
              <div className="mt-5">
                <Link
                  to="/tentang"
                  className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-[var(--alc-navy)] hover:text-[var(--alc-teal)]"
                >
                  <span>Baca profil, sejarah &amp; visi misi lengkap</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Penanda Fakta Lembaga (ringkas & mudah dipindai di HP) */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4 lg:col-span-5">
              <div className="rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-[var(--alc-offwhite)] p-3.5 sm:p-5">
                <p className="font-heading text-xl font-bold text-[var(--alc-navy)] sm:text-2xl">
                  {profile.foundedYear}
                </p>
                <p className="mt-1 text-[11px] font-medium leading-snug text-[var(--alc-ink-muted)] sm:text-xs">
                  Awal berdiri Rumah Qur&apos;an
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-[var(--alc-offwhite)] p-3.5 sm:p-5">
                <p className="font-heading text-xl font-bold text-[var(--alc-teal)] sm:text-2xl">
                  2 Unit
                </p>
                <p className="mt-1 text-[11px] font-medium leading-snug text-[var(--alc-ink-muted)] sm:text-xs">
                  PAUD &amp; Rumah Qur&apos;an
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-[var(--alc-offwhite)] p-3.5 sm:p-5">
                <p className="font-heading text-xl font-bold text-[var(--alc-brick)] sm:text-2xl">
                  1 Atap
                </p>
                <p className="mt-1 text-[11px] font-medium leading-snug text-[var(--alc-ink-muted)] sm:text-xs">
                  Satu bangunan &amp; lokasi
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Unit Pendidikan di Lingkungan ALC (Warm Neutral Background) */}
      <section className="border-b border-[var(--alc-border)] bg-[var(--alc-warm)] subtle-lattice-bg py-11 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <SectionHeader
              eyebrow="Unit Pendidikan"
              title="Dua Unit di Bawah Naungan ALC"
              description="Berada dalam satu gedung untuk melayani pendidikan anak usia dini hingga pembelajaran Al-Qur'an masyarakat."
              accentColor="navy"
            />
            <Link
              to="/unit-pendidikan"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--alc-navy)] hover:text-[var(--alc-teal)]"
            >
              <span>Lihat profil lengkap unit</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2 lg:gap-8">
            {units.map((unit) => {
              const isBrick = unit.primaryColor === 'brick';
              const borderAccent = isBrick
                ? 'border-t-4 border-t-[var(--alc-brick)]'
                : 'border-t-4 border-t-[var(--alc-teal)]';
              const badgeStyle = isBrick
                ? 'bg-[var(--alc-brick-soft)] text-[var(--alc-brick)]'
                : 'bg-[var(--alc-teal-soft)] text-[var(--alc-teal)]';

              return (
                <article
                  key={unit.id}
                  className={`flex flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white shadow-[var(--shadow-subtle)] ${borderAccent}`}
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[var(--alc-warm)] sm:aspect-[16/10]">
                    <OptimizedImage
                      src={unit.featuredImageUrl}
                      alt={unit.featuredImageAlt}
                      width={1200}
                      height={900}
                      sizes="(max-width: 1024px) 100vw, 540px"
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-[var(--radius-sm)] px-2.5 py-1 text-[11px] font-semibold ${badgeStyle}`}
                      >
                        {unit.badgeText}
                      </span>
                      <span className="text-xs font-medium text-[var(--alc-ink-subtle)]">
                        {unit.ageOrAudience}
                      </span>
                    </div>

                    <h3 className="mt-3 font-heading text-xl font-bold text-[var(--alc-navy)] sm:text-2xl">
                      {unit.name}
                    </h3>
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--alc-teal)]">
                      {unit.subtitle}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--alc-ink-muted)]">
                      {unit.shortDescription}
                    </p>

                    {/* 2 poin ringkas agar cepat dipindai di HP */}
                    <ul className="mt-4 space-y-1.5 border-t border-[var(--alc-border)] pt-3.5 text-xs text-[var(--alc-ink)] sm:text-sm">
                      {unit.highlights.slice(0, 2).map((h, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--alc-teal)]"
                            aria-hidden="true"
                          />
                          <span>{h.title}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 pt-2">
                      <Link
                        to={`/unit-pendidikan#${unit.slug}`}
                        className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-semibold text-[var(--alc-navy)] hover:text-[var(--alc-teal)]"
                      >
                        <span>Pelajari {unit.name}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Nilai dan Pendekatan Lembaga (Navy Editorial Section dengan Pola Geometris Halus) */}
      <section className="relative overflow-hidden bg-[var(--alc-navy)] islamic-geo-dark py-12 text-white sm:py-16 lg:py-20">
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-5">
              <p className="border-l-2 border-[#66c2c7] pl-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#7ad3d8]">
                Nilai &amp; Pendekatan
              </p>
              <h2 className="mt-2.5 font-heading text-2xl font-bold text-white sm:text-3xl">
                Visi dan Prinsip Pendidikan ALC
              </h2>
              <blockquote className="mt-5 rounded-[var(--radius-md)] border border-white/15 bg-white/5 p-5 text-sm leading-relaxed text-slate-100 sm:text-base">
                &ldquo;{profile.vision}&rdquo;
              </blockquote>

              <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-5">
                <div>
                  <BookOpen className="h-5 w-5 text-[#7ad3d8]" aria-hidden="true" />
                  <p className="mt-1.5 text-xs font-semibold text-white">Metode UMMI</p>
                </div>
                <div>
                  <Sparkles className="h-5 w-5 text-[#f2a2a8]" aria-hidden="true" />
                  <p className="mt-1.5 text-xs font-semibold text-white">Akhlak &amp; Adab</p>
                </div>
                <div>
                  <Building2 className="h-5 w-5 text-[#7ad3d8]" aria-hidden="true" />
                  <p className="mt-1.5 text-xs font-semibold text-white">Lingkungan Kondusif</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <h3 className="font-heading text-lg font-semibold text-white sm:text-xl">
                Pendekatan Pendidikan yang Diterapkan
              </h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {profile.valuesAndStrengths.slice(0, 6).map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-white/12 bg-white/6 p-3.5"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#006e75] text-white">
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    <span className="text-xs leading-relaxed text-slate-100 sm:text-sm">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Dokumentasi Kegiatan & Fasilitas Pilihan (Grid Seragam 4:3) */}
      <section className="border-b border-[var(--alc-border)] bg-white py-11 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <SectionHeader
              eyebrow="Dokumentasi Resmi"
              title="Bangunan, Ruang Belajar &amp; Fasilitas ALC"
              description="Potret nyata gedung dan ruang belajar Al-Muhzam Learning Center di Cileungsi."
              accentColor="teal"
            />
            <Link
              to="/galeri"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--alc-navy)] hover:text-[var(--alc-teal)]"
            >
              <span>Buka seluruh galeri</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {featuredGallery.slice(0, 4).map((item, index) => (
              <GalleryThumbCard
                key={item.id}
                item={item}
                showCaption={false}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 270px"
                onOpen={() => setLightboxIndex(index)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Artikel dan Informasi Terbaru */}
      <section className="border-b border-[var(--alc-border)] bg-[var(--alc-offwhite)] py-10 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <SectionHeader
              eyebrow="Kabar & Pengumuman"
              title="Artikel dan Informasi"
              accentColor="navy"
            />
            <Link
              to="/artikel"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--alc-navy)] hover:text-[var(--alc-teal)]"
            >
              <span>Semua artikel</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {latestArticles.length > 0 ? (
            <div className="mt-7 grid gap-6 md:grid-cols-3">
              {latestArticles.map((article) => (
                <ArticleCard key={article.id} article={article} />
              ))}
            </div>
          ) : (
            <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--alc-warm)] text-[var(--alc-navy)]">
                  <Newspaper className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-heading text-sm font-bold text-[var(--alc-navy)] sm:text-base">
                    Belum Ada Artikel yang Dipublikasikan
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--alc-ink-muted)] sm:text-sm">
                    Ikuti kabar kegiatan ALC melalui Instagram {contact.instagramHandle} atau
                    hubungi pengelola via WhatsApp.
                  </p>
                </div>
              </div>
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-[var(--alc-offwhite)] px-4 py-2 text-xs font-semibold text-[var(--alc-navy)] hover:border-[var(--alc-teal)]"
              >
                <Instagram className="h-4 w-4 text-[var(--alc-teal)]" aria-hidden="true" />
                <span>{contact.instagramHandle}</span>
              </a>
            </div>
          )}
        </div>
      </section>

      {/* 7. Kontak & Ajakan Menghubungi ALC (Warm Neutral Band, berbeda warna dari Footer) */}
      <section className="bg-[var(--alc-warm)] islamic-geo-light py-11 sm:py-16">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <div className="max-w-2xl">
            <p className="border-l-2 border-[var(--alc-brick)] pl-3 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--alc-brick)]">
              Kontak Resmi Lembaga
            </p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-[var(--alc-navy)] sm:text-3xl">
              Ingin Bertanya tentang PAUD Al-Muhzam atau Rumah Qur&apos;an?
            </h2>
            <p className="mt-2.5 flex items-start gap-2 text-sm text-[var(--alc-ink-muted)] sm:text-base">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-[var(--alc-teal)]" aria-hidden="true" />
              <span>{contact.address}</span>
            </p>
          </div>
          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
            <WhatsAppButton
              phoneNumber={contact.whatsappNumber}
              context="umum"
              label={`WhatsApp (${contact.whatsappDisplay})`}
              variant="primary"
              className="whitespace-nowrap"
            />
            <Link
              to="/kontak"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-5 py-2.5 text-sm font-semibold text-[var(--alc-navy)] hover:border-[var(--alc-teal)]"
            >
              Halaman Kontak Lengkap
            </Link>
          </div>
        </div>
      </section>

      <GalleryLightbox
        items={featuredGallery}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
