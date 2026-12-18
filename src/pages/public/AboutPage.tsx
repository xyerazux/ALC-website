import { Building2, CheckCircle2, History, MapPin, Target } from 'lucide-react';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { useContactInfo, useSiteProfile } from '../../hooks/useSiteData';
import { OptimizedImage } from '../../components/common/OptimizedImage';
import { PageHeader } from '../../components/common/PageHeader';
import { SectionHeader } from '../../components/common/SectionHeader';
import { WhatsAppButton } from '../../components/common/WhatsAppButton';

export function AboutPage() {
  const { profile } = useSiteProfile();
  const { contact } = useContactInfo();

  useDocumentHead({
    title: 'Tentang Al-Muhzam Learning Center (ALC) — Profil, Sejarah, Visi & Misi',
    description:
      'Mengenal profil, sejarah sejak 2015, visi, misi, serta nilai pendidikan Al-Muhzam Learning Center (ALC) di Cileungsi, Bogor.',
    path: '/tentang',
  });

  return (
    <>
      <PageHeader
        eyebrow="Profil Lembaga"
        title={`Tentang ${profile.institutionName} (${profile.abbreviation})`}
        description={profile.shortIntro}
        accentColor="teal"
      />

      {/* Profil Lengkap + Foto Lingkungan */}
      <section className="border-b border-[var(--alc-border)] bg-white py-11 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-start lg:gap-12 lg:px-8">
          <div className="space-y-4 text-sm leading-relaxed text-[var(--alc-ink-muted)] sm:text-base lg:col-span-7">
            <SectionHeader
              eyebrow="Identitas & Peran"
              title="Lembaga Pendidikan Nonformal & Dakwah Islam"
              accentColor="navy"
            />
            <div className="max-w-prose space-y-3.5 pt-1">
              {profile.fullProfile.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-5 rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-[var(--alc-offwhite)] p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--alc-teal)]" aria-hidden="true" />
                <div>
                  <h3 className="font-heading text-sm font-bold text-[var(--alc-navy)] sm:text-base">
                    Hubungan Antarunit dalam Satu Lokasi
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--alc-ink-muted)] sm:text-sm">
                    {profile.locationRelationshipNote}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2.5 -right-2.5 hidden h-full w-full rounded-[var(--radius-md)] border border-[var(--alc-teal)]/25 bg-[var(--alc-warm)] sm:block"
              />
              <div className="relative overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white shadow-[var(--shadow-subtle)]">
                <div className="aspect-[4/3] lg:aspect-[3/4]">
                  <OptimizedImage
                    src="/galeri/bangunan/tampakdepan.jpeg"
                    alt="Tampak depan gedung Al-Muhzam Learning Center di Perumahan Permata Puri Harmoni 1"
                    width={1186}
                    height={1599}
                    className="h-full w-full object-cover object-[50%_38%]"
                  />
                </div>
                <p className="border-t border-[var(--alc-border)] px-4 py-3 text-xs text-[var(--alc-ink-muted)]">
                  Gedung Al-Muhzam Learning Center (ALC) di Perumahan Permata Puri Harmoni 1, Blok
                  B10 No. 1, Cileungsi, Bogor.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sejarah Lembaga */}
      <section className="border-b border-[var(--alc-border)] bg-[var(--alc-offwhite)] py-11 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 border-l-2 border-[var(--alc-brick)] pl-3 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--alc-brick)]">
                <History className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sejak {profile.foundedYear}</span>
              </div>
              <h2 className="mt-2.5 font-heading text-2xl font-bold text-[var(--alc-navy)] sm:text-3xl">
                Sejarah Singkat Al-Muhzam Learning Center
              </h2>
              <div className="mt-5 overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white shadow-[var(--shadow-subtle)]">
                <div className="aspect-[4/3]">
                  <OptimizedImage
                    src="/galeri/bangunan/halamandepansekaligusparkiran.jpeg"
                    alt="Lingkungan gedung dan halaman depan Al-Muhzam Learning Center"
                    width={1599}
                    height={1186}
                  />
                </div>
              </div>
            </div>

            <div className="max-w-prose space-y-3.5 border-l-2 border-[var(--alc-border)] pl-4 text-sm leading-relaxed text-[var(--alc-ink-muted)] sm:pl-7 sm:text-base lg:col-span-7">
              {profile.historySummary.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Visi & Misi */}
      <section className="border-b border-[var(--alc-border)] bg-[var(--alc-navy)] islamic-geo-dark py-11 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
            <div className="rounded-[var(--radius-md)] border border-white/15 bg-white/6 p-6 text-white sm:p-7 lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#7ad3d8]">
                <Target className="h-4 w-4" aria-hidden="true" />
                <span>Visi Lembaga</span>
              </div>
              <p className="mt-4 font-heading text-lg font-medium leading-relaxed text-white sm:text-xl">
                &ldquo;{profile.vision}&rdquo;
              </p>
            </div>

            <div className="rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-6 sm:p-7 lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--alc-teal)]">
                Misi Lembaga
              </p>
              <h2 className="mt-1 font-heading text-xl font-bold text-[var(--alc-navy)] sm:text-2xl">
                Langkah dan Komitmen Pendidikan
              </h2>
              <ol className="mt-5 space-y-3">
                {profile.missions.map((mission, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--alc-navy-soft)] text-xs font-bold text-[var(--alc-navy)]">
                      {idx + 1}
                    </span>
                    <span className="text-sm leading-relaxed text-[var(--alc-ink)] sm:text-base">
                      {mission}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Nilai dan Keunggulan + Lingkungan Lembaga */}
      <section className="bg-white py-11 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Nilai & Keunggulan"
            title="Prinsip Pendidikan dan Lingkungan Belajar"
            accentColor="teal"
          />

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {profile.valuesAndStrengths.map((value, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-[var(--alc-offwhite)] p-3.5 sm:p-4"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--alc-teal)] sm:h-5 sm:w-5"
                  aria-hidden="true"
                />
                <span className="text-sm leading-relaxed text-[var(--alc-ink)]">{value}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white">
              <div className="aspect-[4/3]">
                <OptimizedImage
                  src="/galeri/bangunan/ruangkelas.jpeg"
                  alt="Teras depan ruang kelas di Al-Muhzam Learning Center"
                  width={1599}
                  height={1186}
                />
              </div>
              <p className="border-t border-[var(--alc-border)] bg-[var(--alc-offwhite)] px-4 py-2.5 text-xs text-[var(--alc-ink-muted)]">
                Area teras yang bersih dan teduh di depan ruang belajar ALC.
              </p>
            </div>
            <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white">
              <div className="aspect-[4/3]">
                <OptimizedImage
                  src="/galeri/bangunan/fasilitas/ruangutama.jpeg"
                  alt="Ruang utama pembelajaran Al-Qur'an dan majelis taklim di ALC"
                  width={1200}
                  height={1600}
                  className="h-full w-full object-cover object-[50%_45%]"
                />
              </div>
              <p className="border-t border-[var(--alc-border)] bg-[var(--alc-offwhite)] px-4 py-2.5 text-xs text-[var(--alc-ink-muted)]">
                Ruang utama serbaguna untuk pembelajaran Al-Qur&apos;an serta kegiatan dakwah
                masyarakat.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-[var(--alc-warm)] p-5 sm:flex-row sm:items-center sm:p-6">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--alc-teal)]" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-[var(--alc-navy)]">
                  Alamat Al-Muhzam Learning Center
                </p>
                <p className="text-xs text-[var(--alc-ink-muted)] sm:text-sm">{contact.address}</p>
              </div>
            </div>
            <WhatsAppButton
              phoneNumber={contact.whatsappNumber}
              context="umum"
              label="Tanya Pengelola via WhatsApp"
            />
          </div>
        </div>
      </section>
    </>
  );
}
