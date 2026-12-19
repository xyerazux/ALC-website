import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { DEFAULT_CONTACT_INFO } from '../../config/site';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import { saveContactInfoAdmin } from '../../services/adminContentService';
import { fetchContactInfo } from '../../services/publicContentService';
import type { ContactInfo } from '../../types/content';
import { isValidGoogleMapsEmbedUrl } from '../../utils/sanitize';
import { StatusToast, type ToastMessage } from '../../components/admin/StatusToast';

export function AdminSettingsPage() {
  const [contact, setContact] = useState<ContactInfo>(DEFAULT_CONTACT_INFO);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useDocumentHead({
    title: 'Kontak & Pengaturan Website — Dashboard Admin',
    description: 'Pengaturan alamat, WhatsApp, email, Instagram, dan peta lokasi ALC.',
    path: '/admin/pengaturan',
    noIndex: true,
  });

  useEffect(() => {
    fetchContactInfo()
      .then(setContact)
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setToast(null);
    try {
      await saveContactInfoAdmin(contact);
      setToast({
        type: 'success',
        text: 'Informasi kontak dan pengaturan website berhasil diperbarui.',
      });
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan pengaturan kontak.',
      });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-[var(--alc-ink-muted)]">Memuat pengaturan kontak...</p>;
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-[var(--alc-navy)]">
        Kontak &amp; Pengaturan Website
      </h1>
      <p className="mt-1 text-sm text-[var(--alc-ink-muted)]">
        Perubahan di sini otomatis memperbarui header, footer, tombol WhatsApp, dan halaman Kontak.
      </p>

      <div className="mt-5">
        <StatusToast message={toast} onDismiss={() => setToast(null)} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-5 sm:p-7"
      >
        <div>
          <label htmlFor="c-addr" className="block text-sm font-semibold text-[var(--alc-navy)]">
            Alamat Lengkap *
          </label>
          <textarea
            id="c-addr"
            rows={2}
            required
            value={contact.address}
            onChange={(e) => setContact({ ...contact, address: e.target.value })}
            className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="c-wa-disp" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Nomor WhatsApp (Tampilan) *
            </label>
            <input
              id="c-wa-disp"
              type="text"
              required
              value={contact.whatsappDisplay}
              onChange={(e) => setContact({ ...contact, whatsappDisplay: e.target.value })}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="c-wa-num" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Nomor WhatsApp (Format 628...) *
            </label>
            <input
              id="c-wa-num"
              type="text"
              required
              value={contact.whatsappNumber}
              onChange={(e) => setContact({ ...contact, whatsappNumber: e.target.value })}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="c-email" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Email Resmi *
            </label>
            <input
              id="c-email"
              type="email"
              required
              value={contact.email}
              onChange={(e) => setContact({ ...contact, email: e.target.value })}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="c-ig" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Username Instagram
            </label>
            <input
              id="c-ig"
              type="text"
              value={contact.instagramHandle}
              onChange={(e) => setContact({ ...contact, instagramHandle: e.target.value })}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label htmlFor="c-ig-url" className="block text-sm font-semibold text-[var(--alc-navy)]">
            Tautan Profil Instagram
          </label>
          <input
            id="c-ig-url"
            type="url"
            value={contact.instagramUrl}
            onChange={(e) => setContact({ ...contact, instagramUrl: e.target.value })}
            className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="c-maps-dir" className="block text-sm font-semibold text-[var(--alc-navy)]">
            Tautan Pencarian Google Maps
          </label>
          <input
            id="c-maps-dir"
            type="url"
            value={contact.googleMapsDirectUrl}
            onChange={(e) => setContact({ ...contact, googleMapsDirectUrl: e.target.value })}
            className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
          />
        </div>

        <div>
          <label htmlFor="c-maps-emb" className="block text-sm font-semibold text-[var(--alc-navy)]">
            Link Embed Google Maps Resmi (Opsional — isi setelah titik lokasi dikonfirmasi)
          </label>
          <input
            id="c-maps-emb"
            type="url"
            placeholder="https://www.google.com/maps/embed?pb=..."
            value={contact.googleMapsEmbedUrl ?? ''}
            onChange={(e) =>
              setContact({ ...contact, googleMapsEmbedUrl: e.target.value || null })
            }
            className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
          />
          {contact.googleMapsEmbedUrl?.trim() &&
            !isValidGoogleMapsEmbedUrl(contact.googleMapsEmbedUrl) && (
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--alc-brick)]">
                URL ini bukan tautan embed Google Maps yang valid. Gunakan URL dari menu
                Google Maps &rarr; Bagikan &rarr; Sematkan peta (dimulai dengan{' '}
                <code>https://www.google.com/maps/embed?pb=...</code>). Selama belum valid,
                halaman Kontak otomatis menampilkan tombol &ldquo;Buka Lokasi di Google Maps&rdquo;.
              </p>
            )}
        </div>

        <div>
          <label htmlFor="c-footer" className="block text-sm font-semibold text-[var(--alc-navy)]">
            Teks Ringkas di Footer Website
          </label>
          <textarea
            id="c-footer"
            rows={2}
            value={contact.footerNotice}
            onChange={(e) => setContact({ ...contact, footerNotice: e.target.value })}
            className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
          />
        </div>

        <div className="flex justify-end border-t border-[var(--alc-border)] pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--alc-navy)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--alc-navy-deep)] disabled:opacity-50"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
