'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAppStore } from '@/store/useAppStore';

export default function AuthCallback() {
  const router = useRouter();
  const { setUser } = useAppStore();

  useEffect(() => {
    const handleCallback = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const u = session.user;
        // Upsert profile
        await supabase.from('profiles').upsert({
          id: u.id,
          email: u.email,
          full_name: u.user_metadata?.full_name || u.email?.split('@')[0],
          username: u.user_metadata?.username || u.email?.split('@')[0],
          avatar_url: u.user_metadata?.avatar_url || null,
          role: 'tourist',
          xp: 0,
          level: 1,
          streak_days: 0,
          total_trips: 0,
          countries_visited: 0,
        }, { onConflict: 'id', ignoreDuplicates: true });

        const { data: profile } = await supabase.from('profiles').select('*').eq('id', u.id).single();
        setUser(profile ? { ...profile, email: u.email! } : {
          id: u.id, email: u.email!, full_name: u.user_metadata?.full_name || 'Explorer',
          username: u.email!.split('@')[0], avatar_url: u.user_metadata?.avatar_url || null,
          role: 'tourist', xp: 0, level: 1, streak_days: 0, total_trips: 0, countries_visited: 0,
        });
        if (profile?.role === 'admin' || profile?.role === 'super_admin') {
          router.replace('/admin');
        } else {
          router.replace('/dashboard');
        }
      } else {
        router.replace('/auth');
      }
    };
    handleCallback();
  }, [router, setUser]);

  return (
    <div className="min-h-screen bg-[#020609] flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full border-2 border-t-cyan-400 border-transparent animate-spin" />
        <p className="text-white/50 display-font">Authenticating with THE JOURNEY...</p>
      </div>
    </div>
  );
}
