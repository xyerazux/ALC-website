import { describe, expect, it } from 'vitest';
import {
  formatAndSanitizeArticleBody,
  isSafeUrl,
  isValidGoogleMapsEmbedUrl,
  sanitizeHtml,
  validateImageFile,
} from '../sanitize';
import { buildWhatsAppUrl, normalizeWhatsAppNumber } from '../whatsapp';
import { formatDateId, slugify } from '../format';

describe('Keamanan XSS & Sanitasi Konten', () => {
  it('menghapus tag berbahaya dan event handler dari HTML', () => {
    const dirty = '<p>Assalamu\'alaikum</p><script>alert("xss")</script><img src=x onerror=alert(1) />';
    const clean = sanitizeHtml(dirty);
    expect(clean).toContain('Assalamu\'alaikum');
    expect(clean).not.toContain('<script>');
    expect(clean).not.toContain('onerror');
  });

  it('mengubah paragraf teks biasa menjadi HTML aman', () => {
    const html = formatAndSanitizeArticleBody('Paragraf satu.\n\nParagraf dua <script>bad()</script>');
    expect(html).toContain('<p>Paragraf satu.</p>');
    expect(html).not.toContain('<script>');
  });

  it('memvalidasi URL aman dan menolak skema berbahaya', () => {
    expect(isSafeUrl('https://www.google.com/maps/embed?pb=123')).toBe(true);
    expect(isSafeUrl('/galeri/bangunan/tampakdepan.jpeg')).toBe(true);
    expect(isSafeUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeUrl('//evil.example/steal')).toBe(false);
  });

  it('memvalidasi URL embed Google Maps secara ketat', () => {
    expect(isValidGoogleMapsEmbedUrl('https://www.google.com/maps/embed?pb=!1m18!1m12')).toBe(true);
    expect(isValidGoogleMapsEmbedUrl('https://maps.google.com/maps/embed?pb=123')).toBe(true);
    expect(isValidGoogleMapsEmbedUrl('https://maps.app.goo.gl/abcdef')).toBe(false);
    expect(isValidGoogleMapsEmbedUrl('https://www.google.com/maps/place/Bogor')).toBe(false);
    expect(isValidGoogleMapsEmbedUrl('https://www.google.com/maps/search/?api=1&query=ALC')).toBe(false);
    expect(isValidGoogleMapsEmbedUrl('http://www.google.com/maps/embed?pb=123')).toBe(false);
    expect(isValidGoogleMapsEmbedUrl('https://evil.example/maps/embed?pb=123')).toBe(false);
    expect(isValidGoogleMapsEmbedUrl(null)).toBe(false);
  });
});

describe('Validasi Upload File Gambar', () => {
  it('menolak file dengan ekstensi diizinkan tetapi magic bytes palsu', async () => {
    const fakeJpg = new File(['not-a-real-jpeg-payload'], 'palsu.jpg', { type: 'image/jpeg' });
    const res = await validateImageFile(fakeJpg);
    expect(res.valid).toBe(false);
  });

  it('menerima file PNG dengan header magic bytes yang valid', async () => {
    const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const validPng = new File([pngHeader], 'logo.png', { type: 'image/png' });
    const res = await validateImageFile(validPng);
    expect(res.valid).toBe(true);
  });

  it('menolak file melebihi batas 2 MB', async () => {
    const bigBytes = new Uint8Array(2 * 1024 * 1024 + 10);
    bigBytes[0] = 0xff;
    bigBytes[1] = 0xd8;
    bigBytes[2] = 0xff;
    const bigFile = new File([bigBytes], 'besar.jpg', { type: 'image/jpeg' });
    const res = await validateImageFile(bigFile);
    expect(res.valid).toBe(false);
  });
});

describe('Integrasi WhatsApp & Utilitas Format', () => {
  it('menormalisasi nomor WhatsApp resmi ALC', () => {
    expect(normalizeWhatsAppNumber('0838 0814 0733')).toBe('6283808140733');
    expect(normalizeWhatsAppNumber('6283808140733')).toBe('6283808140733');
  });

  it('membentuk tautan wa.me dengan pesan kontekstual yang ter-encode', () => {
    const url = buildWhatsAppUrl('083808140733', 'paud');
    expect(url.startsWith('https://wa.me/6283808140733?text=')).toBe(true);
    expect(decodeURIComponent(url)).toContain('PAUD Al-Muhzam');
  });

  it('membentuk slug dan format tanggal Indonesia dengan benar', () => {
    expect(slugify('Kegiatan Majelis Taklim & Al-Qur\'an!')).toBe('kegiatan-majelis-taklim-al-quran');
    expect(formatDateId('2026-05-10T00:00:00Z')).toContain('2026');
  });
});
