/**
 * THE JOURNEY Custom Hooks
 * useAuth, useRealtime, useVoice, useGeolocation, useWeather, useMLPrediction
 */

// ─── useAuth ─────────────────────────────────────────────────────────────────
import { useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAppStore } from '@/store/useAppStore';
import { useRouter } from 'next/navigation';

export function useAuth() {
  const { user, setUser, isAuthenticated } = useAppStore();
  const router = useRouter();

  useEffect(() => {
    // Only fetch if we don't already have the user cached in the store
    if (!user) {
      supabase.auth.getSession().then(async ({ data: { session } }) => {
        if (session?.user) {
          const { data: profile } = await supabase
            .from('profiles').select('*').eq('id', session.user.id).single();
          if (profile) setUser({ ...profile, email: session.user.email! });
        }
      });
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_OUT') setUser(null);
        if (event === 'SIGNED_IN' && session?.user && !user) {
          const { data: profile } = await supabase
            .from('profiles').select('*').eq('id', session.user.id).single();
          if (profile) setUser({ ...profile, email: session.user.email! });
        }
      }
    );
    return () => subscription.unsubscribe();
  }, [user, setUser]);

  const requireAuth = useCallback(() => {
    if (!isAuthenticated) router.push('/auth');
  }, [isAuthenticated, router]);

  return { user, isAuthenticated, requireAuth };
}
