import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  deleteVideoAdmin,
  fetchAllVideosAdmin,
  toggleVideoPublishAdmin,
  upsertVideoAdmin,
} from '../../services/videoService';
import type { GalleryVideo, VideoCategory, VideoOrientation } from '../../types/content';
import {
  getYouTubeThumbnailCandidates,
  parseYouTubeUrl,
  VIDEO_CATEGORIES,
} from '../../utils/youtube';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { EmptyState } from '../common/EmptyState';
import { VideoThumbnailCard } from '../public/VideoThumbnailCard';
import { VideoPlayerModal } from '../public/VideoPlayerModal';
import { ImageUploader } from './ImageUploader';
import { StatusToast, type ToastMessage } from './StatusToast';

interface VideoFormState {
  id?: string;
  youtubeUrl: string;
  title: string;
  description: string;
  category: VideoCategory;
  thumbnailUrl: string | null;
  orientation: VideoOrientation;
  orientationManual: boolean;
  durationLabel: string;
  displayOrder: number;
  isPublished: boolean;
}

const EMPTY_FORM: VideoFormState = {
  youtubeUrl: '',
  title: '',
  description: '',
  category: 'Kegiatan ALC',
  thumbnailUrl: null,
  orientation: 'landscape',
  orientationManual: false,
  durationLabel: '',
  displayOrder: 1,
  isPublished: false,
};

