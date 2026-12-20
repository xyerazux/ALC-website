import { useEffect, useState, type ChangeEvent } from 'react';
import { ImagePlus, Trash2, Upload } from 'lucide-react';
import { uploadMediaImage } from '../../services/adminContentService';
import { compressImageFile } from '../../utils/imageCompress';
import { validateImageFile } from '../../utils/sanitize';

interface ImageUploaderProps {
  label: string;
  currentUrl: string | null;
  folder: 'galeri' | 'pengajar' | 'artikel' | 'unit' | 'video';
  onUploaded: (url: string, dimensions?: { width: number; height: number }) => void;
  onClear?: () => void;
  helperText?: string;
}

export function ImageUploader({
  label,
  currentUrl,
  folder,
  onUploaded,
  onClear,
  helperText = 'Format JPG, JPEG, PNG, atau WebP. Maksimal 2 MB.',
}: ImageUploaderProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentUrl);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPreviewUrl(currentUrl);
  }, [currentUrl]);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    const check = await validateImageFile(file);
    if (!check.valid) {
      setError(check.error ?? 'File gambar tidak valid.');
      e.target.value = '';
      return;
    }

    // Buat preview lokal sebelum proses upload
    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);

    const dimensions = await new Promise<{ width: number; height: number } | undefined>((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = () => resolve(undefined);
      img.src = localPreview;
    });

    setUploading(true);
    try {
      const fileToUpload = await compressImageFile(file);
      const publicUrl = await uploadMediaImage(fileToUpload, folder);
      setPreviewUrl(publicUrl);
      onUploaded(publicUrl, dimensions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
      setPreviewUrl(currentUrl);
    } finally {
      URL.revokeObjectURL(localPreview);
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div>
      <span className="block text-sm font-semibold text-[var(--alc-navy)]">{label}</span>
      <p className="mt-0.5 text-xs text-[var(--alc-ink-subtle)]">{helperText}</p>

      <div className="mt-2.5 flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="flex h-32 w-44 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-[var(--alc-warm)]">
          {previewUrl ? (
            <img src={previewUrl} alt="Pratinjau gambar" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="h-8 w-8 text-[var(--alc-ink-subtle)]" aria-hidden="true" />
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--alc-navy)] hover:bg-[var(--alc-warm)]">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>{uploading ? 'Mengunggah...' : 'Pilih & Unggah Gambar'}</span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              disabled={uploading}
              className="sr-only"
            />
          </label>

          {previewUrl && onClear && (
            <button
              type="button"
              onClick={() => {
                setPreviewUrl(null);
                onClear();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--alc-brick)] hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hapus gambar ini</span>
            </button>
          )}

          {error && <p className="text-xs font-medium text-[var(--alc-brick)]">{error}</p>}
        </div>
      </div>
    </div>
  );
}
