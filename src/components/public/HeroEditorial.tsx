import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ContactInfo, SiteProfile } from '../../types/content';
import type { WhatsAppContext } from '../../utils/whatsapp';
import { WhatsAppButton } from '../common/WhatsAppButton';

interface HeroEditorialProps {
  profile: SiteProfile;
  contact: ContactInfo;
}

interface HeroSlide {
  id: string;
  imageUrl: string;
  imageAlt: string;
  objectPositionClass: string;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaTo: string;
  whatsappContext: WhatsAppContext;
  whatsappLabel: string;
  accentColor: 'teal' | 'brick';
}

const AUTOPLAY_INTERVAL_MS = 3000;
const SWIPE_THRESHOLD_PX = 40;

export function HeroEditorial({ profile, contact }: HeroEditorialProps) {
  const slides = useMemo<HeroSlide[]>(
    () => [
      {
        id: 'alc',
        imageUrl: '/galeri/bangunan/tampakdepan.jpeg',
        imageAlt:
          'Tampak depan bangunan Al-Muhzam Learning Center di Perumahan Permata Puri Harmoni 1, Cileungsi, Bogor',
        objectPositionClass: 'object-[50%_48%] sm:object-[50%_46%]',
        eyebrow: `Al-Muhzam Learning Center • Sejak ${profile.foundedYear}`,
        title: 'Mendidik dengan Nilai Islam, Menebar Manfaat bagi Masyarakat',
        description:
          'Al-Muhzam Learning Center adalah lembaga pendidikan dan dakwah Islam yang hadir untuk memberikan manfaat bagi masyarakat.',
        ctaLabel: 'Kenali ALC',
        ctaTo: '/tentang',
        whatsappContext: 'umum',
        whatsappLabel: 'Hubungi via WhatsApp',
        accentColor: 'teal',
      },
      {
        id: 'paud',
        imageUrl: '/galeri/bangunan/fasilitas/ruangkelas.jpeg',
        imageAlt:
          'Ruang kelas PAUD Al-Muhzam dengan meja belajar warna-warni, poster edukasi, dan papan huruf hijaiyah',
        objectPositionClass: 'object-[50%_62%] sm:object-[50%_64%]',
        eyebrow: 'PAUD Al-Muhzam • Islamic Bilingual School',
        title: 'Awal Pendidikan yang Menyenangkan dan Bermakna',
        description:
          'Pendidikan anak usia dini dengan penanaman nilai Islami, pengenalan bahasa Inggris, dan pembelajaran yang menyenangkan.',
        ctaLabel: 'Kenali PAUD Al-Muhzam',
        ctaTo: '/unit-pendidikan#paud-al-muhzam',
        whatsappContext: 'paud',
        whatsappLabel: 'Tanya PAUD',
        accentColor: 'brick',
      },
      {
        id: 'rumah-quran',
        imageUrl: '/galeri/bangunan/fasilitas/ruangutama.jpeg',
        imageAlt:
          'Ruang utama pembelajaran Al-Qur\'an dan majelis taklim Rumah Qur\'an Al-Muhzam dengan spanduk ALC',
        objectPositionClass: 'object-[50%_50%] sm:object-[50%_52%]',
        eyebrow: 'Rumah Qur\'an Al-Muhzam • Sejak 2015',
        title: 'Belajar Al-Qur\'an Sepanjang Usia',
        description:
          'Wadah pembelajaran Al-Qur\'an bagi anak-anak, ibu-ibu, bapak-bapak, serta kegiatan keagamaan masyarakat.',
        ctaLabel: 'Kenali Rumah Qur\'an',
        ctaTo: '/unit-pendidikan#rumah-quran-al-muhzam',
        whatsappContext: 'rumah-quran',
        whatsappLabel: 'Tanya Rumah Qur\'an',
        accentColor: 'teal',
      },
    ],
    [profile.foundedYear],
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setPrefersReducedMotion(mq.matches);
    updatePreference();
    mq.addEventListener('change', updatePreference);
    return () => mq.removeEventListener('change', updatePreference);
  }, []);

  const goToSlide = useCallback(
    (index: number) => {
      setActiveIndex((index + slides.length) % slides.length);
    },
    [slides.length],
  );

  const nextSlide = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearTimeout(timerId);
  }, [activeIndex, slides.length]);

  function handleKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextSlide();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prevSlide();
    }
  }

  function handleTouchStart(e: TouchEvent<HTMLElement>) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    touchEndX.current = null;
  }

  function handleTouchMove(e: TouchEvent<HTMLElement>) {
    touchEndX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd() {
    if (touchStartX.current !== null && touchEndX.current !== null) {
      const delta = touchStartX.current - touchEndX.current;
      if (delta >= SWIPE_THRESHOLD_PX) {
        nextSlide();
      } else if (delta <= -SWIPE_THRESHOLD_PX) {
        prevSlide();
      }
    }
    touchStartX.current = null;
    touchEndX.current = null;
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Sorotan Al-Muhzam Learning Center"
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative w-full overflow-hidden border-b border-[var(--alc-navy-deep)] bg-[var(--alc-navy)] text-white"
    >
      {/* Horizontal Slide Track */}
      <div
        className={`flex min-h-[460px] w-full sm:min-h-[500px] lg:min-h-[540px] ${
          prefersReducedMotion ? '' : 'transition-transform duration-700 ease-out'
        }`}
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {slides.map((slide, index) => {
          const isActive = index === activeIndex;
          const eyebrowBorder =
            slide.accentColor === 'brick' ? 'border-[#e06d75]' : 'border-[#66c2c7]';
          const eyebrowText =
            slide.accentColor === 'brick' ? 'text-[#f6b8bc]' : 'text-[#8ce0e5]';

          return (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`Slide ${index + 1} dari ${slides.length}: ${slide.title}`}
              aria-hidden={!isActive}
              className="relative flex min-h-[460px] w-full shrink-0 items-center sm:min-h-[500px] lg:min-h-[540px]"
            >
              {/* Background photograph with tuned desktop/mobile framing (no stretching) */}
              <img
                src={slide.imageUrl}
                alt={slide.imageAlt}
                width={1200}
                height={1600}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding={index === 0 ? 'sync' : 'async'}
                fetchPriority={index === 0 ? 'high' : 'low'}
                className={`absolute inset-0 h-full w-full object-cover ${slide.objectPositionClass}`}
              />

              {/* Translucent ALC Navy directional overlay preserving photo visibility & text contrast */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#062452]/92 via-[#062452]/74 to-[#062452]/48 md:bg-gradient-to-r md:from-[#062452]/92 md:via-[#062452]/72 md:to-[#062452]/22"
              />

              {/* Subtle bottom scrim for controls */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#04193b]/70 to-transparent"
              />

              {/* Content Container */}
              <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-20 pt-14 sm:px-6 md:pb-24 md:pt-16 lg:px-8">
                <div className="max-w-xl">
                  <p
                    className={`inline-block border-l-2 pl-3 text-[11px] font-semibold uppercase tracking-[0.14em] sm:text-xs ${eyebrowBorder} ${eyebrowText}`}
                  >
                    {slide.eyebrow}
                  </p>

                  {index === 0 ? (
                    <h1 className="mt-3.5 font-heading text-[1.85rem] font-bold leading-[1.18] tracking-tight text-white sm:text-4xl lg:text-[2.85rem]">
                      {slide.title}
                    </h1>
                  ) : (
                    <h2 className="mt-3.5 font-heading text-[1.85rem] font-bold leading-[1.18] tracking-tight text-white sm:text-4xl lg:text-[2.85rem]">
                      {slide.title}
                    </h2>
                  )}

                  <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-100 sm:text-base lg:text-[17px]">
                    {slide.description}
                  </p>

                  <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                    <Link
                      to={slide.ctaTo}
                      tabIndex={isActive ? 0 : -1}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-white px-5 py-2.5 text-sm font-semibold text-[var(--alc-navy)] transition-colors hover:bg-[var(--alc-warm)]"
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>

                    <div className="[&_a]:w-full sm:[&_a]:w-auto">
                      <WhatsAppButton
                        phoneNumber={contact.whatsappNumber}
                        context={slide.whatsappContext}
                        label={slide.whatsappLabel}
                        variant="primary"
                        tabIndex={isActive ? 0 : -1}
                        className="border border-white/25 bg-[var(--alc-teal)]/95 hover:bg-[var(--alc-teal-deep)]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Previous / Next Controls */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Slide sebelumnya"
        className="absolute left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-[#04193b]/55 text-white transition-colors hover:bg-[#04193b]/85 md:flex lg:left-5"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={nextSlide}
        aria-label="Slide berikutnya"
        className="absolute right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-[#04193b]/55 text-white transition-colors hover:bg-[#04193b]/85 md:flex lg:right-5"
      >
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>

      {/* Bottom Controls Bar: Slide Indicators, Mobile Prev/Next, Pause/Play */}
      <div className="absolute inset-x-0 bottom-0 z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          {/* Slide Indicators */}
          <div className="flex items-center gap-2" role="group" aria-label="Pilih slide">
            {slides.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  aria-label={`Tampilkan slide ${idx + 1}: ${slide.title}`}
                  aria-current={active ? 'true' : undefined}
                  className={`h-2.5 rounded-full transition-all ${
                    active ? 'w-8 bg-white' : 'w-2.5 bg-white/45 hover:bg-white/75'
                  }`}
                />
              );
            })}
            <span className="ml-2 text-xs font-medium text-slate-200" aria-live="polite">
              {activeIndex + 1} / {slides.length}
            </span>
          </div>

          {/* Right Controls: Mobile arrows */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Slide sebelumnya"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-[#04193b]/60 text-white hover:bg-[#04193b]/90"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Slide berikutnya"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-[#04193b]/60 text-white hover:bg-[#04193b]/90"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
