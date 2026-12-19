export interface EnvConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  siteUrl: string;
  isSupabaseConfigured: boolean;
}

const rawSupabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim();
const rawSupabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim();
const rawSiteUrl = (import.meta.env.VITE_SITE_URL ?? '').trim();

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const isPlaceholderUrl = rawSupabaseUrl.includes('your-project-id');
const isPlaceholderKey = rawSupabaseAnonKey.includes('your-supabase-anon');

export const env: EnvConfig = {
  supabaseUrl: rawSupabaseUrl,
  supabaseAnonKey: rawSupabaseAnonKey,
  siteUrl: isValidHttpUrl(rawSiteUrl) ? rawSiteUrl.replace(/\/+$/, '') : 'https://alc-website-2m8.pages.dev',
  isSupabaseConfigured:
    isValidHttpUrl(rawSupabaseUrl) &&
    rawSupabaseAnonKey.length > 20 &&
    !isPlaceholderUrl &&
    !isPlaceholderKey,
};
