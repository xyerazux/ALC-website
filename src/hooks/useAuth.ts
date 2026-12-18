import { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { getSupabaseClient } from '../config/supabase';
import { getCurrentAdminSession, signOutAdmin } from '../services/authService';

export interface UseAuthResult {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
}

export function useAuth(): UseAuthResult {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    setLoading(true);
    try {
      const state = await getCurrentAdminSession();
      setUser(state.user);
      setIsAdmin(state.isAdmin);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void refreshSession();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [refreshSession]);

  const logout = useCallback(async () => {
    await signOutAdmin();
    setUser(null);
    setIsAdmin(false);
  }, []);

  return { user, isAdmin, loading, refreshSession, logout };
}
