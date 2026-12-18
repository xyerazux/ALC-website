import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { DEFAULT_EDUCATION_UNITS } from '../../config/site';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { saveEducationUnit } from '../../services/adminContentService';
import { fetchEducationUnits } from '../../services/publicContentService';
import type { EducationUnit } from '../../types/content';
import { ImageUploader } from '../../components/admin/ImageUploader';
import { StatusToast, type ToastMessage } from '../../components/admin/StatusToast';

export function AdminUnitsPage() {
  const [units, setUnits] = useState<EducationUnit[]>(DEFAULT_EDUCATION_UNITS);
  const [activeSlug, setActiveSlug] = useState<'paud-al-muhzam' | 'rumah-quran-al-muhzam'>(
    'paud-al-muhzam',
  );
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useDocumentHead({
    title: 'Kelola Unit Pendidikan — Dashboard Admin',
    description: 'Pengelolaan informasi PAUD Al-Muhzam dan Rumah Qur\'an Al-Muhzam.',
    path: '/admin/unit',
    noIndex: true,
  });

  useEffect(() => {
    fetchEducationUnits().then(setUnits);
  }, []);

  const currentUnit = units.find((u) => u.slug === activeSlug) ?? units[0];

  function updateCurrentUnit(patch: Partial<EducationUnit>) {
    if (!currentUnit) return;
    setUnits((prev) => prev.map((u) => (u.slug === currentUnit.slug ? { ...u, ...patch } : u)));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!currentUnit) return;
    setSaving(true);
    setToast(null);
    try {
      await saveEducationUnit(currentUnit);
      setToast({
        type: 'success',
        text: `Informasi unit ${currentUnit.name} berhasil disimpan.`,
      });
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan informasi unit.',
      });
    } finally {
      setSaving(false);
    }
  }

  if (!currentUnit) return null;

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-[var(--alc-navy)]">
        Kelola Unit Pendidikan ALC
      </h1>
      <p className="mt-1 text-sm text-[var(--alc-ink-muted)]">
        Perbarui deskripsi profil PAUD Al-Muhzam dan Rumah Qur&apos;an Al-Muhzam (tanpa katalog
        kelas atau jadwal).
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {units.map((u) => (
          <button
            key={u.slug}
            type="button"
            onClick={() => setActiveSlug(u.slug)}
            className={`min-h-[40px] rounded-[var(--radius-sm)] px-4 py-2 text-sm font-semibold ${
              activeSlug === u.slug
                ? 'bg-[var(--alc-navy)] text-white'
                : 'border border-[var(--alc-border)] bg-white text-[var(--alc-navy)]'
            }`}
          >
            {u.name}
          </button>
        ))}
      </div>

      <div className="mt-5">
        <StatusToast message={toast} onDismiss={() => setToast(null)} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-5 sm:p-7"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="unit-name" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Nama Unit
            </label>
            <input
              id="unit-name"
              type="text"
              required
              value={currentUnit.name}
              onChange={(e) => updateCurrentUnit({ name: e.target.value })}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="unit-sub" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Subjudul
            </label>
            <input
              id="unit-sub"
              type="text"
              required
              value={currentUnit.subtitle}
              onChange={(e) => updateCurrentUnit({ subtitle: e.target.value })}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="unit-badge" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Label Penanda
            </label>
            <input
              id="unit-badge"
              type="text"
              required
              value={currentUnit.badgeText}
              onChange={(e) => updateCurrentUnit({ badgeText: e.target.value })}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="unit-aud" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Rentang Usia / Sasaran
            </label>
            <input
              id="unit-aud"
              type="text"
              required
              value={currentUnit.ageOrAudience}
              onChange={(e) => updateCurrentUnit({ ageOrAudience: e.target.value })}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="unit-short" className="block text-sm font-semibold text-[var(--alc-navy)]">
            Ringkasan di Beranda
          </label>
          <textarea
            id="unit-short"
            rows={2}
            required
            value={currentUnit.shortDescription}
            onChange={(e) => updateCurrentUnit({ shortDescription: e.target.value })}
            className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="unit-full" className="block text-sm font-semibold text-[var(--alc-navy)]">
            Deskripsi Lengkap (pisahkan paragraf dengan satu baris kosong)
          </label>
          <textarea
            id="unit-full"
            rows={5}
            required
            value={currentUnit.fullDescription.join('\n\n')}
            onChange={(e) =>
              updateCurrentUnit({
                fullDescription: e.target.value.split(/\n{2,}/).filter(Boolean),
              })
            }
            className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="unit-act" className="block text-sm font-semibold text-[var(--alc-navy)]">
            Daftar Fokus Kegiatan (satu poin per baris)
          </label>
          <textarea
            id="unit-act"
            rows={4}
            value={currentUnit.activities.join('\n')}
            onChange={(e) =>
              updateCurrentUnit({
                activities: e.target.value.split('\n').filter(Boolean),
              })
            }
            className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="unit-note" className="block text-sm font-semibold text-[var(--alc-navy)]">
            Catatan Informasi / Ajakan Konsultasi WhatsApp
          </label>
          <textarea
            id="unit-note"
            rows={2}
            value={currentUnit.methodologyNote}
            onChange={(e) => updateCurrentUnit({ methodologyNote: e.target.value })}
            className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
          />
        </div>

        <ImageUploader
          label="Foto Utama Unit"
          currentUrl={currentUnit.featuredImageUrl}
          folder="unit"
          onUploaded={(url) => updateCurrentUnit({ featuredImageUrl: url })}
        />

        <div className="flex justify-end border-t border-[var(--alc-border)] pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--alc-navy)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--alc-navy-deep)] disabled:opacity-50"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'Menyimpan...' : `Simpan ${currentUnit.name}`}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
