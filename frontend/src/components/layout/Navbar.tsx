'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Brain, Map, Users, Shield, BarChart2, Menu, X, Bell, Settings, User, LogOut, Zap } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { supabase } from '@/lib/supabase';
import { ThemeSwitcher } from './ThemeSwitcher';

const NAV_LINKS = [
  { href: '/explore', label: 'Explore', icon: Globe },
  { href: '/planner', label: 'AI Planner', icon: Brain },
  { href: '/dashboard', label: 'Dashboard', icon: BarChart2 },
  { href: '/social', label: 'Community', icon: Users },
  { href: '/safety', label: 'Safety', icon: Shield },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, isAuthenticated, setUser } = useAppStore();
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? 'glass border-b border-white/5 py-3' : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center gap-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center shadow-[0_0_15px_rgba(0,245,255,0.3)]">
              <Globe className="w-5 h-5 text-black" />
            </div>
            <span className="display-font font-bold text-xl tracking-wide gradient-text hidden sm:block">
              THE JOURNEY
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1 flex-1">
          {isAuthenticated && NAV_LINKS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname.startsWith(href);
            return (
              <Link key={href} href={href} prefetch={true}>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm transition-all duration-200 ${
                    isActive
                      ? 'text-cyan-400 bg-cyan-400/10'
                      : 'text-white/50 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="display-font">{label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-px bg-cyan-400"
                    />
                  )}
                </motion.div>
              </Link>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3 ml-auto">
          {/* Theme toggle */}
          <ThemeSwitcher />

          {/* Premium badge */}
          {isAuthenticated && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 glass border border-yellow-500/20 rounded-full">
              <Zap className="w-3 h-3 text-yellow-400" />
              <span className="text-yellow-400 text-xs display-font">PRO</span>
            </div>
          )}

          {isAuthenticated && user ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 p-2 glass border border-white/10 rounded-xl hover:border-cyan-400/30 transition-all"
              >
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center display-font text-xs font-bold text-black">
                  {user.full_name?.charAt(0) || 'U'}
                </div>
                <span className="text-sm text-white/80">{user.full_name?.split(' ')[0]}</span>
              </button>

              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 top-full mt-2 w-48 glass-strong border border-white/10 rounded-xl overflow-hidden shadow-luxury"
                  >
                    <Link href="/dashboard" prefetch={true} className="flex items-center gap-2 px-4 py-3 hover:bg-white/5 text-sm text-white/70 hover:text-white transition-all">
                      <BarChart2 className="w-4 h-4" /> Dashboard
                    </Link>
                    <Link href="/profile" prefetch={true} className="flex items-center gap-2 px-4 py-3 hover:bg-white/5 text-sm text-white/70 hover:text-white transition-all">
                      <User className="w-4 h-4" /> Profile
                    </Link>
                    <Link href="/settings" prefetch={true} className="flex items-center gap-2 px-4 py-3 hover:bg-white/5 text-sm text-white/70 hover:text-white transition-all">
                      <Settings className="w-4 h-4" /> Settings
                    </Link>
                    <div className="h-px bg-white/5 mx-3" />
                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2 px-4 py-3 hover:bg-red-500/10 text-sm text-red-400 transition-all"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/auth" prefetch={true}>
                <button className="px-4 py-2 text-sm text-white/70 hover:text-white transition-colors display-font">
                  Sign In
                </button>
              </Link>
              <Link href="/auth?mode=signup" prefetch={true}>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  className="btn-primary text-sm py-2 px-5"
                >
                  Get Started
                </motion.button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile actions */}
        <div className="md:hidden ml-auto flex items-center gap-2">
          <ThemeSwitcher />
          <button
            className="p-2 glass border border-white/10 rounded-xl"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t border-white/5 overflow-hidden"
          >
            <div className="glass p-4 space-y-2">
              {isAuthenticated && NAV_LINKS.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} prefetch={true} onClick={() => setMobileOpen(false)}>
                  <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 text-white/70 hover:text-white transition-all">
                    <Icon className="w-5 h-5" />
                    <span className="display-font">{label}</span>
                  </div>
                </Link>
              ))}

              {isAuthenticated && (
                <>
                  <Link href="/profile" prefetch={true} onClick={() => setMobileOpen(false)}>
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 text-white/70 hover:text-white transition-all">
                      <User className="w-5 h-5" />
                      <span className="display-font">Profile</span>
                    </div>
                  </Link>
                  <Link href="/settings" prefetch={true} onClick={() => setMobileOpen(false)}>
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-white/5 text-white/70 hover:text-white transition-all">
                      <Settings className="w-5 h-5" />
                      <span className="display-font">Settings</span>
                    </div>
                  </Link>
                  <div className="pt-2 border-t border-white/5">
                    <button 
                      onClick={() => { handleSignOut(); setMobileOpen(false); }}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 hover:bg-red-500/10 text-sm text-red-400 transition-all rounded-xl"
                    >
                      <LogOut className="w-5 h-5" />
                      <span className="display-font">Sign Out</span>
                    </button>
                  </div>
                </>
              )}

              {!isAuthenticated && (
                <div className="pt-2 border-t border-white/5">
                  <Link href="/auth" prefetch={true} onClick={() => setMobileOpen(false)}>
                    <button className="w-full btn-primary text-sm py-3">Get Started Free</button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
