import { useEffect, useState, type FormEvent } from 'react';
import { Newspaper, Pencil, Plus, Trash2 } from 'lucide-react';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import {
  deleteArticleAdmin,
  fetchAllArticlesAdmin,
  upsertArticleAdmin,
} from '../../services/adminContentService';
import type { Article, ArticleCategory } from '../../types/content';
import { formatDateId, slugify } from '../../utils/format';
import { ImageUploader } from '../../components/admin/ImageUploader';
import { StatusToast, type ToastMessage } from '../../components/admin/StatusToast';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';

const ARTICLE_CATEGORIES: ArticleCategory[] = [
  'Berita Lembaga',
  'Pengumuman',
  'Dokumentasi Kegiatan',
  'Pendidikan Islam',
  'Seputar Al-Qur\'an',
  'Kegiatan Dakwah',
];

interface ArticleFormState {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: ArticleCategory;
  thumbnailUrl: string | null;
  status: 'draft' | 'published';
  seoTitle: string;
  seoDescription: string;
}

const EMPTY_FORM: ArticleFormState = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  category: 'Berita Lembaga',
  thumbnailUrl: null,
  status: 'draft',
  seoTitle: '',
  seoDescription: '',
};

export function AdminArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [form, setForm] = useState<ArticleFormState>(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Article | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useDocumentHead({
    title: 'Kelola Artikel & Pengumuman — Dashboard Admin',
    description: 'Buat, edit, terbitkan, atau simpan draft artikel ALC.',
    path: '/admin/artikel',
    noIndex: true,
  });

  async function loadArticles() {
    setLoading(true);
    try {
      setArticles(await fetchAllArticlesAdmin());
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memuat artikel.',
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadArticles();
  }, []);

  function startEdit(article: Article) {
    // Kembalikan paragraf HTML sederhana agar nyaman disunting kembali oleh admin awam
    const plainContent = article.content
      .replace(/<\/p>\s*<p>/gi, '\n\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/?p>/gi, '');

    setForm({
      id: article.id,
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt,
      content: plainContent,
      category: article.category,
      thumbnailUrl: article.thumbnailUrl,
      status: article.status,
      seoTitle: article.seoTitle ?? '',
      seoDescription: article.seoDescription ?? '',
    });
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setToast(null);
    try {
      await upsertArticleAdmin({
        id: form.id,
        title: form.title,
        slug: form.slug || slugify(form.title),
        excerpt: form.excerpt,
        content: form.content,
        category: form.category,
        thumbnailUrl: form.thumbnailUrl,
        status: form.status,
        seoTitle: form.seoTitle || null,
        seoDescription: form.seoDescription || null,
      });
      setToast({
        type: 'success',
        text:
          form.status === 'published'
            ? 'Artikel berhasil diterbitkan di website publik.'
            : 'Artikel berhasil disimpan sebagai draft.',
      });
      setForm(EMPTY_FORM);
      setShowForm(false);
      await loadArticles();
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan artikel.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteArticleAdmin(deleteTarget.id);
      setToast({ type: 'success', text: `Artikel "${deleteTarget.title}" telah dihapus.` });
      setDeleteTarget(null);
      await loadArticles();
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus artikel.',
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
            Kelola Artikel &amp; Pengumuman
          </h1>
          <p className="mt-1 text-sm text-[var(--alc-ink-muted)]">
            Tulis berita lembaga, pengumuman resmi, atau artikel edukasi Islam.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_FORM);
            setShowForm(true);
          }}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--alc-navy)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--alc-navy-deep)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tulis Artikel Baru</span>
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
            {form.id ? 'Sunting Artikel' : 'Artikel Baru'}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="a-title" className="block text-sm font-semibold text-[var(--alc-navy)]">
                Judul Artikel *
              </label>
              <input
                id="a-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => {
                  const newTitle = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    title: newTitle,
                    slug: prev.id ? prev.slug : slugify(newTitle),
                  }));
                }}
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="a-slug" className="block text-sm font-semibold text-[var(--alc-navy)]">
                Alamat Tautan (Slug) *
              </label>
              <input
                id="a-slug"
                type="text"
                required
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="a-cat" className="block text-sm font-semibold text-[var(--alc-navy)]">
                Kategori
              </label>
              <select
                id="a-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as ArticleCategory })}
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-3.5 py-2 text-sm"
              >
                {ARTICLE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="a-status" className="block text-sm font-semibold text-[var(--alc-navy)]">
                Status Publikasi
              </label>
              <select
                id="a-status"
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as 'draft' | 'published' })
                }
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-3.5 py-2 text-sm"
              >
                <option value="draft">Simpan sebagai Draft (Belum Tampil Publik)</option>
                <option value="published">Terbitkan di Website Publik</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="a-excerpt" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Ringkasan Singkat *
            </label>
            <textarea
              id="a-excerpt"
              rows={2}
              required
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="a-content" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Isi Artikel * (pisahkan paragraf dengan satu baris kosong)
            </label>
            <textarea
              id="a-content"
              rows={8}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>

          <ImageUploader
            label="Gambar Sampul / Thumbnail (Opsional)"
            currentUrl={form.thumbnailUrl}
            folder="artikel"
            onUploaded={(url) => setForm({ ...form, thumbnailUrl: url })}
            onClear={() => setForm({ ...form, thumbnailUrl: null })}
          />

          <div className="grid gap-4 border-t border-[var(--alc-border)] pt-4 sm:grid-cols-2">
            <div>
              <label htmlFor="a-seo-t" className="block text-xs font-semibold text-[var(--alc-ink-muted)]">
                Judul SEO (Opsional)
              </label>
              <input
                id="a-seo-t"
                type="text"
                value={form.seoTitle}
                onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="a-seo-d" className="block text-xs font-semibold text-[var(--alc-ink-muted)]">
                Deskripsi SEO (Opsional)
              </label>
              <input
                id="a-seo-d"
                type="text"
                value={form.seoDescription}
                onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                className="mt-1 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3 py-2 text-sm"
              />
            </div>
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
              {saving ? 'Menyimpan...' : 'Simpan Artikel'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-[var(--alc-ink-muted)]">Memuat artikel...</p>
      ) : articles.length === 0 ? (
        <EmptyState
          icon={Newspaper}
          title="Belum Ada Artikel atau Pengumuman"
          description="Klik tombol Tulis Artikel Baru untuk mulai membuat berita atau pengumuman resmi lembaga."
        />
      ) : (
        <div className="space-y-3">
          {articles.map((article) => (
            <div
              key={article.id}
              className="flex flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                      article.status === 'published'
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {article.status === 'published' ? 'Terbit' : 'Draft'}
                  </span>
                  <span className="text-xs font-medium text-[var(--alc-teal)]">
                    {article.category}
                  </span>
                  {article.publishedAt && (
                    <span className="text-xs text-[var(--alc-ink-subtle)]">
                      • {formatDateId(article.publishedAt)}
                    </span>
                  )}
                </div>
                <h3 className="mt-1 font-heading text-base font-bold text-[var(--alc-navy)]">
                  {article.title}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(article)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3 py-1.5 text-xs font-semibold text-[var(--alc-navy)] hover:bg-[var(--alc-warm)]"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sunting</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(article)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-red-200 px-3 py-1.5 text-xs font-semibold text-[var(--alc-brick)] hover:bg-[var(--alc-brick-soft)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Artikel?"
        message={`Apakah Anda yakin ingin menghapus artikel "${deleteTarget?.title ?? ''}"?`}
        loading={saving}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
