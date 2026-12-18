import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentHead } from '../../hooks/useDocumentHead';

export function NotFoundPage() {
  useDocumentHead({
    title: 'Halaman Tidak Ditemukan — Al-Muhzam Learning Center (ALC)',
    description: 'Halaman yang Anda tuju tidak tersedia di website Al-Muhzam Learning Center.',
    path: '/404',
    noIndex: true,
  });

  return (
    <section className="bg-[var(--alc-offwhite)] py-20 sm:py-28">
      <div className="mx-auto max-w-xl px-4 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--alc-brick)]">
          404 • Halaman Tidak Ditemukan
        </p>
        <h1 className="mt-3 font-heading text-3xl font-bold text-[var(--alc-navy)]">
          Halaman Tidak Tersedia
        </h1>
        <p className="mt-3 text-base text-[var(--alc-ink-muted)]">
          Maaf, halaman yang Anda buka tidak ditemukan atau alamat tautannya telah berpindah.
        </p>
        <Link
          to="/"
          className="mt-7 inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--alc-navy)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--alc-navy-deep)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>
    </section>
  );
}
