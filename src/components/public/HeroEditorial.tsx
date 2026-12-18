import { ArrowRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ContactInfo, SiteProfile } from '../../types/content';
import { OptimizedImage } from '../common/OptimizedImage';
import { WhatsAppButton } from '../common/WhatsAppButton';

interface HeroEditorialProps {
  profile: SiteProfile;
  contact: ContactInfo;
}

export function HeroEditorial({ profile, contact }: HeroEditorialProps) {
  return (
    <section className="relative overflow-hidden border-b border-[var(--alc-border)] bg-[var(--alc-offwhite)] islamic-geo-light">
      {/* Aksen cahaya warna lembut yang menyatu dengan identitas ALC */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[var(--alc-teal)]/8 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-[var(--alc-navy)]/6 blur-3xl"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-18">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Kolom Kiri: Identitas, Headline, CTA */}
          <div className="lg:col-span-6">
            <div className="inline-flex flex-wrap items-center gap-2 border-l-2 border-[var(--alc-teal)] pl-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--alc-teal)] sm:text-xs">
              <span>Al-Muhzam Learning Center</span>
              <span aria-hidden="true">•</span>
              <span>Sejak {profile.foundedYear}</span>
            </div>

            <h1 className="mt-3 font-heading text-[1.75rem] font-bold leading-[1.2] tracking-tight text-[var(--alc-navy)] sm:mt-4 sm:text-4xl lg:text-[2.65rem]">
              {profile.heroTitle}
            </h1>

            <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-[var(--alc-ink-muted)] sm:mt-4 sm:text-base lg:text-[17px]">
              {profile.heroSubtitle}
            </p>

            {/* Penanda dua unit ringkas */}
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-y border-[var(--alc-border)] py-3 text-xs font-medium text-[var(--alc-navy)] sm:text-sm">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--alc-brick)]" aria-hidden="true" />
                <span>PAUD Al-Muhzam (2–6 Tahun)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--alc-teal)]" aria-hidden="true" />
                <span>Rumah Qur&apos;an Al-Muhzam</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              <Link
                to="/unit-pendidikan"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--alc-navy)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--alc-navy-deep)]"
              >
                <span>Kenali Unit Pendidikan</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <WhatsAppButton
                phoneNumber={contact.whatsappNumber}
                context="umum"
                label="Hubungi via WhatsApp"
                variant="outline"
              />
            </div>

            <p className="mt-4 hidden items-start gap-2 text-xs leading-relaxed text-[var(--alc-ink-subtle)] sm:flex">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--alc-teal)]" aria-hidden="true" />
              <span>{contact.address}</span>
            </p>
          </div>

          {/* Kolom Kanan: Kolase Foto Editorial Asli ALC dengan frame geometris halus */}
          <div className="relative lg:col-span-6">
            {/* Bentuk dekoratif halus di belakang foto (desktop/tablet) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 -right-3 hidden h-4/5 w-4/5 rounded-[var(--radius-md)] border border-[var(--alc-teal)]/25 bg-[var(--alc-warm)] sm:block"
            />

            {/* Mobile: komposisi 2 foto sejajar rasio 4:3 agar ringkas dan tidak memperpanjang scroll */}
            <div className="relative grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-12">
              {/* Foto Utama: Tampak Depan Gedung ALC */}
              <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white shadow-[var(--shadow-card)] lg:col-span-7">
                <div className="relative aspect-[4/3] lg:aspect-[3/4]">
                  <OptimizedImage
                    src="/galeri/bangunan/tampakdepan.jpeg"
                    alt="Tampak depan bangunan Al-Muhzam Learning Center di Perumahan Permata Puri Harmoni 1, Cileungsi"
                    width={1186}
                    height={1599}
                    priority
                    sizes="(max-width: 1024px) 48vw, 320px"
                    className="h-full w-full object-cover object-[50%_38%]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--alc-navy)]/85 via-[var(--alc-navy)]/30 to-transparent p-3 sm:p-4">
                    <p className="text-xs font-semibold text-white">Gedung Utama ALC</p>
                    <p className="text-[11px] text-slate-200">Cileungsi, Bogor</p>
                  </div>
                </div>
              </div>

              {/* Foto Pendamping */}
              <div className="flex flex-col gap-3 sm:gap-4 lg:col-span-5">
                <div className="h-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white shadow-[var(--shadow-subtle)] lg:h-auto">
                  <div className="relative aspect-[4/3] h-full lg:aspect-[3/4] lg:h-auto">
                    <OptimizedImage
                      src="/galeri/bangunan/fasilitas/ruangutama.jpeg"
                      alt="Ruang utama pembelajaran Al-Qur'an dan majelis taklim Al-Muhzam Learning Center"
                      width={1200}
                      height={1600}
                      priority
                      sizes="(max-width: 1024px) 48vw, 230px"
                      className="h-full w-full object-cover object-[50%_45%]"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent p-2.5 sm:p-3">
                      <p className="text-[11px] font-semibold text-white sm:text-xs">
                        Ruang Utama &amp; Majelis
                      </p>
                    </div>
                  </div>
                </div>

                <div className="hidden overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white shadow-[var(--shadow-subtle)] lg:block">
                  <div className="relative aspect-[4/3]">
                    <OptimizedImage
                      src="/galeri/bangunan/ruangkelas.jpeg"
                      alt="Teras dan akses ruang belajar Al-Muhzam Learning Center"
                      width={1599}
                      height={1186}
                      sizes="230px"
                      className="h-full w-full object-cover object-center"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 to-transparent p-2.5 sm:p-3">
                      <p className="text-[11px] font-semibold text-white sm:text-xs">
                        Area Beranda Kelas
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
