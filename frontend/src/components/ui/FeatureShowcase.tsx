'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Brain, Globe, Shield, Users, BarChart2, Map, Zap, Compass } from 'lucide-react';

const FEATURES = [
  {
    icon: Brain,
    color: 'from-cyan-400 to-blue-600',
    glowColor: 'rgba(0,245,255,0.2)',
    title: 'Neural AI Planner',
    description: 'Generate complete day-by-day itineraries with budget breakdowns, restaurant picks, hidden gems, and packing lists in under 10 seconds.',
    stats: '< 10s generation',
    tag: 'CORE AI',
  },
  {
    icon: Globe,
    color: 'from-violet-400 to-purple-700',
    glowColor: 'rgba(139,92,246,0.2)',
    title: 'Immersive 3D Earth',
    description: 'Explore destinations through an interactive 3D globe with real-time weather overlays, tourist heatmaps, and cinematic fly-through animations.',
    stats: '195+ countries',
    tag: '3D MAPS',
  },
  {
    icon: Shield,
    color: 'from-emerald-400 to-teal-600',
    glowColor: 'rgba(16,185,129,0.2)',
    title: 'AI Safety Shield',
    description: 'Real-time safety intelligence including SOS emergency system, women safety ratings, scam detection, and nearest emergency services locator.',
    stats: '24/7 monitoring',
    tag: 'SAFETY',
  },
  {
    icon: Users,
    color: 'from-pink-400 to-rose-600',
    glowColor: 'rgba(236,72,153,0.2)',
    title: 'Travel Social Hub',
    description: 'Connect with 2.4M travelers worldwide. Share reels, join group trips, earn XP badges, and climb the global explorer leaderboard.',
    stats: '2.4M community',
    tag: 'SOCIAL',
  },
  {
    icon: BarChart2,
    color: 'from-yellow-400 to-orange-600',
    glowColor: 'rgba(245,158,11,0.2)',
    title: 'Smart Analytics',
    description: 'ML-powered crowd prediction, budget optimization, and destination trend analysis with beautiful real-time dashboards.',
    stats: 'ML-powered',
    tag: 'ANALYTICS',
  },
  {
    icon: Compass,
    color: 'from-red-400 to-rose-700',
    glowColor: 'rgba(239,68,68,0.2)',
    title: 'Hidden Gems Discovery',
    description: 'AI uncovers secret spots, local favorites, and off-the-beaten-path experiences that 99% of tourists never find.',
    stats: '50K+ hidden spots',
    tag: 'DISCOVERY',
  },
];

export function FeatureShowcase() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start end', 'end start'] });

  return (
    <section ref={containerRef} className="py-24 px-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-0 w-[600px] h-[600px] bg-violet-500/5 rounded-full blur-3xl -translate-y-1/2" />
        <div className="absolute top-1/2 right-0 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-3xl -translate-y-1/2" />
      </div>

      <div className="max-w-7xl mx-auto relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="flex items-center gap-3 justify-center mb-4">
            <div className="w-12 h-px bg-gradient-to-r from-transparent to-cyan-400" />
            <span className="text-cyan-400 display-font text-sm tracking-widest">PLATFORM FEATURES</span>
            <div className="w-12 h-px bg-gradient-to-l from-transparent to-cyan-400" />
          </div>
          <h2 className="section-title text-white mb-4">
            Built for the <span className="gradient-text">Future</span> of Travel
          </h2>
          <p className="text-white/50 text-lg max-w-2xl mx-auto">
            Every feature is AI-native, real-time, and designed for the next generation of intelligent travelers.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              whileHover={{ y: -6, scale: 1.02 }}
              className="relative group"
            >
              {/* Glow effect on hover */}
              <div
                className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl -z-10"
                style={{ background: f.glowColor }}
              />

              <div className="relative glass border border-white/5 group-hover:border-white/15 rounded-2xl p-6 h-full flex flex-col transition-all duration-300">
                {/* Tag */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs display-font tracking-widest text-white/30">{f.tag}</span>
                  <span className="text-xs px-2 py-1 glass rounded-full border border-white/10 text-white/50">{f.stats}</span>
                </div>

                {/* Icon */}
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <f.icon className="w-6 h-6 text-white" />
                </div>

                {/* Content */}
                <h3 className="display-font text-lg font-bold text-white mb-3 group-hover:gradient-text transition-all duration-300">
                  {f.title}
                </h3>
                <p className="text-white/50 text-sm leading-relaxed flex-1">{f.description}</p>

                {/* Bottom indicator */}
                <div className="mt-4 flex items-center gap-2">
                  <div className={`h-0.5 flex-1 bg-gradient-to-r ${f.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                  <Zap className={`w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity duration-500 text-white`} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
