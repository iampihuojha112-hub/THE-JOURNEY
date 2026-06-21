'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAppStore } from '@/store/useAppStore';
import dynamic from 'next/dynamic';
const ParticleField = dynamic(() => import('@/components/3d/ParticleField').then(mod => mod.ParticleField), { ssr: false });
import {
  Globe, Mail, Lock, User, Eye, EyeOff,
  Zap, ArrowRight, Loader2, Chrome, Github
} from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

import { Suspense } from 'react';

function AuthContent() {
  const searchParams = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login';
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', fullName: '', username: '' });
  const { setUser } = useAppStore();
  const router = useRouter();

  const update = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  // Check existing session
  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) {
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.session.user.id).single();
        if (profile?.role === 'admin' || profile?.role === 'super_admin') {
          router.replace('/admin');
        } else {
          router.replace('/dashboard');
        }
      }
    });
  }, [router]);

  const handleEmailAuth = async () => {
    if (!form.email || !form.password) return toast.error('Fill in all fields');
    setLoading(true);
    try {
      if (mode === 'signup') {
        if (!form.fullName) return toast.error('Enter your name');
        const { data, error } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: { data: { full_name: form.fullName, username: form.username || form.email.split('@')[0] } },
        });
        if (error) throw error;
        // Create profile
        if (data.user) {
          const { error: profileError } = await supabase.from('profiles').upsert({
            id: data.user.id,
            email: form.email,
            full_name: form.fullName,
            username: form.username || form.email.split('@')[0],
            role: 'tourist',
            xp: 0,
            level: 1,
            streak_days: 0,
            total_trips: 0,
            countries_visited: 0,
          });

          if (profileError) {
            console.error('Profile creation error:', profileError);
            // This helps verify if it is an RLS issue or missing policy
            toast.error(`Account created, but profile setup failed: ${profileError.message}`);
          }

          setUser({
            id: data.user.id,
            email: form.email,
            full_name: form.fullName,
            username: form.username || form.email.split('@')[0],
            avatar_url: null,
            role: 'tourist',
            xp: 0,
            level: 1,
            streak_days: 0,
            total_trips: 0,
            countries_visited: 0,
          });
        }
        toast.success('🎉 Welcome to THE JOURNEY!');
        router.push('/dashboard');
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: form.email,
          password: form.password,
        });
        if (error) throw error;
        let userRole = 'tourist';
        if (data.user) {
          const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
          if (profile) {
            userRole = profile.role;
            setUser({ ...profile, email: data.user.email! });
          } else {
            setUser({
              id: data.user.id,
              email: data.user.email!,
              full_name: data.user.user_metadata?.full_name || 'Explorer',
              username: data.user.user_metadata?.username || data.user.email!.split('@')[0],
              avatar_url: null,
              role: 'tourist',
              xp: 0,
              level: 1,
              streak_days: 0,
              total_trips: 0,
              countries_visited: 0,
            });
          }
        }
        toast.success('Welcome back! 🚀');
        if (userRole === 'admin' || userRole === 'super_admin') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
      }
    } catch (err: any) {
      toast.error(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) toast.error(error.message);
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    // Demo mode — bypass real auth for hackathon demo
    setUser({
      id: 'demo-user-001',
      email: 'demo@voyagex.ai',
      full_name: 'Alex Explorer',
      username: 'alex_explorer',
      avatar_url: null,
      role: 'tourist',
      xp: 4250,
      level: 12,
      streak_days: 7,
      total_trips: 15,
      countries_visited: 23,
    });
    await new Promise(r => setTimeout(r, 800));
    toast.success('🌍 Demo mode activated!');
    router.push('/dashboard');
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#020609] flex items-center justify-center relative overflow-hidden">
      <ParticleField />

      {/* Ambient glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Back to home */}
      <Link href="/" className="absolute top-6 left-6 flex items-center gap-2 text-white/40 hover:text-white transition-colors z-20">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center">
          <Globe className="w-4 h-4 text-black" />
        </div>
        <span className="display-font font-bold gradient-text">THE JOURNEY</span>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md px-6"
      >
        {/* Card */}
        <div className="glass-strong border border-white/10 rounded-3xl p-8 shadow-luxury">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center">
              <Zap className="w-8 h-8 text-black" />
            </div>
            <h1 className="display-font text-2xl font-black text-white mb-1">
              {mode === 'login' ? 'Welcome Back' : 'Join THE JOURNEY'}
            </h1>
            <p className="text-white/40 text-sm">
              {mode === 'login' ? 'Your intelligent travel companion awaits' : 'Start your AI-powered travel journey'}
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="flex glass rounded-xl p-1 mb-6 border border-white/5">
            {(['login', 'signup'] as const).map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-lg text-sm display-font transition-all duration-200 ${
                  mode === m
                    ? 'bg-gradient-to-r from-cyan-400 to-violet-600 text-black font-bold'
                    : 'text-white/40 hover:text-white'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, x: mode === 'signup' ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {mode === 'signup' && (
                <>
                  <InputField icon={<User className="w-4 h-4" />} placeholder="Full Name" value={form.fullName} onChange={v => update('fullName', v)} />
                  <InputField icon={<span className="text-xs">@</span>} placeholder="Username (optional)" value={form.username} onChange={v => update('username', v)} />
                </>
              )}
              <InputField icon={<Mail className="w-4 h-4" />} type="email" placeholder="Email Address" value={form.email} onChange={v => update('email', v)} />
              <InputField
                icon={<Lock className="w-4 h-4" />}
                type={showPass ? 'text' : 'password'}
                placeholder="Password"
                value={form.password}
                onChange={v => update('password', v)}
                suffix={
                  <button onClick={() => setShowPass(!showPass)} className="text-white/30 hover:text-white transition-colors">
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
                onEnter={handleEmailAuth}
              />
            </motion.div>
          </AnimatePresence>

          {/* Submit */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleEmailAuth}
            disabled={loading}
            className="w-full btn-primary py-4 flex items-center justify-center gap-3 mt-6 text-base"
          >
            {loading ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
            ) : (
              <>{mode === 'login' ? 'Sign In' : 'Create Account'} <ArrowRight className="w-4 h-4" /></>
            )}
          </motion.button>

          {/* Divider */}
          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-white/30 text-xs">or continue with</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* OAuth */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleGoogleAuth}
              className="flex items-center justify-center gap-2 py-3 glass border border-white/10 rounded-xl hover:border-white/25 transition-all text-sm text-white/60 hover:text-white"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Google
            </button>
            <button
              onClick={handleDemoLogin}
              className="flex items-center justify-center gap-2 py-3 glass border border-cyan-500/30 rounded-xl hover:border-cyan-500/60 transition-all text-sm text-cyan-400 hover:text-cyan-300"
            >
              <Zap className="w-4 h-4" />
              Demo Mode
            </button>
          </div>

          <p className="text-center text-white/30 text-xs mt-4">
            By continuing, you agree to THE JOURNEY{' '}
            <Link href="#" className="text-cyan-400 hover:underline">Terms</Link> &amp;{' '}
            <Link href="#" className="text-cyan-400 hover:underline">Privacy Policy</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#020609] flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-cyan-400" /></div>}>
      <AuthContent />
    </Suspense>
  );
}

function InputField({
  icon, type = 'text', placeholder, value, onChange, suffix, onEnter
}: {
  icon: React.ReactNode; type?: string; placeholder: string;
  value: string; onChange: (v: string) => void;
  suffix?: React.ReactNode; onEnter?: () => void;
}) {
  return (
    <div className="flex items-center gap-3 glass border border-white/10 focus-within:border-cyan-400/50 rounded-xl px-4 py-3 transition-all">
      <span className="text-white/30 flex-shrink-0">{icon}</span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && onEnter?.()}
        className="flex-1 bg-transparent text-white placeholder-white/25 focus:outline-none text-sm"
      />
      {suffix}
    </div>
  );
}
