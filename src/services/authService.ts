import type { User } from '@supabase/supabase-js';
import { getSupabaseClient } from '../config/supabase';

export interface AuthSessionState {
  user: User | null;
  isAdmin: boolean;
}

/**
 * Memeriksa apakah user yang sedang login terdaftar pada tabel admin_users (terproteksi RLS).
 */
export async function checkIsAuthorizedAdmin(userId: string): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;

  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', userId)
    .limit(1)
    .maybeSingle<{ user_id: string }>();

  if (error || !data) {
    return false;
  }

  return data.user_id === userId;
}

export async function getCurrentAdminSession(): Promise<AuthSessionState> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return { user: null, isAdmin: false };
  }

  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error || !session?.user) {
    return { user: null, isAdmin: false };
  }

  const isAdmin = await checkIsAuthorizedAdmin(session.user.id);
  return { user: session.user, isAdmin };
}

export async function signInAdmin(
  email: string,
  password: string,
): Promise<{ ok: true; user: User } | { ok: false; message: string }> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      ok: false,
      message:
        'Koneksi Supabase belum dikonfigurasi pada environment website ini. Silakan lihat panduan docs/SUPABASE_SETUP.md.',
    };
  }

  const trimmedEmail = email.trim().toLowerCase();
  if (!trimmedEmail || !password) {
    return { ok: false, message: 'Email dan kata sandi wajib diisi.' };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: trimmedEmail,
    password,
  });

  if (error || !data.user) {
    return {
      ok: false,
      message: 'Email atau kata sandi tidak sesuai, atau akun tidak memiliki akses.',
    };
  }

  const isAdmin = await checkIsAuthorizedAdmin(data.user.id);
  if (!isAdmin) {
    await supabase.auth.signOut();
    return {
      ok: false,
      message: 'Akun ini tidak terdaftar sebagai admin pengelola website ALC.',
    };
  }

  return { ok: true, user: data.user };
}

export async function signOutAdmin(): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  await supabase.auth.signOut();
}