export function AdminVideoManager() {
  const [videos, setVideos] = useState<GalleryVideo[]>([]);
  const [form, setForm] = useState<VideoFormState>(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<GalleryVideo | null>(null);
  const [previewVideo, setPreviewVideo] = useState<GalleryVideo | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  async function loadVideos() {
    setLoading(true);
    try {
      setVideos(await fetchAllVideosAdmin());
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memuat daftar video dokumentasi.',
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadVideos();
  }, []);

  const parsedUrl = useMemo(() => {
    if (!form.youtubeUrl.trim()) return null;
    return parseYouTubeUrl(form.youtubeUrl);
  }, [form.youtubeUrl]);

  const effectiveOrientation: VideoOrientation = form.orientationManual
    ? form.orientation
    : parsedUrl?.valid
      ? parsedUrl.detectedOrientation
      : form.orientation;

  const liveThumbCandidates = useMemo(() => {
    if (form.thumbnailUrl?.trim()) return [form.thumbnailUrl.trim()];
    if (parsedUrl?.valid) return getYouTubeThumbnailCandidates(parsedUrl.videoId);
    return [];
  }, [form.thumbnailUrl, parsedUrl]);

  const [thumbIdx, setThumbIdx] = useState(0);
  useEffect(() => {
    setThumbIdx(0);
  }, [liveThumbCandidates]);

  function startAdd() {
    setForm({ ...EMPTY_FORM, displayOrder: videos.length + 1 });
    setShowForm(true);
    setToast(null);
  }

  function startEdit(video: GalleryVideo) {
    setForm({
      id: video.id,
      youtubeUrl: video.youtubeUrl,
      title: video.title,
      description: video.description ?? '',
      category: video.category,
      thumbnailUrl: video.thumbnailUrl,
      orientation: video.orientation,
      orientationManual: true,
      durationLabel: video.durationLabel ?? '',
      displayOrder: video.displayOrder,
      isPublished: video.isPublished,
    });
    setShowForm(true);
    setToast(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setToast(null);
    try {
      await upsertVideoAdmin({
        id: form.id,
        youtubeUrl: form.youtubeUrl,
        title: form.title,
        description: form.description || null,
        category: form.category,
        thumbnailUrl: form.thumbnailUrl,
        orientation: effectiveOrientation,
        durationLabel: form.durationLabel || null,
        displayOrder: form.displayOrder,
        isPublished: form.isPublished,
      });
      setToast({
        type: 'success',
        text: form.id
          ? 'Data video dokumentasi berhasil diperbarui.'
          : 'Video dokumentasi baru berhasil disimpan.',
      });
      setForm(EMPTY_FORM);
      setShowForm(false);
      await loadVideos();
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan video dokumentasi.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(video: GalleryVideo) {
    setSaving(true);
    setToast(null);
    try {
      const nextStatus = !video.isPublished;
      await toggleVideoPublishAdmin(video.id, nextStatus);
      setToast({
        type: 'success',
        text: nextStatus
          ? `Video "${video.title}" kini diterbitkan di galeri publik.`
          : `Video "${video.title}" ditarik ke draft dan tidak tampil publik.`,
      });
      await loadVideos();
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengubah status publikasi video.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    setToast(null);
    try {
      await deleteVideoAdmin(deleteTarget.id);
      setToast({
        type: 'success',
        text: `Video "${deleteTarget.title}" berhasil dihapus.`,
      });
      setDeleteTarget(null);
      await loadVideos();
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus video.',
      });
    } finally {
      setSaving(false);
    }
  }

  const currentPreviewThumb = liveThumbCandidates[thumbIdx] ?? null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-[var(--alc-ink-muted)]">
          Tambahkan tautan YouTube atau YouTube Shorts resmi kegiatan ALC. Video diputar langsung di
          dalam website menggunakan mode privasi <code>youtube-nocookie.com</code>.
        </p>
        <button
          type="button"
          onClick={startAdd}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--alc-navy)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--alc-navy-deep)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Video YouTube</span>
        </button>
      </div>

      <div className="mt-5">
        <StatusToast message={toast} onDismiss={() => setToast(null)} />
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 space-y-5 rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-5 sm:p-6"
        >
          <h2 className="font-heading text-lg font-bold text-[var(--alc-navy)]">
            {form.id ? 'Ubah Video Dokumentasi' : 'Tambah Video Dokumentasi Baru'}
          </h2>

          <div>
            <label htmlFor="v-url" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Tautan YouTube / YouTube Shorts *
            </label>
            <input
              id="v-url"
              type="url"
              required
              placeholder="https://www.youtube.com/watch?v=... atau https://www.youtube.com/shorts/..."
              value={form.youtubeUrl}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
            <p className="mt-1 text-xs text-[var(--alc-ink-subtle)]">
              Mendukung format watch, youtu.be, shorts, embed, live, maupun tautan YouTube Studio
              (otomatis dinormalisasi ke URL publik).
            </p>

            {parsedUrl && !parsedUrl.valid && (
              <p className="mt-2 text-xs font-medium text-[var(--alc-brick)]">{parsedUrl.error}</p>
            )}

            {parsedUrl && parsedUrl.valid && (
              <div className="mt-3 rounded-[var(--radius-sm)] border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950">
                <div className="flex flex-wrap items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  <span>ID Video terdeteksi:</span>
                  <code className="rounded bg-white px-1.5 py-0.5 text-[11px] font-bold">
                    {parsedUrl.videoId}
                  </code>
                  <span className="rounded bg-[var(--alc-navy)] px-1.5 py-0.5 text-[10px] text-white">
                    {effectiveOrientation === 'portrait' ? 'Shorts (9:16)' : 'Landscape (16:9)'}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-emerald-900">
                  URL publik ternormalisasi: <code>{parsedUrl.normalizedUrl}</code>
                </p>
                {parsedUrl.sourceType === 'studio' && (
                  <p className="mt-1 text-[11px] text-amber-900">
                    Tautan YouTube Studio terdeteksi dan otomatis dikonversi ke URL publik (tautan
                    Studio tidak pernah dipakai sebagai pemutar iframe).
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Pratinjau Thumbnail Otomatis */}
          {currentPreviewThumb && (
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--alc-ink-subtle)]">
                Pratinjau Thumbnail (16:9)
              </span>
              <div className="relative mt-2 aspect-video w-full max-w-sm overflow-hidden rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-[var(--alc-navy-deep)]">
                {effectiveOrientation === 'portrait' ? (
                  <>
                    <img
                      src={currentPreviewThumb}
                      alt=""
                      aria-hidden="true"
                      className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-md"
                    />
                    <img
                      src={currentPreviewThumb}
                      alt="Pratinjau thumbnail video"
                      onError={() =>
                        setThumbIdx((idx) =>
                          idx + 1 < liveThumbCandidates.length ? idx + 1 : idx,
                        )
                      }
                      className="relative z-10 mx-auto h-full w-auto max-w-full object-contain"
                    />
                  </>
                ) : (
                  <img
                    src={currentPreviewThumb}
                    alt="Pratinjau thumbnail video"
                    onError={() =>
                      setThumbIdx((idx) =>
                        idx + 1 < liveThumbCandidates.length ? idx + 1 : idx,
                      )
                    }
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="v-title" className="block text-sm font-semibold text-[var(--alc-navy)]">
                Judul Video *
              </label>
              <input
                id="v-title"
                type="text"
                required
                maxLength={160}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="v-cat" className="block text-sm font-semibold text-[var(--alc-navy)]">
                Kategori *
              </label>
              <select
                id="v-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as VideoCategory })}
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-3.5 py-2 text-sm"
              >
                {VIDEO_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="v-orientation"
                className="block text-sm font-semibold text-[var(--alc-navy)]"
              >
                Format / Orientasi Pemutar
              </label>
              <select
                id="v-orientation"
                value={effectiveOrientation}
                onChange={(e) =>
                  setForm({
                    ...form,
                    orientation: e.target.value as VideoOrientation,
                    orientationManual: true,
                  })
                }
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-3.5 py-2 text-sm"
              >
                <option value="landscape">Landscape / Video Biasa (16:9)</option>
                <option value="portrait">Portrait / YouTube Shorts (9:16)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="v-duration"
                className="block text-sm font-semibold text-[var(--alc-navy)]"
              >
                Label Durasi (Opsional)
              </label>
              <input
                id="v-duration"
                type="text"
                maxLength={16}
                placeholder="Contoh: 01:45 atau 00:58"
                value={form.durationLabel}
                onChange={(e) => setForm({ ...form, durationLabel: e.target.value })}
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="v-desc" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Deskripsi Singkat (Opsional)
            </label>
            <textarea
              id="v-desc"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>

          <ImageUploader
            label="Thumbnail Kustom (Opsional)"
            currentUrl={form.thumbnailUrl}
            folder="video"
            helperText="Kosongkan untuk memakai thumbnail otomatis dari YouTube. Format JPG, JPEG, PNG, atau WebP, maks. 2 MB."
            onUploaded={(url) => setForm({ ...form, thumbnailUrl: url })}
            onClear={() => setForm({ ...form, thumbnailUrl: null })}
          />

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--alc-ink)]">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                className="h-4 w-4"
              />
              <span>Terbitkan langsung di website publik</span>
            </label>

            <div className="flex items-center gap-2">
              <label htmlFor="v-order" className="text-sm text-[var(--alc-ink-muted)]">
                Urutan tampil:
              </label>
              <input
                id="v-order"
                type="number"
                min={1}
                value={form.displayOrder}
                onChange={(e) =>
                  setForm({ ...form, displayOrder: Math.max(1, Number(e.target.value) || 1) })
                }
                className="w-20 rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-2.5 py-1.5 text-sm"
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
              disabled={saving || Boolean(parsedUrl && !parsedUrl.valid)}
              className="min-h-[40px] rounded-[var(--radius-sm)] bg-[var(--alc-navy)] px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan Video'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-[var(--alc-ink-muted)]">Memuat daftar video...</p>
      ) : videos.length === 0 ? (
        <EmptyState
          icon={Film}
          title="Belum Ada Video Dokumentasi"
          description="Tambahkan tautan YouTube atau YouTube Shorts resmi ALC melalui tombol Tambah Video YouTube."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => (
            <div key={video.id} className="flex flex-col gap-2">
              <div className="flex-1">
                <VideoThumbnailCard
                  video={video}
                  showDescription={false}
                  onPlay={setPreviewVideo}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-3 py-2 text-xs">
                <span
                  className={`rounded px-2 py-0.5 font-semibold ${
                    video.isPublished
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {video.isPublished ? 'Terbit' : 'Draft'}
                </span>
                <a
                  href={video.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[var(--alc-teal)] hover:underline"
                >
                  <span>YouTube</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleTogglePublish(video)}
                  className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white text-xs font-semibold text-[var(--alc-navy)] hover:bg-[var(--alc-warm)] disabled:opacity-50"
                >
                  {video.isPublished ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Tarik</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Terbitkan</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(video)}
                  className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-3 text-xs font-semibold text-[var(--alc-navy)] hover:bg-[var(--alc-warm)]"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ubah</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(video)}
                  aria-label={`Hapus video ${video.title}`}
                  className="inline-flex min-h-[36px] items-center justify-center gap-1 rounded-[var(--radius-sm)] border border-red-200 bg-white px-3 text-xs font-semibold text-[var(--alc-brick)] hover:bg-[var(--alc-brick-soft)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <VideoPlayerModal video={previewVideo} onClose={() => setPreviewVideo(null)} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Video Dokumentasi?"
        message={`Apakah Anda yakin ingin menghapus video "${deleteTarget?.title ?? ''}" dari galeri website? Video asli di YouTube tidak akan terhapus.`}
        loading={saving}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
