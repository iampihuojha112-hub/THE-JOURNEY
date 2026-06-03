'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import dynamic from 'next/dynamic';
const AIChatWidget = dynamic(() => import('@/components/ai/AIChatWidget').then(mod => mod.AIChatWidget), { ssr: false });
import {
  BarChart, Bar, LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  Globe, TrendingUp, Zap, Star, MapPin, Calendar, Award,
  Users, Heart, Camera, Flame, Target, DollarSign, Shield
} from 'lucide-react';
import Link from 'next/link';

const MOCK_TRAVEL_DATA = [
  { month: 'Jan', trips: 2, cost: 1800, countries: 1 },
  { month: 'Feb', trips: 1, cost: 900, countries: 1 },
  { month: 'Mar', trips: 3, cost: 3200, countries: 2 },
  { month: 'Apr', trips: 2, cost: 2100, countries: 2 },
  { month: 'May', trips: 4, cost: 4500, countries: 3 },
  { month: 'Jun', trips: 3, cost: 3800, countries: 2 },
];

const MOOD_RADAR = [
  { subject: 'Adventure', A: 85 }, { subject: 'Culture', A: 70 },
  { subject: 'Food', A: 90 }, { subject: 'Nature', A: 75 },
  { subject: 'Luxury', A: 60 }, { subject: 'Social', A: 80 },
];

const RECENT_TRIPS = [
  { id: 1, destination: 'Bali, Indonesia', date: 'May 2025', duration: '7 days', status: 'completed', rating: 5, cover: '🌴' },
  { id: 2, destination: 'Kyoto, Japan', date: 'Apr 2025', duration: '5 days', status: 'completed', rating: 5, cover: '🌸' },
  { id: 3, destination: 'Santorini, Greece', date: 'Jun 2025', duration: '4 days', status: 'upcoming', rating: null, cover: '🏛️' },
];

const ACHIEVEMENTS = [
  { icon: '🌍', label: 'World Explorer', desc: 'Visited 10+ countries', unlocked: true },
  { icon: '⚡', label: 'AI Pioneer', desc: 'Used AI planner 10 times', unlocked: true },
  { icon: '🔥', label: '7-Day Streak', desc: 'Logged in 7 days', unlocked: true },
  { icon: '💎', label: 'Elite Traveler', desc: 'Completed 20 trips', unlocked: false },
  { icon: '📸', label: 'Memory Keeper', desc: 'Uploaded 100 photos', unlocked: false },
  { icon: '🤝', label: 'Community Star', desc: 'Got 500 followers', unlocked: false },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="glass border border-white/10 rounded-xl p-3 text-xs">
        <div className="text-white/50 mb-1">{label}</div>
        {payload.map((p: any) => (
          <div key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</div>
        ))}
      </div>
    );
  }
  return null;
};

import { tripsAPI } from '@/lib/api';
import { supabase } from '@/lib/supabase';

