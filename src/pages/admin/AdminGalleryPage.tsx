import { useEffect, useState, type FormEvent } from 'react';
import { Camera, Film, Image as ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import {
  deleteGalleryItemAdmin,
  fetchAllGalleryAdmin,
  upsertGalleryItemAdmin,
} from '../../services/adminContentService';
import type { GalleryCategory, GalleryItem } from '../../types/content';
import { AdminVideoManager } from '../../components/admin/AdminVideoManager';
import { ImageUploader } from '../../components/admin/ImageUploader';
import { StatusToast, type ToastMessage } from '../../components/admin/StatusToast';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';

const CATEGORIES: GalleryCategory[] = [
  'Bangunan',
  'Fasilitas',
  'PAUD Al-Muhzam',
  'Rumah Qur\'an Al-Muhzam',
  'Majelis Taklim & Keagamaan',
  'Kegiatan Masyarakat',
];

interface GalleryFormState {
  id?: string;
  title: string;
  caption: string;
  category: GalleryCategory;
  imageUrl: string;
  width: number;
  height: number;
  isFeaturedHome: boolean;
  isPublished: boolean;
  sortOrder: number;
}

const EMPTY_FORM: GalleryFormState = {
  title: '',
  caption: '',
  category: 'PAUD Al-Muhzam',
  imageUrl: '',
  width: 1200,
  height: 900,
  isFeaturedHome: false,
  isPublished: true,
  sortOrder: 1,
};

export function AdminGalleryPage() {
  const [activeTab, setActiveTab] = useState<'foto' | 'video'>('foto');
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [form, setForm] = useState<GalleryFormState>(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useDocumentHead({
    title: 'Kelola Galeri & Dokumentasi — Dashboard Admin',
    description: 'Unggah dan kelola foto bangunan, fasilitas, dan kegiatan ALC.',
    path: '/admin/galeri',
    noIndex: true,
  });

  async function loadGallery() {
    setLoading(true);
    try {
      setItems(await fetchAllGalleryAdmin());
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memuat daftar galeri.',
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadGallery();
  }, []);

  function startEdit(item: GalleryItem) {
    setForm({
      id: item.id,
      title: item.title,
      caption: item.caption,
      category: item.category,
      imageUrl: item.imageUrl,
      width: item.width,
      height: item.height,
      isFeaturedHome: item.isFeaturedHome,
      isPublished: item.isPublished,
      sortOrder: item.sortOrder,
    });
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.imageUrl) {
      setToast({ type: 'error', text: 'Silakan unggah foto terlebih dahulu sebelum menyimpan.' });
      return;
    }

    setSaving(true);
    setToast(null);
    try {
      await upsertGalleryItemAdmin(form);
      setToast({
        type: 'success',
        text: form.id ? 'Dokumentasi galeri berhasil diperbarui.' : 'Foto baru berhasil ditambahkan.',
      });
      setForm(EMPTY_FORM);
      setShowForm(false);
      await loadGallery();
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan foto galeri.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteGalleryItemAdmin(deleteTarget.id);
      setToast({ type: 'success', text: `Foto "${deleteTarget.title}" berhasil dihapus.` });
      setDeleteTarget(null);
      await loadGallery();
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus foto.',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[var(--alc-navy)]">
            Kelola Galeri &amp; Dokumentasi
          </h1>
          <p className="mt-1 text-sm text-[var(--alc-ink-muted)]">
            Kelola dokumentasi foto dan video YouTube resmi Al-Muhzam Learning Center.
          </p>
        </div>

        {/* Sub-navigasi Galeri: Foto / Video */}
        <div
          className="inline-flex rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-1"
          role="tablist"
          aria-label="Jenis konten galeri"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'foto'}
            onClick={() => setActiveTab('foto')}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-[var(--radius-sm)] px-4 py-1.5 text-sm font-semibold transition-colors ${
              activeTab === 'foto'
                ? 'bg-[var(--alc-navy)] text-white'
                : 'text-[var(--alc-ink-muted)] hover:bg-[var(--alc-warm)]'
            }`}
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>Foto</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'video'}
            onClick={() => setActiveTab('video')}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-[var(--radius-sm)] px-4 py-1.5 text-sm font-semibold transition-colors ${
              activeTab === 'video'
                ? 'bg-[var(--alc-navy)] text-white'
                : 'text-[var(--alc-ink-muted)] hover:bg-[var(--alc-warm)]'
            }`}
          >
            <Film className="h-4 w-4" aria-hidden="true" />
            <span>Video</span>
          </button>
        </div>
      </div>

      {activeTab === 'video' ? (
        <div className="mt-6">
          <AdminVideoManager />
        </div>
      ) : (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-[var(--alc-ink-muted)]">
              Unggah foto dokumentasi resmi ALC. Pastikan foto anak-anak telah mendapat izin pihak
              berwenang.
            </p>
            <button
              type="button"
              onClick={() => {
                setForm({ ...EMPTY_FORM, sortOrder: items.length + 1 });
                setShowForm(true);
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--alc-navy)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--alc-navy-deep)]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Foto Galeri</span>
            </button>
          </div>

      <div className="mt-5">
        <StatusToast message={toast} onDismiss={() => setToast(null)} />
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 space-y-4 rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-5 sm:p-6"
        >
          <h2 className="font-heading text-lg font-bold text-[var(--alc-navy)]">
            {form.id ? 'Ubah Dokumentasi Foto' : 'Unggah Foto Baru'}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="g-title" className="block text-sm font-semibold text-[var(--alc-navy)]">
                Judul Foto *
              </label>
              <input
                id="g-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="g-cat" className="block text-sm font-semibold text-[var(--alc-navy)]">
                Kategori *
              </label>
              <select
                id="g-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as GalleryCategory })}
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-3.5 py-2 text-sm"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="g-caption" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Deskripsi / Keterangan Foto
            </label>
            <textarea
              id="g-caption"
              rows={2}
              value={form.caption}
              onChange={(e) => setForm({ ...form, caption: e.target.value })}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>

          <ImageUploader
            label="File Foto *"
            currentUrl={form.imageUrl || null}
            folder="galeri"
            onUploaded={(url, dims) =>
              setForm({
                ...form,
                imageUrl: url,
                width: dims?.width ?? form.width,
                height: dims?.height ?? form.height,
              })
            }
          />

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--alc-ink)]">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                className="h-4 w-4"
              />
              <span>Tampilkan di halaman Galeri</span>
            </label>

            <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--alc-ink)]">
              <input
                type="checkbox"
                checked={form.isFeaturedHome}
                onChange={(e) => setForm({ ...form, isFeaturedHome: e.target.checked })}
                className="h-4 w-4"
              />
              <span>Tampilkan sebagai foto pilihan di Beranda</span>
            </label>
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-[var(--alc-border)] pt-4">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setForm(EMPTY_FORM);
              }}
              className="min-h-[40px] rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-4 py-2 text-sm font-medium"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[40px] rounded-[var(--radius-sm)] bg-[var(--alc-navy)] px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan Foto'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-[var(--alc-ink-muted)]">Memuat galeri...</p>
      ) : items.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="Belum Ada Foto di Database"
          description="Unggah dokumentasi foto kegiatan, bangunan, atau fasilitas ALC melalui tombol Tambah Foto Galeri."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white"
            >
              <div className="aspect-[4/3] bg-[var(--alc-warm)]">
                <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="font-semibold uppercase text-[var(--alc-teal)]">
                    {item.category}
                  </span>
                  {item.isFeaturedHome && (
                    <span className="rounded bg-[var(--alc-navy-soft)] px-1.5 py-0.5 font-semibold text-[var(--alc-navy)]">
                      Beranda
                    </span>
                  )}
                </div>
                <h3 className="mt-1 font-heading text-sm font-bold text-[var(--alc-navy)]">
                  {item.title}
                </h3>
                <p className="mt-1 line-clamp-2 flex-1 text-xs text-[var(--alc-ink-muted)]">
                  {item.caption}
                </p>

                <div className="mt-3 flex items-center gap-2 border-t border-[var(--alc-border)] pt-3">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-[var(--radius-sm)] border border-[var(--alc-border)] text-xs font-semibold text-[var(--alc-navy)] hover:bg-[var(--alc-warm)]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Ubah</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-[var(--radius-sm)] border border-red-200 px-3 text-xs font-semibold text-[var(--alc-brick)] hover:bg-[var(--alc-brick-soft)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Foto Galeri?"
        message={`Apakah Anda yakin ingin menghapus "${deleteTarget?.title ?? ''}" dari galeri website?`}
        loading={saving}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
        </div>
      )}
    </div>
  );
}
