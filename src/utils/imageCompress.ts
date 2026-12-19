const COMPRESS_THRESHOLD_BYTES = 600 * 1024; // 600 KB
const MAX_DIMENSION_PX = 1920;
const OUTPUT_QUALITY = 0.82;

/**
 * Mengompres gambar berukuran besar di sisi browser sebelum diunggah ke Supabase Storage.
 * Tetap mengembalikan file asli apabila browser tidak mendukung Canvas, gambar sudah ringkas,
 * atau hasil kompresi tidak lebih kecil.
 */
export async function compressImageFile(file: File): Promise<File> {
  if (typeof document === 'undefined' || typeof createImageBitmap !== 'function') {
    return file;
  }

  // Biarkan PNG utuh agar transparansi (jika ada) tidak hilang apabila ukurannya masih wajar
  if (file.type === 'image/png' && file.size <= COMPRESS_THRESHOLD_BYTES) {
    return file;
  }

  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await createImageBitmap(file);
    const { width, height } = bitmap;
    const largestSide = Math.max(width, height);
    const needsResize = largestSide > MAX_DIMENSION_PX;
    const needsCompress = file.size > COMPRESS_THRESHOLD_BYTES;

    if (!needsResize && !needsCompress) {
      return file;
    }

    const scale = needsResize ? MAX_DIMENSION_PX / largestSide : 1;
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);

    const outputType = file.type === 'image/png' ? 'image/png' : 'image/webp';
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, outputType, outputType === 'image/png' ? undefined : OUTPUT_QUALITY),
    );

    if (!blob || blob.size >= file.size) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'gambar';
    const newExt = outputType === 'image/webp' ? 'webp' : 'png';
    return new File([blob], `${baseName}.${newExt}`, {
      type: outputType,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    bitmap?.close();
  }
}
