import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  FileEdit,
  Image,
  Newspaper,
  Settings,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { fetchAdminStats } from '../../services/adminContentService';
import type { AdminStats } from '../../types/content';

export function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats>({
    publishedArticles: 0,
    draftArticles: 0,
    galleryItems: 0,
    galleryVideos: 0,
    teachersCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useDocumentHead({
    title: 'Ringkasan Dashboard Admin — ALC',
    description: 'Ringkasan pengelolaan konten website Al-Muhzam Learning Center.',
    path: '/admin',
    noIndex: true,
  });

  useEffect(() => {
    fetchAdminStats()
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const quickLinks = [
    {
      title: 'Profil, Visi & Misi ALC',
      desc: 'Ubah teks beranda, profil lembaga, sejarah, visi, misi, dan keunggulan.',
      to: '/admin/profil',
      icon: Building2,
    },
    {
      title: 'Unit Pendidikan',
      desc: 'Perbarui informasi PAUD Al-Muhzam dan Rumah Qur\'an Al-Muhzam.',
      to: '/admin/unit',
      icon: BookOpen,
    },
    {
      title: 'Pengajar & Pengelola',
      desc: 'Tambah, ubah, atau terbitkan profil tenaga pendidik dan pengelola.',
      to: '/admin/pengajar',
      icon: Users,
    },
    {
      title: 'Galeri Foto & Video',
      desc: 'Unggah foto dokumentasi dan kelola video YouTube / YouTube Shorts lembaga.',
      to: '/admin/galeri',
      icon: Image,
    },
    {
      title: 'Artikel & Pengumuman',
      desc: 'Tulis berita lembaga, simpan sebagai draft, atau terbitkan ke publik.',
      to: '/admin/artikel',
      icon: Newspaper,
    },
    {
      title: 'Kontak & Pengaturan',
      desc: 'Kelola nomor WhatsApp, alamat, email, Instagram, dan tautan Google Maps.',
      to: '/admin/pengaturan',
      icon: Settings,
    },
  ];

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-[var(--alc-navy)] sm:text-3xl">
        Ringkasan Pengelolaan Website
      </h1>
      <p className="mt-1.5 text-sm text-[var(--alc-ink-muted)]">
        Kelola profil lembaga, unit pendidikan, dokumentasi foto, artikel, dan informasi kontak
        Al-Muhzam Learning Center dengan mudah.
      </p>

      {/* Ringkasan Statistik */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--alc-ink-subtle)]">
            <span>Artikel Terbit</span>
            <Newspaper className="h-4 w-4 text-[var(--alc-teal)]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-[var(--alc-navy)]">
            {loading ? '—' : stats.publishedArticles}
          </p>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--alc-ink-subtle)]">
            <span>Draft Artikel</span>
            <FileEdit className="h-4 w-4 text-amber-600" aria-hidden="true" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-[var(--alc-navy)]">
            {loading ? '—' : stats.draftArticles}
          </p>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--alc-ink-subtle)]">
            <span>Foto Galeri</span>
            <Image className="h-4 w-4 text-[var(--alc-navy)]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-[var(--alc-navy)]">
            {loading ? '—' : stats.galleryItems}
          </p>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--alc-ink-subtle)]">
            <span>Video Galeri</span>
            <Image className="h-4 w-4 text-[var(--alc-teal)]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-[var(--alc-navy)]">
            {loading ? '—' : stats.galleryVideos}
          </p>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[var(--alc-ink-subtle)]">
            <span>Data Pengajar</span>
            <Users className="h-4 w-4 text-[var(--alc-brick)]" aria-hidden="true" />
          </div>
          <p className="mt-2 font-heading text-3xl font-bold text-[var(--alc-navy)]">
            {loading ? '—' : stats.teachersCount}
          </p>
        </div>
      </div>

      {/* Menu Cepat */}
      <h2 className="mt-10 font-heading text-lg font-bold text-[var(--alc-navy)]">
        Menu Pengelolaan Konten
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {quickLinks.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className="group flex flex-col justify-between rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-5 transition-colors hover:border-[var(--alc-teal)]"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--alc-navy-soft)] text-[var(--alc-navy)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-heading text-base font-bold text-[var(--alc-navy)]">
                  {item.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--alc-ink-muted)]">
                  {item.desc}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--alc-teal)] group-hover:underline">
                <span>Buka Pengelolaan</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
