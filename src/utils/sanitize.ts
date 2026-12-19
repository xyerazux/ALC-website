import DOMPurify from 'dompurify';

/**
 * Membersihkan teks HTML agar aman dari serangan XSS sebelum ditampilkan.
 */
export function sanitizeHtml(dirtyHtml: string): string {
  return DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS: [
      'p',
      'br',
      'strong',
      'em',
      'u',
      'ul',
      'ol',
      'li',
      'h2',
      'h3',
      'h4',
      'blockquote',
      'a',
    ],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
    ALLOW_DATA_ATTR: false,
  });
}

/**
 * Mengonversi konten teks paragraf atau HTML sederhana dari editor admin menjadi HTML tersanitasi.
 */
export function formatAndSanitizeArticleBody(rawContent: string): string {
  const trimmed = rawContent.trim();
  if (!trimmed) return '';

  // Jika sudah mengandung tag HTML blok, sanitasi langsung
  if (/<(p|h2|h3|ul|ol|blockquote)\b/i.test(trimmed)) {
    return sanitizeHtml(trimmed);
  }

  // Konversi teks biasa (dipisah baris kosong) menjadi paragraf aman
  const paragraphs = trimmed
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const escaped = block
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br />');
      return `<p>${escaped}</p>`;
    })
    .join('');

  return sanitizeHtml(paragraphs);
}

/**
 * Memvalidasi URL eksternal atau relatif agar hanya mengizinkan http(s) atau path lokal `/`.
 */
export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const GOOGLE_MAPS_EMBED_HOSTS = new Set([
  'www.google.com',
  'google.com',
  'maps.google.com',
  'www.google.co.id',
]);

/**
 * Memvalidasi bahwa URL merupakan URL embed Google Maps resmi yang dapat dimuat di iframe.
 * Menolak tautan berbagi biasa (maps.app.goo.gl, /maps/place, /maps/search) dan domain lain.
 */
export function isValidGoogleMapsEmbedUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return false;
    if (!GOOGLE_MAPS_EMBED_HOSTS.has(parsed.hostname.toLowerCase())) return false;
    return parsed.pathname.startsWith('/maps/embed');
  } catch {
    return false;
  }
}

const ALLOWED_IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validasi file gambar berdasarkan ukuran, ekstensi, MIME type, dan magic bytes header.
 */
export async function validateImageFile(file: File): Promise<FileValidationResult> {
  if (file.size === 0) {
    return { valid: false, error: 'File gambar kosong.' };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { valid: false, error: 'Ukuran gambar maksimal 2 MB agar halaman tetap ringan.' };
  }

  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
    return { valid: false, error: 'Format gambar harus JPG, JPEG, PNG, atau WebP.' };
  }

  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedMimes.includes(file.type)) {
    return { valid: false, error: 'Tipe file tidak dikenali sebagai gambar yang diizinkan.' };
  }

  // Periksa magic bytes (tidak hanya mempercayai MIME type browser)
  const headerBuffer = await file.slice(0, 12).arrayBuffer();
  const bytes = new Uint8Array(headerBuffer);

  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng =
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isWebp =
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;

  if (!isJpeg && !isPng && !isWebp) {
    return {
      valid: false,
      error: 'Isi file tidak sesuai dengan format gambar JPG, PNG, atau WebP yang valid.',
    };
  }

  return { valid: true };
}
