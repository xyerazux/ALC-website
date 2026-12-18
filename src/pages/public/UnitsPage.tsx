import { useEffect, useState } from 'react';
import { BookOpenCheck, Building2, Check, Sparkles } from 'lucide-react';
import { DEFAULT_EDUCATION_UNITS } from '../../config/site';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { useContactInfo } from '../../hooks/useSiteData';
import { fetchEducationUnits } from '../../services/publicContentService';
import type { EducationUnit } from '../../types/content';
import { OptimizedImage } from '../../components/common/OptimizedImage';
import { PageHeader } from '../../components/common/PageHeader';
import { WhatsAppButton } from '../../components/common/WhatsAppButton';

export function UnitsPage() {
  const [units, setUnits] = useState<EducationUnit[]>(DEFAULT_EDUCATION_UNITS);
  const { contact } = useContactInfo();

  useDocumentHead({
    title: 'Unit Pendidikan — PAUD Al-Muhzam & Rumah Qur\'an Al-Muhzam',
    description:
      'Profil resmi dua unit pendidikan di bawah Al-Muhzam Learning Center (ALC): PAUD Al-Muhzam – Islamic Bilingual School (2–6 tahun) dan Rumah Qur\'an Al-Muhzam.',
    path: '/unit-pendidikan',
  });

  useEffect(() => {
    let active = true;
    fetchEducationUnits().then((data) => {
      if (active) setUnits(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="Struktur Pendidikan ALC"
        title="Unit Pendidikan Al-Muhzam Learning Center"
        description="Al-Muhzam Learning Center (ALC) menaungi dua unit pendidikan dalam satu bangunan dan lokasi yang sama di Perumahan Permata Puri Harmoni 1, Cileungsi, Bogor."
        accentColor="navy"
      >
        <div className="flex flex-wrap gap-2.5">
          {units.map((unit) => (
            <a
              key={unit.id}
              href={`#${unit.slug}`}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-4 py-2 text-xs font-semibold text-[var(--alc-navy)] hover:border-[var(--alc-teal)] sm:text-sm"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  unit.primaryColor === 'brick' ? 'bg-[var(--alc-brick)]' : 'bg-[var(--alc-teal)]'
                }`}
                aria-hidden="true"
              />
              <span>{unit.name}</span>
            </a>
          ))}
        </div>
      </PageHeader>

      <div className="divide-y divide-[var(--alc-border)]">
        {units.map((unit, index) => {
          const isPaud = unit.slug === 'paud-al-muhzam';
          const bgSection = index % 2 === 0 ? 'bg-white' : 'bg-[var(--alc-offwhite)]';
          const accentBadge = isPaud
            ? 'bg-[var(--alc-brick-soft)] text-[var(--alc-brick)]'
            : 'bg-[var(--alc-teal-soft)] text-[var(--alc-teal)]';

          return (
            <section key={unit.id} id={unit.slug} className={`${bgSection} py-11 sm:py-16`}>
              <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
                  {/* Info Utama Unit */}
                  <div className="lg:col-span-7">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`rounded-[var(--radius-sm)] px-3 py-1 text-xs font-semibold ${accentBadge}`}
                      >
                        {unit.badgeText}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--alc-ink-muted)]">
                        <Building2 className="h-3.5 w-3.5 text-[var(--alc-teal)]" aria-hidden="true" />
                        Bagian dari ALC
                      </span>
                    </div>

                    <h2 className="mt-3 font-heading text-2xl font-bold text-[var(--alc-navy)] sm:text-3xl">
                      {unit.name}
                    </h2>
                    <p className="text-sm font-semibold text-[var(--alc-teal)] sm:text-base">
                      {unit.subtitle}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[var(--alc-ink-subtle)] sm:text-sm">
                      Sasaran Peserta: {unit.ageOrAudience}
                    </p>

                    <div className="mt-4 max-w-prose space-y-3 text-sm leading-relaxed text-[var(--alc-ink-muted)] sm:text-base">
                      {unit.fullDescription.map((paragraph, pIdx) => (
                        <p key={pIdx}>{paragraph}</p>
                      ))}
                    </div>

                    {/* Keunggulan / Fokus Utama Unit */}
                    <div className="mt-7">
                      <h3 className="flex items-center gap-2 font-heading text-base font-bold text-[var(--alc-navy)] sm:text-lg">
                        <Sparkles className="h-4 w-4 text-[var(--alc-teal)]" aria-hidden="true" />
                        <span>
                          {isPaud
                            ? 'Keunggulan Berdasarkan Informasi Resmi Lembaga'
                            : 'Fokus Pembelajaran dan Kegiatan Utama'}
                        </span>
                      </h3>

                      <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                        {unit.highlights.map((highlight, hIdx) => (
                          <div
                            key={hIdx}
                            className="rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-[var(--alc-offwhite)] p-3.5 sm:p-4"
                          >
                            <h4 className="font-heading text-sm font-bold text-[var(--alc-navy)]">
                              {highlight.title}
                            </h4>
                            <p className="mt-1 text-xs leading-relaxed text-[var(--alc-ink-muted)] sm:text-sm">
                              {highlight.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Aktivitas */}
                    <div className="mt-7">
                      <h3 className="flex items-center gap-2 font-heading text-base font-bold text-[var(--alc-navy)] sm:text-lg">
                        <BookOpenCheck className="h-4 w-4 text-[var(--alc-teal)]" aria-hidden="true" />
                        <span>Ruang Lingkup Kegiatan</span>
                      </h3>
                      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                        {unit.activities.map((activity, aIdx) => (
                          <li
                            key={aIdx}
                            className="flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white p-3 text-xs text-[var(--alc-ink)] sm:text-sm"
                          >
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-[var(--alc-teal)]"
                              aria-hidden="true"
                            />
                            <span>{activity}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-7 flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-[var(--alc-warm)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                      <p className="text-xs leading-relaxed text-[var(--alc-ink-muted)] sm:text-sm">
                        {unit.methodologyNote}
                      </p>
                      <WhatsAppButton
                        phoneNumber={contact.whatsappNumber}
                        context={isPaud ? 'paud' : 'rumah-quran'}
                        label={`Tanya ${unit.name}`}
                        className="shrink-0"
                      />
                    </div>
                  </div>

                  {/* Dokumentasi Visual Unit (rasio seragam 4:3 agar tidak terlalu panjang di HP) */}
                  <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
                    <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white shadow-[var(--shadow-subtle)]">
                      <div className="aspect-[4/3]">
                        <OptimizedImage
                          src={unit.featuredImageUrl}
                          alt={unit.featuredImageAlt}
                          width={1200}
                          height={900}
                          className="h-full w-full object-cover object-[50%_45%]"
                        />
                      </div>
                      <p className="border-t border-[var(--alc-border)] px-4 py-3 text-xs leading-relaxed text-[var(--alc-ink-muted)]">
                        {unit.featuredImageAlt}
                      </p>
                    </div>

                    {isPaud && (
                      <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white shadow-[var(--shadow-subtle)]">
                        <div className="aspect-[4/3]">
                          <OptimizedImage
                            src="/galeri/bangunan/fasilitas/isikelas.jpeg"
                            alt="Sudut belajar PAUD Al-Muhzam dengan meja dan kursi anak warna-warni"
                            width={1200}
                            height={900}
                            className="h-full w-full object-cover object-center"
                          />
                        </div>
                        <p className="border-t border-[var(--alc-border)] px-4 py-3 text-xs leading-relaxed text-[var(--alc-ink-muted)]">
                          Suasana ruang kelas PAUD Al-Muhzam yang mendukung kegiatan belajar aktif
                          dan kreatif.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
