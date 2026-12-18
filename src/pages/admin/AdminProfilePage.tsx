import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { DEFAULT_SITE_PROFILE } from '../../config/site';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { saveSiteProfile } from '../../services/adminContentService';
import { fetchSiteProfile } from '../../services/publicContentService';
import type { SiteProfile } from '../../types/content';
import { StatusToast, type ToastMessage } from '../../components/admin/StatusToast';

export function AdminProfilePage() {
  const [profile, setProfile] = useState<SiteProfile>(DEFAULT_SITE_PROFILE);
  const [fullProfileText, setFullProfileText] = useState('');
  const [historyText, setHistoryText] = useState('');
  const [missionsText, setMissionsText] = useState('');
  const [valuesText, setValuesText] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useDocumentHead({
    title: 'Kelola Profil ALC — Dashboard Admin',
    description: 'Pengaturan profil, sejarah, visi, dan misi Al-Muhzam Learning Center.',
    path: '/admin/profil',
    noIndex: true,
  });

  useEffect(() => {
    fetchSiteProfile()
      .then((data) => {
        setProfile(data);
        setFullProfileText(data.fullProfile.join('\n\n'));
        setHistoryText(data.historySummary.join('\n\n'));
        setMissionsText(data.missions.join('\n'));
        setValuesText(data.valuesAndStrengths.join('\n'));
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setToast(null);
    try {
      await saveSiteProfile({
        ...profile,
        fullProfile: fullProfileText.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean),
        historySummary: historyText.split(/\n{2,}/).map((s) => s.trim()).filter(Boolean),
        missions: missionsText.split('\n').map((s) => s.trim()).filter(Boolean),
        valuesAndStrengths: valuesText.split('\n').map((s) => s.trim()).filter(Boolean),
      });
      setToast({
        type: 'success',
        text: 'Perubahan profil ALC berhasil disimpan dan langsung diperbarui pada website publik.',
      });
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan profil.',
      });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-[var(--alc-ink-muted)]">Memuat data profil lembaga...</p>;
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-[var(--alc-navy)]">
        Kelola Profil, Sejarah, Visi &amp; Misi ALC
      </h1>
      <p className="mt-1 text-sm text-[var(--alc-ink-muted)]">
        Seluruh perubahan di halaman ini tampil di Beranda dan halaman Tentang ALC.
      </p>

      <div className="mt-6">
        <StatusToast message={toast} onDismiss={() => setToast(null)} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-5 sm:p-7"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="inst-name" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Nama Lembaga
            </label>
            <input
              id="inst-name"
              type="text"
              required
              value={profile.institutionName}
              onChange={(e) => setProfile({ ...profile, institutionName: e.target.value })}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="founded-year" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Tahun Berdiri
            </label>
            <input
              id="founded-year"
              type="text"
              required
              value={profile.foundedYear}
              onChange={(e) => setProfile({ ...profile, foundedYear: e.target.value })}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="hero-title" className="block text-sm font-semibold text-[var(--alc-navy)]">
            Judul Utama Beranda (Hero)
          </label>
          <input
            id="hero-title"
            type="text"
            required
            value={profile.heroTitle}
            onChange={(e) => setProfile({ ...profile, heroTitle: e.target.value })}
            className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="hero-subtitle" className="block text-sm font-semibold text-[var(--alc-navy)]">
            Deskripsi Singkat Beranda
          </label>
          <textarea
            id="hero-subtitle"
            rows={3}
            required
            value={profile.heroSubtitle}
            onChange={(e) => setProfile({ ...profile, heroSubtitle: e.target.value })}
            className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="short-intro" className="block text-sm font-semibold text-[var(--alc-navy)]">
            Pengenalan Singkat Lembaga
          </label>
          <textarea
            id="short-intro"
            rows={3}
            required
            value={profile.shortIntro}
            onChange={(e) => setProfile({ ...profile, shortIntro: e.target.value })}
            className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="full-profile" className="block text-sm font-semibold text-[var(--alc-navy)]">
            Profil Lengkap (pisahkan paragraf dengan satu baris kosong)
          </label>
          <textarea
            id="full-profile"
            rows={6}
            required
            value={fullProfileText}
            onChange={(e) => setFullProfileText(e.target.value)}
            className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="history-text" className="block text-sm font-semibold text-[var(--alc-navy)]">
            Sejarah Lembaga (pisahkan paragraf dengan satu baris kosong)
          </label>
          <textarea
            id="history-text"
            rows={5}
            required
            value={historyText}
            onChange={(e) => setHistoryText(e.target.value)}
            className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="vision" className="block text-sm font-semibold text-[var(--alc-navy)]">
            Visi Lembaga
          </label>
          <textarea
            id="vision"
            rows={2}
            required
            value={profile.vision}
            onChange={(e) => setProfile({ ...profile, vision: e.target.value })}
            className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="missions" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Misi Lembaga (satu poin per baris)
            </label>
            <textarea
              id="missions"
              rows={6}
              required
              value={missionsText}
              onChange={(e) => setMissionsText(e.target.value)}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="values" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Nilai &amp; Keunggulan (satu poin per baris)
            </label>
            <textarea
              id="values"
              rows={6}
              required
              value={valuesText}
              onChange={(e) => setValuesText(e.target.value)}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="loc-rel" className="block text-sm font-semibold text-[var(--alc-navy)]">
            Catatan Hubungan Lokasi PAUD &amp; Rumah Qur&apos;an
          </label>
          <textarea
            id="loc-rel"
            rows={2}
            required
            value={profile.locationRelationshipNote}
            onChange={(e) => setProfile({ ...profile, locationRelationshipNote: e.target.value })}
            className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
          />
        </div>

        <div className="flex justify-end border-t border-[var(--alc-border)] pt-5">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--alc-navy)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--alc-navy-deep)] disabled:opacity-50"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Profil ALC'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
