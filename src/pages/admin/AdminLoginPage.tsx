import { useState, type FormEvent } from 'react';
import { ArrowLeft, Lock, ShieldAlert } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { env } from '../../config/env';
import { useAuth } from '../../hooks/useAuth';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { signInAdmin } from '../../services/authService';
import { BrandLogo } from '../../components/common/BrandLogo';

export function AdminLoginPage() {
  const { user, isAdmin, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useDocumentHead({
    title: 'Masuk Pengelola Konten — Al-Muhzam Learning Center (ALC)',
    description: 'Halaman login pengelola konten resmi website Al-Muhzam Learning Center.',
    path: '/admin/login',
    noIndex: true,
  });

  if (!loading && user && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const result = await signInAdmin(email, password);
      if (!result.ok) {
        setError(result.message);
        return;
      }
      navigate('/admin', { replace: true });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[var(--alc-offwhite)] px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-block" aria-label="Kembali ke Beranda">
            <BrandLogo variant="header" showText={false} />
          </Link>
          <h1 className="mt-4 font-heading text-2xl font-bold text-[var(--alc-navy)]">
            Masuk Dashboard Admin ALC
          </h1>
          <p className="mt-1.5 text-sm text-[var(--alc-ink-muted)]">
            Khusus pengelola konten resmi Al-Muhzam Learning Center.
          </p>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-6 shadow-[var(--shadow-subtle)] sm:p-7">
          {!env.isSupabaseConfigured && (
            <div className="mb-5 flex items-start gap-2.5 rounded-[var(--radius-sm)] border border-amber-300 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <div>
                <strong>Backend Supabase belum terhubung.</strong> Isi{' '}
                <code>VITE_SUPABASE_URL</code> dan <code>VITE_SUPABASE_ANON_KEY</code> pada file{' '}
                <code>.env</code> sesuai panduan <code>docs/SUPABASE_SETUP.md</code> untuk
                mengaktifkan login admin.
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-[var(--radius-sm)] border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-900"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-semibold text-[var(--alc-navy)]"
              >
                Email Pengelola
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@contoh.com"
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-3.5 py-2.5 text-sm text-[var(--alc-ink)] focus:border-[var(--alc-teal)]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-semibold text-[var(--alc-navy)]"
              >
                Kata Sandi
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-3.5 py-2.5 text-sm text-[var(--alc-ink)] focus:border-[var(--alc-teal)]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !env.isSupabaseConfigured}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--alc-navy)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--alc-navy-deep)] disabled:opacity-50"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? 'Memeriksa Akun...' : 'Masuk ke Dashboard'}</span>
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[var(--alc-ink-subtle)]">
            Pendaftaran akun admin tidak tersedia secara publik demi keamanan data lembaga.
          </p>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--alc-teal)] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Website Publik ALC</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
