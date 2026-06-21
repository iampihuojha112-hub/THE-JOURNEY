'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { AIChatWidget } from '@/components/ai/AIChatWidget';
import { generateTravelSummary } from '@/lib/gemini';
import {
  Globe, MapPin, Star, Flame, Award, Camera, Edit3,
  Calendar, TrendingUp, Heart, Users, Zap, BookOpen,
  Download, Share2, Sparkles, Loader2, Lock, Eye
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '@/store/useAppStore';
import { useRouter } from 'next/navigation';

const MOCK_TRIPS = [
  { id: 1, dest: 'Bali, Indonesia', date: 'May 2025', days: 7, emoji: '🌴', status: 'completed', rating: 5, budget: 1800, mood: '🧘 Peaceful' },
  { id: 2, dest: 'Kyoto, Japan', date: 'Apr 2025', days: 5, emoji: '🌸', status: 'completed', rating: 5, budget: 2400, mood: '🎌 Cultural' },
  { id: 3, dest: 'Santorini, Greece', date: 'Jun 2025', days: 4, emoji: '🏛️', status: 'upcoming', rating: null, budget: 3200, mood: '💕 Romantic' },
  { id: 4, dest: 'Iceland', date: 'Dec 2024', days: 6, emoji: '🌌', status: 'completed', rating: 5, budget: 2900, mood: '✨ Magical' },
  { id: 5, dest: 'Patagonia', date: 'Jan 2025', days: 9, emoji: '🏔️', status: 'completed', rating: 4, budget: 3500, mood: '💪 Adventure' },
];

const MOCK_BADGES = [
  { icon: '🌍', name: 'Globe Trotter', desc: '10+ countries', earned: true, date: 'Mar 2025' },
  { icon: '🧠', name: 'AI Pioneer', desc: '10 AI itineraries', earned: true, date: 'Apr 2025' },
  { icon: '🔥', name: '7-Day Warrior', desc: '7-day streak', earned: true, date: 'May 2025' },
  { icon: '🎒', name: 'First Journey', desc: 'First trip', earned: true, date: 'Jan 2024' },
  { icon: '💎', name: 'Explorer Elite', desc: '20 trips', earned: false },
  { icon: '🏆', name: 'World Wanderer', desc: '50 countries', earned: false },
  { icon: '📸', name: 'Memory Keeper', desc: '100 photos', earned: false },
  { icon: '🌿', name: 'Carbon Champion', desc: '100kg offset', earned: false },
];

const MOCK_JOURNAL = [
  { id: 1, title: 'The Morning of Fushimi Inari', location: 'Kyoto', date: 'Apr 12', preview: '5AM. Not a soul in sight. A thousand torii gates glowing orange against the misty forest...', emoji: '⛩️' },
  { id: 2, title: 'Sunset From the Caldera', location: 'Santorini', date: 'Jun 3', preview: 'They say every sunset here is different. They\'re right. This one turned the whole sea into liquid gold...', emoji: '🌅' },
  { id: 3, title: 'Lost in Ubud\'s Rice Fields', location: 'Bali', date: 'May 18', preview: 'I followed a dirt path I wasn\'t supposed to and ended up in the most beautiful terrace I\'ve ever seen...', emoji: '🌿' },
];

import { tripsAPI } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { useEffect, useCallback, memo, useMemo } from 'react';

const TripCard = memo(({ trip, onView, onEdit, onDuplicate, onDelete }: any) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    animate={{ opacity: 1, x: 0 }}
    className="glass border border-white/5 hover:border-cyan-400/20 rounded-2xl p-5 flex items-center gap-5 transition-all group"
  >
    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-400/20 to-violet-500/20 flex items-center justify-center overflow-hidden flex-shrink-0">
      {trip.cover_image && trip.cover_image.startsWith('http') ? (
        <img src={trip.cover_image} className="w-full h-full object-cover" />
      ) : (
        <span className="text-3xl">{trip.emoji || '🗺️'}</span>
      )}
    </div>
    <div className="flex-1">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-white font-bold">{trip.title || trip.dest}</h3>
          <div className="flex items-center gap-3 text-white/40 text-xs mt-0.5">
            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {trip.start_date || trip.date}</span>
            <span>·</span>
            <span>{trip.end_date || `${trip.days} days`}</span>
            <span>·</span>
            <span className="text-cyan-400/70">{trip.destination || trip.dest}</span>
          </div>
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
        </div>
      </div>
    </div>
    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
      <button className="p-2 glass rounded-lg hover:border-cyan-400/50 text-white/50 hover:text-white" title="View" onClick={() => onView(trip.id)}><Eye className="w-4 h-4" /></button>
      <button className="p-2 glass rounded-lg hover:border-cyan-400/50 text-white/50 hover:text-white" title="Edit" onClick={() => onEdit(trip.id)}><Edit3 className="w-4 h-4" /></button>
      <button className="p-2 glass rounded-lg hover:border-cyan-400/50 text-white/50 hover:text-white" title="Duplicate" onClick={() => onDuplicate(trip.id)}>⎘</button>
      <button className="p-2 glass rounded-lg hover:border-red-400/50 text-white/50 hover:text-red-400" title="Delete" onClick={() => onDelete(trip.id)}>✕</button>
    </div>
  </motion.div>
));
TripCard.displayName = 'TripCard';