export default function DashboardPage() {
  const [xp] = useState(4250);
  const [level] = useState(12);
  const xpToNext = 5000;
  const [recentTrips, setRecentTrips] = useState<any[]>([]);

  useEffect(() => {
    const fetchTrips = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const res = await tripsAPI.getTrips(session.user.id, 5) as any;
        if (res.success && res.data?.trips) {
          setRecentTrips(res.data.trips);
        }
      }
    };
    fetchTrips();
  }, []);

  return (
    <div className="min-h-screen bg-[#020609]">
      <Navbar />
      <div className="pt-24 pb-16 px-6 max-w-7xl mx-auto">
        
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="display-font text-4xl font-black text-white mb-1">
                Mission <span className="gradient-text">Control</span>
              </h1>
              <p className="text-white/50">Your travel intelligence dashboard</p>
            </div>
            <Link href="/planner">
              <motion.button whileHover={{ scale: 1.05 }} className="btn-primary flex items-center gap-2">
                <Zap className="w-4 h-4" />
                Plan New Trip
              </motion.button>
            </Link>
          </div>
        </motion.div>

        {/* XP / Level Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass border border-yellow-500/20 rounded-2xl p-5 mb-6 flex items-center gap-6"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-600 flex items-center justify-center">
            <span className="display-font text-2xl font-black text-black">{level}</span>
          </div>
          <div className="flex-1">
            <div className="flex justify-between mb-2">
              <span className="text-yellow-400 display-font font-bold">Level {level} Explorer</span>
              <span className="text-white/40 text-sm">{xp} / {xpToNext} XP</span>
            </div>
            <div className="h-3 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(xp / xpToNext) * 100}%` }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-yellow-400 to-orange-600 rounded-full"
              />
            </div>
            <div className="text-white/40 text-xs mt-1">{xpToNext - xp} XP to Level {level + 1}</div>
          </div>
          <div className="flex gap-3">
            <div className="text-center">
              <div className="text-2xl font-black text-cyan-400 display-font">15</div>
              <div className="text-white/40 text-xs">Trips</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-black text-violet-400 display-font">23</div>
              <div className="text-white/40 text-xs">Countries</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-black text-pink-400 display-font flex items-center gap-1">
                <Flame className="w-5 h-5" />7
              </div>
              <div className="text-white/40 text-xs">Day Streak</div>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { icon: Globe, label: 'Countries', value: '23', change: '+3 this year', color: 'text-cyan-400', bg: 'from-cyan-400/10 to-blue-500/10', border: 'border-cyan-500/20' },
            { icon: MapPin, label: 'Cities', value: '47', change: '+8 this year', color: 'text-violet-400', bg: 'from-violet-400/10 to-purple-500/10', border: 'border-violet-500/20' },
            { icon: DollarSign, label: 'Total Spent', value: '$18.4K', change: 'lifetime travel', color: 'text-yellow-400', bg: 'from-yellow-400/10 to-orange-500/10', border: 'border-yellow-500/20' },
            { icon: Star, label: 'Avg Rating', value: '4.9★', change: 'all reviews', color: 'text-pink-400', bg: 'from-pink-400/10 to-rose-500/10', border: 'border-pink-500/20' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`glass border ${stat.border} rounded-2xl p-5 bg-gradient-to-br ${stat.bg}`}
            >
              <stat.icon className={`w-6 h-6 ${stat.color} mb-3`} />
              <div className={`text-3xl font-black display-font ${stat.color}`}>{stat.value}</div>
              <div className="text-white font-semibold text-sm">{stat.label}</div>
              <div className="text-white/40 text-xs">{stat.change}</div>
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          {/* Travel Activity Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="md:col-span-2 glass border border-white/10 rounded-2xl p-5"
          >
            <h3 className="display-font text-white mb-4">Travel Activity</h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={MOCK_TRAVEL_DATA}>
                <defs>
                  <linearGradient id="cg1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00F5FF" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00F5FF" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="cg2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
                <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="trips" name="Trips" stroke="#00F5FF" fill="url(#cg1)" strokeWidth={2} />
                <Area type="monotone" dataKey="countries" name="Countries" stroke="#8B5CF6" fill="url(#cg2)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Mood Radar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass border border-white/10 rounded-2xl p-5"
          >
            <h3 className="display-font text-white mb-4">Travel DNA</h3>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={MOOD_RADAR}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.5)' }} />
                <Radar name="Style" dataKey="A" stroke="#00F5FF" fill="#00F5FF" fillOpacity={0.2} />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Recent Trips + Achievements */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Recent Trips */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass border border-white/10 rounded-2xl p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="display-font text-white">Recent Trips</h3>
              <Link href="/planner" className="text-cyan-400 text-sm hover:text-cyan-300">+ New Trip</Link>
            </div>
            <div className="space-y-3">
              {(recentTrips.length > 0 ? recentTrips : RECENT_TRIPS).map(trip => (
                <div key={trip.id} className="flex items-center gap-4 p-3 glass rounded-xl border border-white/5 hover:border-white/15 transition-all group">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400/20 to-violet-500/20 flex items-center justify-center overflow-hidden">
                    {trip.cover_image && trip.cover_image.startsWith('http') ? (
                      <img src={trip.cover_image} alt={trip.destination} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl">{trip.cover || '🗺️'}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="text-white font-semibold text-sm">{trip.title || trip.destination}</div>
                    <div className="text-white/40 text-xs">{trip.start_date || trip.date} · {trip.end_date || trip.duration}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${
                      trip.status === 'completed'
                        ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                        : trip.status === 'confirmed'
                        ? 'border-cyan-500/30 text-cyan-400 bg-cyan-500/10'
                        : 'border-yellow-500/30 text-yellow-400 bg-yellow-500/10'
                    }`}>
                      {trip.status}
                    </span>
                    {trip.rating && (
                      <div className="flex items-center gap-1 text-yellow-400 text-xs">
                        <Star className="w-3 h-3 fill-yellow-400" />
                        {trip.rating}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Achievements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="glass border border-white/10 rounded-2xl p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="display-font text-white">Achievements</h3>
              <span className="text-white/40 text-sm">3/6 unlocked</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {ACHIEVEMENTS.map(a => (
                <div
                  key={a.label}
                  className={`p-3 rounded-xl border text-center transition-all ${
                    a.unlocked
                      ? 'border-yellow-500/30 bg-yellow-500/10'
                      : 'border-white/5 opacity-40 grayscale'
                  }`}
                >
                  <div className="text-3xl mb-1">{a.icon}</div>
                  <div className="text-xs font-bold text-white display-font">{a.label}</div>
                  <div className="text-white/40 text-xs">{a.desc}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* AI Recommendations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="glass border border-violet-500/20 rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-400 to-pink-600 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="display-font text-white">AI Picks For You</h3>
              <p className="text-white/40 text-xs">Based on your travel DNA</p>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { dest: '🇰🇷 Seoul, South Korea', reason: 'Your K-culture interest + budget fits perfectly', match: 97, action: 'Plan Now' },
              { dest: '🇵🇹 Porto, Portugal', reason: 'Matches your food & architecture preferences', match: 94, action: 'Explore' },
              { dest: '🇸🇬 Singapore', reason: 'Next-gen city for tech-savvy adventurers like you', match: 91, action: 'Discover' },
            ].map(rec => (
              <Link href={`/planner?destination=${encodeURIComponent(rec.dest.split(' ').slice(1).join(' '))}`} key={rec.dest}>
                <div className="glass border border-white/10 rounded-xl p-4 hover:border-violet-400/30 transition-all group cursor-pointer">
                  <div className="text-2xl mb-2">{rec.dest.split(' ')[0]}</div>
                  <div className="text-white font-semibold text-sm mb-1">{rec.dest.split(' ').slice(1).join(' ')}</div>
                  <div className="text-white/40 text-xs mb-3">{rec.reason}</div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Target className="w-3 h-3 text-violet-400" />
                      <span className="text-violet-400 text-xs font-bold">{rec.match}% match</span>
                    </div>
                    <span className="text-cyan-400 text-xs group-hover:translate-x-1 transition-transform">{rec.action} →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
      <AIChatWidget />
    </div>
  );
}
