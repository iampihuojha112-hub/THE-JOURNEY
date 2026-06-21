'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import dynamic from 'next/dynamic';

const ParticleField = dynamic(() => import('@/components/3d/ParticleField').then(mod => mod.ParticleField), { ssr: false });
const GlobeScene = dynamic(() => import('@/components/3d/GlobeScene').then(mod => mod.GlobeScene), { 
  ssr: false,
  loading: () => <div className="w-full h-full skeleton rounded-full opacity-20" />
});
const AIChatWidget = dynamic(() => import('@/components/ai/AIChatWidget').then(mod => mod.AIChatWidget), { ssr: false });

import { AISearchBar } from '@/components/ai/AISearchBar';
import { DestinationCard } from '@/components/ui/DestinationCard';

const LiveStats = dynamic(() => import('@/components/ui/LiveStats').then(mod => mod.LiveStats), { ssr: false });
const FeatureShowcase = dynamic(() => import('@/components/ui/FeatureShowcase').then(mod => mod.FeatureShowcase), { ssr: false });

import { 
  Zap, Globe, Brain, Shield, Users, TrendingUp, 
  ArrowRight, ChevronDown, Sparkles, MapPin, Star
} from 'lucide-react';

const TRENDING_DESTINATIONS = [
  { id: 1, name: 'Santorini', country: 'Greece', image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80', rating: 4.9, travelers: '12.4K', tag: '🔥 Trending', temp: '28°C', mood: 'romantic' },
  { id: 2, name: 'Kyoto', country: 'Japan', image: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800&q=80', rating: 4.8, travelers: '18.2K', tag: '🌸 Seasonal', temp: '22°C', mood: 'cultural' },
  { id: 3, name: 'Bali', country: 'Indonesia', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80', rating: 4.7, travelers: '24.1K', tag: '⚡ Hot Pick', temp: '30°C', mood: 'adventure' },
  { id: 4, name: 'Patagonia', country: 'Argentina', image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80', rating: 4.9, travelers: '5.8K', tag: '🏔️ Wild', temp: '15°C', mood: 'wilderness' },
  { id: 5, name: 'Maldives', country: 'South Asia', image: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800&q=80', rating: 5.0, travelers: '9.3K', tag: '💎 Luxury', temp: '29°C', mood: 'luxury' },
  { id: 6, name: 'Iceland', country: 'Nordic', image: 'https://images.unsplash.com/photo-1520769945061-0a448c463865?w=800&q=80', rating: 4.8, travelers: '7.6K', tag: '🌌 Magical', temp: '8°C', mood: 'mystical' },
];

const HERO_WORDS = ['Discover', 'Explore', 'Experience', 'Journey', 'Transcend'];

export default function HomePage() {
  const [currentWord, setCurrentWord] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.3], [1, 0.95]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWord(prev => (prev + 1) % HERO_WORDS.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="min-h-screen bg-[#020609] overflow-x-hidden">
      <Navbar />
      <ParticleField />

      {/* HERO SECTION */}
      <motion.section
        ref={heroRef}
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
      >
        {/* Animated gradient background */}
        <div className="absolute inset-0">
          <div
            className="absolute inset-0 opacity-30"
            style={{
              background: `radial-gradient(ellipse at ${mousePos.x * 100}% ${mousePos.y * 100}%, rgba(0,245,255,0.15) 0%, transparent 60%)`,
            }}
          />
          <div className="absolute inset-0 grid-bg opacity-20" />
          {/* Ambient orbs */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-pink-500/5 rounded-full blur-3xl" />
        </div>

        {/* 3D Globe */}
        <div className="absolute inset-0 flex items-center justify-end pr-20 opacity-60 pointer-events-none">
          <div className="w-[600px] h-[600px]">
            <GlobeScene />
          </div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-24">
          <div className="max-w-4xl">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 glass border border-cyan-500/30 rounded-full px-4 py-2 mb-8"
            >
              <div className="status-online" />
              <span className="text-cyan-400 text-sm font-semibold display-font tracking-widest">
                AI SYSTEMS ONLINE — THE JOURNEY v2.0
              </span>
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </motion.div>

            {/* Main headline */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mb-6"
            >
              <h1 className="text-7xl md:text-9xl font-black leading-none display-font">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={currentWord}
                    initial={{ opacity: 0, y: 40, rotateX: -90 }}
                    animate={{ opacity: 1, y: 0, rotateX: 0 }}
                    exit={{ opacity: 0, y: -40, rotateX: 90 }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="block gradient-text"
                  >
                    {HERO_WORDS[currentWord]}
                  </motion.span>
                </AnimatePresence>
                <span className="block text-white/90">The World</span>
                <span className="block text-white/50 text-5xl md:text-7xl">With Intelligence.</span>
              </h1>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="text-xl text-white/60 mb-10 max-w-2xl leading-relaxed"
            >
              THE JOURNEY is the world's most advanced travel intelligence platform — powered by 
              next-generation AI, immersive 3D visualization, and real-time intelligence to craft 
              journeys beyond imagination.
            </motion.p>

            {/* AI Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="mb-10"
            >
              <AISearchBar />
            </motion.div>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0 }}
              className="flex flex-wrap gap-4 mb-12"
            >
              <Link href="/planner">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-primary flex items-center gap-2 text-sm"
                >
                  <Brain className="w-5 h-5" />
                  Plan with AI
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </Link>
              <Link href="/explore">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  className="btn-glass flex items-center gap-2 text-sm"
                >
                  <Globe className="w-5 h-5" />
                  Explore 3D Map
                </motion.button>
              </Link>
            </motion.div>

            {/* Trust indicators */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
              className="flex flex-wrap gap-8 text-sm text-white/40"
            >
              {[
                { icon: Users, label: '2.4M+ Travelers' },
                { icon: MapPin, label: '195+ Countries' },
                { icon: Star, label: '4.9★ Average' },
                { icon: Shield, label: 'AI Safety System' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-cyan-400" />
                  <span>{label}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/30"
        >
          <span className="text-xs display-font tracking-widest">SCROLL</span>
          <ChevronDown className="w-5 h-5" />
        </motion.div>
      </motion.section>

      {/* LIVE STATS STRIP */}
      <section className="relative py-6 border-y border-white/5 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-violet-500/5 to-pink-500/5" />
        <LiveStats />
      </section>

      {/* TRENDING DESTINATIONS */}
      <section className="relative py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-end justify-between mb-12"
          >
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-px bg-cyan-400" />
                <span className="text-cyan-400 text-sm display-font tracking-widest">AI CURATED</span>
              </div>
              <h2 className="section-title text-white">
                Trending <span className="gradient-text">Destinations</span>
              </h2>
              <p className="text-white/50 mt-2">Real-time AI analysis of global travel patterns</p>
            </div>
            <Link href="/explore" className="btn-glass text-sm hidden md:flex items-center gap-2">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TRENDING_DESTINATIONS.map((dest, i) => (
              <motion.div
                key={dest.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <DestinationCard destination={dest} index={i} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURE SHOWCASE */}
      <FeatureShowcase />

      {/* AI CAPABILITIES SECTION */}
      <section className="relative py-24 px-6 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />
          <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-violet-500/30 to-transparent" />
        </div>
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 glass border border-violet-500/30 rounded-full px-4 py-2 mb-6">
              <Brain className="w-4 h-4 text-violet-400" />
              <span className="text-violet-400 text-sm display-font tracking-widest">NEURAL INTELLIGENCE</span>
            </div>
            <h2 className="section-title text-5xl text-white mb-4">
              AI That <span className="gradient-text">Thinks</span> Like a Traveler
            </h2>
            <p className="text-white/50 max-w-2xl mx-auto text-lg">
              20+ AI-powered modules working in perfect harmony to deliver hyper-personalized, 
              predictive, and intelligent travel experiences.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: '🧠', label: 'Smart Itinerary', desc: 'AI generates complete day-by-day plans' },
              { icon: '🎭', label: 'Mood Intelligence', desc: 'Travel recommendations based on your vibe' },
              { icon: '💰', label: 'Budget Oracle', desc: 'ML-powered cost prediction & optimization' },
              { icon: '🗺️', label: 'Hidden Gems', desc: 'AI discovers secret spots no tourist knows' },
              { icon: '📝', label: 'Blog Generator', desc: 'AI writes your travel stories & captions' },
              { icon: '🚨', label: 'Safety Shield', desc: 'Real-time AI safety alerts & SOS system' },
              { icon: '🌍', label: 'Translator', desc: 'Instant AI translation in 50+ languages' },
              { icon: '🎒', label: 'Pack Assistant', desc: 'Smart AI packing list for any journey' },
            ].map((feature, i) => (
              <motion.div
                key={feature.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ scale: 1.05, borderColor: 'rgba(0,245,255,0.3)' }}
                className="glass rounded-2xl p-5 cursor-pointer group border border-white/5 transition-all duration-300"
              >
                <div className="text-3xl mb-3">{feature.icon}</div>
                <div className="display-font text-sm font-bold text-white mb-1">{feature.label}</div>
                <div className="text-xs text-white/40">{feature.desc}</div>
                <div className="mt-3 w-0 group-hover:w-full h-px bg-gradient-to-r from-cyan-400 to-violet-500 transition-all duration-500" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SOCIAL PROOF / TESTIMONIALS */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="section-title text-white mb-4">
              <span className="gradient-text">2.4 Million</span> Travelers Trust THE JOURNEY
            </h2>
            <p className="text-white/50 mb-12">Join the world's fastest-growing intelligent travel community</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { quote: "THE JOURNEY planned my entire Kyoto trip in 30 seconds. It found hidden temples I'd never have discovered alone. Absolutely mind-blowing.", author: 'Priya Sharma', role: 'Digital Nomad', trips: 47, avatar: 'PS' },
              { quote: "The 3D globe exploration feature is unlike anything I've seen. I felt like I was already in Patagonia before I even booked.", author: 'Marcus Chen', role: 'Travel Influencer', trips: 128, avatar: 'MC' },
              { quote: "As a solo female traveler, the AI safety system gives me unreal peace of mind. The SOS and women safety ratings are lifesaving.", author: 'Aisha Okonkwo', role: 'Solo Explorer', trips: 63, avatar: 'AO' },
            ].map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="glass rounded-2xl p-8 text-left border border-white/5 hover:border-cyan-500/20 transition-all duration-300"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-white/70 italic mb-6 leading-relaxed">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center display-font text-sm font-bold text-black">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm">{t.author}</div>
                    <div className="text-white/40 text-xs">{t.role} · {t.trips} trips</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="relative py-24 px-6 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-violet-500/10 to-pink-500/10" />
          <div className="absolute inset-0 grid-bg opacity-10" />
        </div>
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="section-title text-6xl text-white mb-6">
              Your Next Adventure<br />
              <span className="gradient-text">Starts Here.</span>
            </h2>
            <p className="text-white/50 text-xl mb-10">
              Join 2.4 million travelers who've upgraded to intelligent travel.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/auth">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  className="btn-primary flex items-center gap-2"
                >
                  <Zap className="w-5 h-5" />
                  Launch THE JOURNEY — Free
                  <ArrowRight className="w-4 h-4" />
                </motion.button>
              </Link>
              <Link href="/planner">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  className="btn-glass flex items-center gap-2"
                >
                  <TrendingUp className="w-5 h-5" />
                  Try AI Planner
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/5 py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center">
                <Globe className="w-5 h-5 text-black" />
              </div>
              <span className="display-font font-bold text-xl gradient-text">THE JOURNEY</span>
            </div>
            <div className="text-white/30 text-sm">
              © 2025 THE JOURNEY · Intelligent Tourism Platform · All rights reserved
            </div>
            <div className="flex gap-6 text-sm text-white/40">
              {['Privacy', 'Terms', 'Safety', 'Support'].map(link => (
                <Link key={link} href="#" className="hover:text-cyan-400 transition-colors">{link}</Link>
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* AI Chat Widget */}
      <AIChatWidget />
    </div>
  );
}
