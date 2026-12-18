export type WhatsAppContext = 'umum' | 'paud' | 'rumah-quran' | 'kunjungan';

const CONTEXT_MESSAGES: Record<WhatsAppContext, string> = {
  umum: 'Assalamu\'alaikum Warahmatullahi Wabarakatuh. Saya ingin bertanya mengenai informasi Al-Muhzam Learning Center (ALC).',
  paud: 'Assalamu\'alaikum Warahmatullahi Wabarakatuh. Saya ingin memperoleh informasi lebih lanjut mengenai PAUD Al-Muhzam – Islamic Bilingual School.',
  'rumah-quran':
    'Assalamu\'alaikum Warahmatullahi Wabarakatuh. Saya ingin bertanya mengenai kegiatan dan pembelajaran di Rumah Qur\'an Al-Muhzam.',
  kunjungan:
    'Assalamu\'alaikum Warahmatullahi Wabarakatuh. Saya ingin berkonsultasi atau menanyakan lokasi Al-Muhzam Learning Center (ALC).',
};

/**
 * Normalisasi nomor WhatsApp Indonesia menjadi format internasional `628...`.
 */
export function normalizeWhatsAppNumber(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (!digits) return '6283808140733';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('62')) {
    return digits;
  }
  return `62${digits}`;
}

export function buildWhatsAppUrl(
  phoneNumber: string,
  context: WhatsAppContext = 'umum',
  customMessage?: string,
): string {
  const normalized = normalizeWhatsAppNumber(phoneNumber);
  const text = customMessage?.trim() || CONTEXT_MESSAGES[context];
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}