export default function ProfilePage() {
  const router = useRouter();
  const { user } = useAppStore();
  const [activeTab, setActiveTab] = useState<'trips' | 'badges' | 'journal' | 'stats'>('trips');
  const [aiSummaryLoading, setAiSummaryLoading] = useState(false);
  const [aiSummary, setAiSummary] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [myTrips, setMyTrips] = useState<any[]>([]);

  const fetchTrips = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      const res = await tripsAPI.getTrips(session.user.id, 50) as any;
      if (res.success && res.data?.trips) {
        setMyTrips(res.data.trips);
      }
    }
  }, []);

  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const handleDeleteTrip = useCallback(async (id: string) => {
    if (confirm('Are you sure you want to delete this trip?')) {
      const res = await tripsAPI.deleteTrip(id);
      if (res.success) { toast.success('Trip deleted'); fetchTrips(); }
    }
  }, [fetchTrips]);

  const handleDuplicateTrip = useCallback(async (id: string) => {
    toast.loading('Duplicating trip...', { id: 'dup' });
    try {
      const res = await fetch(`/api/v1/trips/${id}/duplicate`, { method: 'POST' }).then(r => r.json());
      if (res.success) {
        toast.success('Trip duplicated!', { id: 'dup' });
        fetchTrips();
      } else throw new Error(res.error || 'Failed to duplicate');
    } catch (e: any) {
      toast.error(e.message, { id: 'dup' });
    }
  }, [fetchTrips]);

  const handleViewTrip = useCallback((id: string) => {
    router.push(`/planner?tripId=${id}`);
  }, [router]);

  const handleEditTrip = useCallback((id: string) => {
    router.push(`/planner?tripId=${id}`);
  }, [router]);

  const profileUser = user || {
    full_name: 'Alex Explorer', username: 'alex_explorer',
    xp: 4250, level: 12, streak_days: 7,
    total_trips: 15, countries_visited: 23, role: 'tourist',
  };

  const xpToNext = 5000;
  const xpPct = Math.min(100, (profileUser.xp / xpToNext) * 100);

  const handleAISummary = async () => {
    setAiSummaryLoading(true);
    try {
      const result = await generateTravelSummary({
        traveler: profileUser.full_name,
        trips: MOCK_TRIPS.filter(t => t.status === 'completed').map(t => t.dest),
        totalCountries: profileUser.countries_visited,
        favoriteDestination: 'Kyoto, Japan',
        travelStyle: 'adventure & cultural',
      });
      setAiSummary(result);
    } catch {
      toast.error('AI summary failed. Check your API key.');
    } finally {
      setAiSummaryLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020609]">
      <Navbar />

      <div className="pt-24 pb-16 px-6 max-w-5xl mx-auto">
        {/* Profile Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass border border-white/10 rounded-3xl p-8 mb-6 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-violet-500/5 to-pink-500/5" />
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />

          <div className="relative flex flex-col md:flex-row items-start gap-6">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center text-3xl font-black display-font text-black shadow-neon-cyan">
                {profileUser.full_name?.charAt(0) || 'V'}
              </div>
              <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-600 rounded-lg flex items-center justify-center display-font text-black text-xs font-black">
                {profileUser.level}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h1 className="display-font text-3xl font-black text-white">{profileUser.full_name}</h1>
                  <div className="text-cyan-400 text-sm">@{profileUser.username}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs px-2 py-0.5 glass border border-cyan-500/30 rounded-full text-cyan-400 display-font capitalize">
                      {profileUser.role}
                    </span>
                    <span className="text-xs px-2 py-0.5 glass border border-yellow-500/30 rounded-full text-yellow-400">
                      Level {profileUser.level} Explorer
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Profile link copied!'); }}
                    className="p-2 glass border border-white/10 rounded-xl hover:border-cyan-400/30 transition-all text-white/50 hover:text-white"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="flex items-center gap-2 px-4 py-2 glass border border-white/10 rounded-xl hover:border-cyan-400/30 text-sm text-white/70 hover:text-white transition-all"
                  >
                    <Edit3 className="w-4 h-4" />
                    Edit
                  </button>
                </div>
              </div>

              {/* XP Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-yellow-400 display-font">{profileUser.xp.toLocaleString()} XP</span>
                  <span className="text-white/30">{xpToNext.toLocaleString()} to Level {(profileUser.level || 1) + 1}</span>
                </div>
                <div className="h-2.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${xpPct}%` }}
                    transition={{ duration: 1.2, ease: 'easeOut' }}
                    className="h-full bg-gradient-to-r from-yellow-400 to-orange-600 rounded-full"
                  />
                </div>
              </div>

              {/* Stats row */}
              <div className="flex flex-wrap gap-6">
                {[
                  { icon: Globe, label: 'Countries', value: profileUser.countries_visited, color: 'text-cyan-400' },
                  { icon: MapPin, label: 'Trips', value: profileUser.total_trips, color: 'text-violet-400' },
                  { icon: Flame, label: 'Streak', value: `${profileUser.streak_days}d`, color: 'text-orange-400' },
                  { icon: Award, label: 'Badges', value: MOCK_BADGES.filter(b => b.earned).length, color: 'text-yellow-400' },
                ].map(({ icon: Icon, label, value, color }) => (
                  <div key={label} className="text-center">
                    <div className={`text-2xl font-black display-font ${color}`}>{value}</div>
                    <div className="text-white/40 text-xs flex items-center gap-1">
                      <Icon className="w-3 h-3" />{label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* AI Travel Summary */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass border border-violet-500/20 rounded-2xl p-5 mb-6"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-violet-400" />
              <span className="display-font text-white font-bold">AI Travel Memory</span>
            </div>
            <button
              onClick={handleAISummary}
              disabled={aiSummaryLoading}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-violet-400 to-pink-600 text-white text-sm font-bold display-font rounded-xl hover:opacity-90 disabled:opacity-40 transition-all"
            >
              {aiSummaryLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {aiSummary ? 'Regenerate' : 'Generate AI Summary'}
            </button>
          </div>
          {aiSummary ? (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-white/70 leading-relaxed italic">
              "{aiSummary}"
            </motion.p>
          ) : (
            <p className="text-white/30 text-sm">Click to generate a cinematic AI summary of your travel journey...</p>
          )}
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-none">
          {[
            { id: 'trips', label: 'My Trips', icon: MapPin },
            { id: 'badges', label: 'Achievements', icon: Award },
            { id: 'journal', label: 'Journal', icon: BookOpen },
            { id: 'stats', label: 'Travel DNA', icon: TrendingUp },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm display-font whitespace-nowrap transition-all ${
                activeTab === id
                  ? 'bg-gradient-to-r from-cyan-400 to-violet-600 text-black font-bold'
                  : 'glass border border-white/10 text-white/50 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* TRIPS */}
          {activeTab === 'trips' && (
            <motion.div key="trips" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              {(myTrips.length > 0 ? myTrips : MOCK_TRIPS).map((trip: any) => (
                <TripCard 
                  key={trip.id} 
                  trip={trip} 
                  onView={handleViewTrip} 
                  onEdit={handleEditTrip} 
                  onDuplicate={handleDuplicateTrip} 
                  onDelete={handleDeleteTrip} 
                />
              ))}
            </motion.div>
          )}

          {/* BADGES */}
          {activeTab === 'badges' && (
            <motion.div key="badges" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {MOCK_BADGES.map((badge, i) => (
                <motion.div
                  key={badge.name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06 }}
                  className={`glass border rounded-2xl p-5 text-center transition-all ${
                    badge.earned
                      ? 'border-yellow-500/30 hover:border-yellow-500/60'
                      : 'border-white/5 opacity-40 grayscale'
                  }`}
                >
                  <div className="text-4xl mb-3">{badge.icon}</div>
                  <div className="text-white font-bold text-sm display-font mb-1">{badge.name}</div>
                  <div className="text-white/40 text-xs mb-2">{badge.desc}</div>
                  {badge.earned ? (
                    <div className="text-yellow-400 text-xs">✓ {badge.date}</div>
                  ) : (
                    <div className="text-white/20 text-xs flex items-center justify-center gap-1"><Lock className="w-3 h-3" />Locked</div>
                  )}
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* JOURNAL */}
          {activeTab === 'journal' && (
            <motion.div key="journal" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="flex justify-end mb-2">
                <button className="btn-primary text-sm flex items-center gap-2 py-2.5 px-5">
                  <Edit3 className="w-4 h-4" /> New Entry
                </button>
              </div>
              {MOCK_JOURNAL.map((entry, i) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass border border-white/5 hover:border-white/15 rounded-2xl p-6 cursor-pointer transition-all group"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-400/20 to-violet-500/20 flex items-center justify-center text-2xl flex-shrink-0">
                      {entry.emoji}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-1">
                        <h3 className="text-white font-bold group-hover:text-cyan-400 transition-colors">{entry.title}</h3>
                        <div className="text-white/30 text-xs flex items-center gap-2">
                          <MapPin className="w-3 h-3" />{entry.location}
                          <span>· {entry.date}</span>
                        </div>
                      </div>
                      <p className="text-white/50 text-sm leading-relaxed line-clamp-2">{entry.preview}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* STATS / TRAVEL DNA */}
          {activeTab === 'stats' && (
            <motion.div key="stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid md:grid-cols-2 gap-5">
              {[
                { label: 'Adventure', value: 85, color: 'from-cyan-400 to-blue-600', icon: '🏔️' },
                { label: 'Cultural', value: 72, color: 'from-violet-400 to-purple-600', icon: '🏛️' },
                { label: 'Food & Cuisine', value: 91, color: 'from-yellow-400 to-orange-600', icon: '🍜' },
                { label: 'Nature & Wildlife', value: 78, color: 'from-emerald-400 to-teal-600', icon: '🌿' },
                { label: 'Luxury', value: 63, color: 'from-pink-400 to-rose-600', icon: '💎' },
                { label: 'Photography', value: 88, color: 'from-indigo-400 to-blue-600', icon: '📸' },
              ].map((stat, i) => (
                <div key={stat.label} className="glass border border-white/5 rounded-2xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{stat.icon}</span>
                      <span className="text-white font-semibold">{stat.label}</span>
                    </div>
                    <span className="display-font text-lg font-black text-white">{stat.value}%</span>
                  </div>
                  <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${stat.value}%` }}
                      transition={{ duration: 1, delay: i * 0.1 }}
                      className={`h-full bg-gradient-to-r ${stat.color} rounded-full`}
                    />
                  </div>
                </div>
              ))}

              <div className="md:col-span-2 glass border border-white/5 rounded-2xl p-5">
                <h3 className="display-font text-white font-bold mb-4">Countries Visited</h3>
                <div className="flex flex-wrap gap-2">
                  {['🇯🇵 Japan', '🇮🇩 Indonesia', '🇬🇷 Greece', '🇮🇸 Iceland', '🇦🇷 Argentina',
                    '🇵🇹 Portugal', '🇹🇭 Thailand', '🇸🇬 Singapore', '🇮🇳 India', '🇳🇿 New Zealand',
                    '🇫🇷 France', '🇮🇹 Italy', '🇺🇸 USA', '🇦🇺 Australia', '🇲🇻 Maldives',
                  ].map(c => (
                    <span key={c} className="px-3 py-1.5 glass border border-white/10 rounded-full text-sm text-white/70">{c}</span>
                  ))}
                  <span className="px-3 py-1.5 glass border border-cyan-400/30 rounded-full text-sm text-cyan-400">+8 more</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AIChatWidget />
    </div>
  );
}
