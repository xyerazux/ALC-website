import { ExternalLink, Instagram, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { useContactInfo } from '../../hooks/useSiteData';
import { PageHeader } from '../../components/common/PageHeader';
import { WhatsAppButton } from '../../components/common/WhatsAppButton';
import { isValidGoogleMapsEmbedUrl } from '../../utils/sanitize';

export function ContactPage() {
  const { contact } = useContactInfo();

  useDocumentHead({
    title: 'Kontak dan Lokasi — Al-Muhzam Learning Center (ALC)',
    description:
      'Alamat, nomor WhatsApp resmi (0838 0814 0733), email, dan Instagram Al-Muhzam Learning Center (ALC) di Cileungsi, Bogor.',
    path: '/kontak',
  });

  const hasSafeEmbedMap = isValidGoogleMapsEmbedUrl(contact.googleMapsEmbedUrl);

  return (
    <>
      <PageHeader
        eyebrow="Hubungi Kami"
        title="Kontak Al-Muhzam Learning Center"
        description="Untuk pertanyaan umum mengenai lembaga, konsultasi terkait PAUD Al-Muhzam, maupun informasi kegiatan Rumah Qur'an Al-Muhzam, silakan hubungi pengelola melalui kanal resmi berikut."
        accentColor="teal"
      />

      <section className="bg-white py-11 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          {/* Informasi Kontak Resmi */}
          <div className="space-y-6 lg:col-span-6">
            <div className="rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-[var(--alc-offwhite)] p-5 sm:p-7">
              <h2 className="font-heading text-xl font-bold text-[var(--alc-navy)]">
                Saluran Komunikasi Resmi
              </h2>

              <dl className="mt-5 space-y-4 divide-y divide-[var(--alc-border)]">
                <div className="flex items-start gap-3.5 pt-1">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[var(--alc-teal)]" aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--alc-ink-subtle)]">
                      Alamat Lembaga
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-[var(--alc-ink)] sm:text-base">
                      {contact.address}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 pt-4">
                  <MessageCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-[var(--alc-teal)]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--alc-ink-subtle)]">
                      WhatsApp Resmi
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[var(--alc-navy)] sm:text-base">
                      {contact.whatsappDisplay}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 pt-4">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[var(--alc-teal)]" aria-hidden="true" />
                  <div className="min-w-0">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--alc-ink-subtle)]">
                      Email
                    </dt>
                    <dd className="mt-1 break-all text-sm sm:text-base">
                      <a
                        href={`mailto:${contact.email}`}
                        className="font-medium text-[var(--alc-navy)] hover:text-[var(--alc-teal)] hover:underline"
                      >
                        {contact.email}
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 pt-4">
                  <Instagram
                    className="mt-0.5 h-5 w-5 shrink-0 text-[var(--alc-teal)]"
                    aria-hidden="true"
                  />
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--alc-ink-subtle)]">
                      Instagram Resmi
                    </dt>
                    <dd className="mt-1 text-sm sm:text-base">
                      <a
                        href={contact.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-medium text-[var(--alc-navy)] hover:text-[var(--alc-teal)] hover:underline"
                      >
                        <span>{contact.instagramHandle}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            {/* Pilihan Pesan WhatsApp Kontekstual */}
            <div className="rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-5 shadow-[var(--shadow-subtle)] sm:p-7">
              <h2 className="font-heading text-lg font-bold text-[var(--alc-navy)]">
                Hubungi Melalui WhatsApp Sesuai Keperluan
              </h2>
              <p className="mt-1.5 text-sm text-[var(--alc-ink-muted)]">
                Pilih topik pertanyaan agar pengelola dapat merespons dengan lebih cepat dan tepat.
              </p>

              <div className="mt-4 flex flex-col gap-2.5">
                <WhatsAppButton
                  phoneNumber={contact.whatsappNumber}
                  context="umum"
                  label="Pertanyaan Umum Mengenai ALC"
                  variant="primary"
                  className="justify-start"
                />
                <WhatsAppButton
                  phoneNumber={contact.whatsappNumber}
                  context="paud"
                  label="Konsultasi Informasi PAUD Al-Muhzam"
                  variant="outline"
                  className="justify-start"
                />
                <WhatsAppButton
                  phoneNumber={contact.whatsappNumber}
                  context="rumah-quran"
                  label="Informasi Kegiatan Rumah Qur'an Al-Muhzam"
                  variant="outline"
                  className="justify-start"
                />
              </div>
            </div>
          </div>

          {/* Lokasi & Peta */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white shadow-[var(--shadow-subtle)]">
              <div className="border-b border-[var(--alc-border)] bg-[var(--alc-offwhite)] px-5 py-4 sm:px-6">
                <h2 className="font-heading text-lg font-bold text-[var(--alc-navy)] sm:text-xl">
                  Lokasi Al-Muhzam Learning Center
                </h2>
                <p className="mt-1 text-xs text-[var(--alc-ink-muted)] sm:text-sm">
                  {contact.address}
                </p>
              </div>

              {hasSafeEmbedMap && contact.googleMapsEmbedUrl ? (
                <div className="aspect-[4/3] w-full bg-[var(--alc-warm)]">
                  <iframe
                    title="Peta Lokasi Al-Muhzam Learning Center"
                    src={contact.googleMapsEmbedUrl}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              ) : (
                <div className="bg-[var(--alc-warm)] islamic-geo-light p-5 sm:p-7">
                  <div className="rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-5 sm:p-6">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--alc-navy-soft)] text-[var(--alc-navy)]">
                        <MapPin className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-heading text-base font-bold text-[var(--alc-navy)]">
                          Petunjuk Arah melalui Google Maps
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--alc-ink-muted)]">
                          Gunakan tombol di bawah untuk membuka lokasi Al-Muhzam Learning Center di
                          aplikasi atau halaman Google Maps. Anda juga dapat menghubungi pengelola
                          via WhatsApp apabila memerlukan patokan rute menuju lokasi.
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-3">
                      <a
                        href={contact.googleMapsDirectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--alc-navy)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--alc-navy-deep)]"
                      >
                        <MapPin className="h-4 w-4" aria-hidden="true" />
                        <span>Buka Lokasi di Google Maps</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
