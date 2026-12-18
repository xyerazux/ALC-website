import { useEffect, useState } from 'react';
import { GraduationCap, Users } from 'lucide-react';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { useContactInfo } from '../../hooks/useSiteData';
import { fetchPublishedTeachers } from '../../services/publicContentService';
import type { TeacherProfile } from '../../types/content';
import { EmptyState } from '../../components/common/EmptyState';
import { OptimizedImage } from '../../components/common/OptimizedImage';
import { PageHeader } from '../../components/common/PageHeader';
import { WhatsAppButton } from '../../components/common/WhatsAppButton';

export function TeachersPage() {
  const [teachers, setTeachers] = useState<TeacherProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const { contact } = useContactInfo();

  useDocumentHead({
    title: 'Pengajar dan Pengelola — Al-Muhzam Learning Center (ALC)',
    description:
      'Mengenal tenaga pendidik dan pengelola Al-Muhzam Learning Center (PAUD Al-Muhzam dan Rumah Qur\'an Al-Muhzam).',
    path: '/pengajar',
  });

  useEffect(() => {
    let active = true;
    fetchPublishedTeachers()
      .then((rows) => {
        if (active) setTeachers(rows);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <PageHeader
        eyebrow="Tim Lembaga"
        title="Pengajar dan Pengelola ALC"
        description="Informasi profil tenaga pendidik PAUD Al-Muhzam, pengajar Al-Qur'an, dan pengelola Al-Muhzam Learning Center ditampilkan sesuai data resmi yang telah disetujui pihak lembaga."
        accentColor="teal"
      />

      <section className="bg-white py-11 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-72 animate-pulse rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-[var(--alc-offwhite)]"
                />
              ))}
            </div>
          ) : teachers.length === 0 ? (
            <EmptyState
              icon={Users}
              title="Data Resmi Pengajar & Pengelola Sedang Dilengkapi"
              description="Profil lengkap tenaga pendidik dan pengelola ALC akan ditampilkan di halaman ini setelah data dan foto resmi dikonfirmasi serta dipublikasikan oleh pengelola melalui dashboard admin."
              action={
                <WhatsAppButton
                  phoneNumber={contact.whatsappNumber}
                  context="umum"
                  label="Hubungi Pengelola via WhatsApp"
                />
              }
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {teachers.map((teacher) => (
                <article
                  key={teacher.id}
                  className="flex flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white shadow-[var(--shadow-subtle)]"
                >
                  <div className="aspect-[4/3] bg-[var(--alc-warm)]">
                    {teacher.photoUrl ? (
                      <OptimizedImage
                        src={teacher.photoUrl}
                        alt={`Foto ${teacher.fullName}`}
                        width={600}
                        height={450}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[var(--alc-navy)]/30">
                        <Users className="h-14 w-14" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--alc-teal)]">
                      {teacher.unitScope}
                    </span>
                    <h2 className="mt-1 font-heading text-lg font-bold text-[var(--alc-navy)]">
                      {teacher.fullName}
                    </h2>
                    <p className="text-sm font-medium text-[var(--alc-brick)]">{teacher.roleTitle}</p>

                    {teacher.educationOrCertification && (
                      <p className="mt-3 inline-flex items-start gap-2 text-xs text-[var(--alc-ink-muted)]">
                        <GraduationCap
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--alc-teal)]"
                          aria-hidden="true"
                        />
                        <span>{teacher.educationOrCertification}</span>
                      </p>
                    )}

                    {teacher.shortBio && (
                      <p className="mt-3 text-sm leading-relaxed text-[var(--alc-ink-muted)]">
                        {teacher.shortBio}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
