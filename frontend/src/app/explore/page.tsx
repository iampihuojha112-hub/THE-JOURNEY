'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import dynamic from 'next/dynamic';
const AIChatWidget = dynamic(() => import('@/components/ai/AIChatWidget').then(mod => mod.AIChatWidget), { ssr: false });
import { generateHiddenGems, getMoodBasedDestinations } from '@/lib/gemini';
import {
  Globe, Search, Sparkles, MapPin, Star, TrendingUp, Filter,
  Heart, Zap, Eye, Compass, Loader2, ChevronRight, Wind, Thermometer
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

const EXPLORE_CATEGORIES = [
  { id: 'all', label: 'All', icon: '🌍' },
  { id: 'trending', label: 'Trending', icon: '🔥' },
  { id: 'hidden', label: 'Hidden Gems', icon: '💎' },
  { id: 'adventure', label: 'Adventure', icon: '🏔️' },
  { id: 'luxury', label: 'Luxury', icon: '✨' },
  { id: 'budget', label: 'Budget', icon: '💰' },
  { id: 'eco', label: 'Eco', icon: '🌿' },
  { id: 'cultural', label: 'Cultural', icon: '🏛️' },
];

const SAMPLE_DESTINATIONS = [
  { id: 1, name: 'Santorini', country: 'Greece', category: 'luxury', rating: 4.9, price: '$$$$', temp: '27°C', image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=600&q=80', mood: 'romantic', travelers: 12400, trending: true, desc: 'Iconic caldera views, whitewashed buildings, world-class sunsets.' },
  { id: 2, name: 'Kyoto', country: 'Japan', category: 'cultural', rating: 4.8, price: '$$$', temp: '22°C', image: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=600&q=80', mood: 'cultural', travelers: 18200, trending: true, desc: 'Ancient temples, geisha districts, cherry blossoms in harmony.' },
  { id: 3, name: 'Patagonia', country: 'Argentina', category: 'adventure', rating: 4.9, price: '$$$', temp: '10°C', image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=600&q=80', mood: 'wild', travelers: 5800, trending: false, desc: 'Dramatic glaciers, endless steppes, raw Andean wilderness.' },
  { id: 4, name: 'Maldives', country: 'Indian Ocean', category: 'luxury', rating: 5.0, price: '$$$$$', temp: '29°C', image: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=600&q=80', mood: 'luxury', travelers: 9300, trending: true, desc: 'Overwater bungalows, crystal lagoons, coral reef diving.' },
  { id: 5, name: 'Bali', country: 'Indonesia', category: 'budget', rating: 4.7, price: '$$', temp: '28°C', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=600&q=80', mood: 'spiritual', travelers: 24100, trending: true, desc: 'Rice terraces, Hindu temples, surf breaks, and jungle retreats.' },
  { id: 6, name: 'Iceland', country: 'Nordic', category: 'adventure', rating: 4.8, price: '$$$$', temp: '8°C', image: 'https://images.unsplash.com/photo-1520769945061-0a448c463865?w=600&q=80', mood: 'mystical', travelers: 7600, trending: false, desc: 'Northern lights, geysers, black sand beaches, midnight sun.' },
  { id: 7, name: 'Porto', country: 'Portugal', category: 'hidden', rating: 4.7, price: '$$', temp: '20°C', image: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?w=600&q=80', mood: 'romantic', travelers: 11000, trending: false, desc: 'Azulejo tiles, port wine cellars, cobblestone streets.' },
  { id: 8, name: 'Chiang Mai', country: 'Thailand', category: 'hidden', rating: 4.6, price: '$', temp: '30°C', image: 'https://images.unsplash.com/photo-1562602833-0f4ab2fc46e5?w=600&q=80', mood: 'cultural', travelers: 14200, trending: false, desc: 'Night bazaars, elephant sanctuaries, mountain temple treks.' },
  { id: 9, name: 'Amalfi Coast', country: 'Italy', category: 'luxury', rating: 4.9, price: '$$$$', temp: '25°C', image: 'https://images.unsplash.com/photo-1533934863583-5bc49cff3c18?w=600&q=80', mood: 'romantic', travelers: 16800, trending: true, desc: 'Cliffside villages, turquoise sea, fresh limoncello.' },
  { id: 10, name: 'Machu Picchu', country: 'Peru', category: 'adventure', rating: 5.0, price: '$$$', temp: '18°C', image: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?w=600&q=80', mood: 'historic', travelers: 8900, trending: false, desc: 'Inca citadel above the clouds, mystical Andean energy.' },
  { id: 11, name: 'Cappadocia', country: 'Turkey', category: 'hidden', rating: 4.8, price: '$$', temp: '22°C', image: 'https://images.unsplash.com/photo-1570641963303-92ce4845ed4c?w=600&q=80', mood: 'magical', travelers: 10200, trending: true, desc: 'Hot air balloons over fairy chimneys at sunrise.' },
  { id: 12, name: 'Serengeti', country: 'Tanzania', category: 'eco', rating: 4.9, price: '$$$$$', temp: '25°C', image: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=600&q=80', mood: 'wild', travelers: 4100, trending: false, desc: 'Great Migration, Big Five, authentic African safari.' },
];

const MOODS = ['😎 Chill', '⚡ Excited', '💕 Romantic', '🏄 Adventurous', '🔍 Curious', '😌 Relaxed'];

export default function ExplorePage() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [liked, setLiked] = useState<Set<number>>(new Set());
  const [selectedMood, setSelectedMood] = useState('');
  const [moodResults, setMoodResults] = useState<any>(null);
  const [hiddenGems, setHiddenGems] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [gemsLoading, setGemsLoading] = useState(false);
  const [gemsQuery, setGemsQuery] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');

  const filtered = SAMPLE_DESTINATIONS.filter(d => {
    const matchCat = activeCategory === 'all' || d.category === activeCategory;
    const matchSearch = !search || d.name.toLowerCase().includes(search.toLowerCase()) || d.country.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const toggleLike = (id: number) => {
    setLiked(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
  };

  const handleMoodSearch = async () => {
    if (!selectedMood) return toast.error('Select a mood first');
    setAiLoading(true);
    try {
      const moodText = selectedMood.split(' ').slice(1).join(' ');
      const result = await getMoodBasedDestinations(moodText, 'moderate', '1-2 weeks');
      setMoodResults(typeof result === 'string' ? JSON.parse(result) : result);
    } catch {
      toast.error('Mood AI failed. Check your Gemini API key.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleHiddenGems = async () => {
    if (!gemsQuery) return toast.error('Enter a destination');
    setGemsLoading(true);
    try {
      const result = await generateHiddenGems(gemsQuery);
      setHiddenGems(typeof result === 'string' ? null : result);
      if (!result) toast.error('No gems found. Try another destination.');
    } catch {
      toast.error('Hidden gems AI failed.');
    } finally {
      setGemsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020609]">
      <Navbar />

      {/* Hero */}
      <div className="pt-24 pb-8 px-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/8 rounded-full blur-3xl" />
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-violet-500/8 rounded-full blur-3xl" />
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-px h-6 bg-cyan-400" />
              <span className="text-cyan-400 display-font text-sm tracking-widest">AI-CURATED WORLD</span>
            </div>
            <h1 className="display-font text-5xl font-black text-white mb-2">
              Explore <span className="gradient-text">Destinations</span>
            </h1>
            <p className="text-white/50">Discover 10,000+ destinations curated by AI intelligence</p>
          </motion.div>

          {/* Search bar */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex gap-3 mb-6">
            <div className="flex-1 flex items-center gap-3 glass border border-white/10 focus-within:border-cyan-400/50 rounded-xl px-4 py-3 transition-all">
              <Search className="w-5 h-5 text-white/30" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search destinations, countries, moods..."
                className="flex-1 bg-transparent text-white placeholder-white/30 focus:outline-none"
              />
            </div>
            <button className="px-4 py-3 glass border border-white/10 rounded-xl hover:border-white/25 transition-all text-white/50 hover:text-white">
              <Filter className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1 glass border border-white/10 rounded-xl p-1">
              {['grid', 'list'].map(v => (
                <button
                  key={v}
                  onClick={() => setView(v as any)}
                  className={`px-3 py-2 rounded-lg text-xs display-font transition-all ${view === v ? 'bg-cyan-400/20 text-cyan-400' : 'text-white/40 hover:text-white'}`}
                >
                  {v === 'grid' ? '⊞' : '☰'}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Category pills */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="flex gap-2 overflow-x-auto scrollbar-none pb-2">
            {EXPLORE_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-sm display-font transition-all ${
                  activeCategory === cat.id
                    ? 'bg-gradient-to-r from-cyan-400 to-violet-600 text-black font-bold'
                    : 'glass border border-white/10 text-white/50 hover:text-white hover:border-white/25'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </motion.div>
        </div>
      </div>

      <div className="px-6 pb-16 max-w-7xl mx-auto">
        {/* Mood-based AI section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass border border-violet-500/20 rounded-2xl p-6 mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-400 to-pink-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="display-font text-white font-bold">Mood Intelligence Engine</h2>
              <p className="text-white/40 text-xs">AI picks destinations based on how you feel right now</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mb-4">
            {MOODS.map(m => (
              <button
                key={m}
                onClick={() => setSelectedMood(m)}
                className={`px-4 py-2 rounded-full text-sm transition-all ${
                  selectedMood === m
                    ? 'bg-violet-500/30 border border-violet-400 text-violet-300'
                    : 'glass border border-white/10 text-white/50 hover:border-white/25 hover:text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <button
            onClick={handleMoodSearch}
            disabled={aiLoading || !selectedMood}
            className="btn-primary flex items-center gap-2 text-sm disabled:opacity-40"
          >
            {aiLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Finding matches...</> : <><Sparkles className="w-4 h-4" /> Find My Destinations</>}
          </button>

          {/* Mood Results */}
          <AnimatePresence>
            {moodResults?.destinations && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-5 grid md:grid-cols-3 gap-4"
              >
                {moodResults.destinations.slice(0, 6).map((dest: any, i: number) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="glass border border-white/10 rounded-xl p-4 hover:border-violet-400/30 transition-all"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="text-white font-bold text-sm">{dest.name}</div>
                        <div className="text-white/40 text-xs">{dest.country}</div>
                      </div>
                      <div className="flex items-center gap-1 px-2 py-0.5 bg-violet-500/20 rounded-full">
                        <Zap className="w-3 h-3 text-violet-400" />
                        <span className="text-violet-400 text-xs">{dest.matchScore}%</span>
                      </div>
                    </div>
                    <p className="text-white/50 text-xs mb-3">{dest.whyPerfect}</p>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {dest.vibeKeywords?.slice(0, 3).map((k: string) => (
                        <span key={k} className="text-xs px-2 py-0.5 glass rounded-full border border-white/10 text-white/40">{k}</span>
                      ))}
                    </div>
                    <Link href={`/planner?destination=${encodeURIComponent(dest.name + ', ' + dest.country)}`}>
                      <button className="w-full text-xs py-2 glass border border-violet-400/30 rounded-lg text-violet-400 hover:bg-violet-400/10 transition-all flex items-center justify-center gap-1">
                        Plan This Trip <ChevronRight className="w-3 h-3" />
                      </button>
                    </Link>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-6">
          <div className="text-white/50 text-sm">
            <span className="text-white font-bold">{filtered.length}</span> destinations found
          </div>
          <div className="text-white/30 text-xs display-font">
            {activeCategory !== 'all' && `Filtered: ${activeCategory.toUpperCase()}`}
          </div>
        </div>

        {/* Destinations grid */}
        <div className={`${view === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5' : 'space-y-4'} mb-10`}>
          {filtered.map((dest, i) => (
            <motion.div
              key={dest.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 8) * 0.06 }}
            >
              {view === 'grid' ? (
                <ExploreCard dest={dest} liked={liked.has(dest.id)} onLike={() => toggleLike(dest.id)} />
              ) : (
                <ExploreListItem dest={dest} liked={liked.has(dest.id)} onLike={() => toggleLike(dest.id)} />
              )}
            </motion.div>
          ))}
        </div>

        {/* Hidden Gems Finder */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass border border-yellow-500/20 rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-600 flex items-center justify-center">
              <Compass className="w-5 h-5 text-black" />
            </div>
            <div>
              <h2 className="display-font text-white font-bold">AI Hidden Gems Discovery</h2>
              <p className="text-white/40 text-xs">Uncover secret spots that 99% of tourists never find</p>
            </div>
          </div>
          <div className="flex gap-3 mb-5">
            <input
              value={gemsQuery}
              onChange={e => setGemsQuery(e.target.value)}
              placeholder="Enter any destination (e.g. Tokyo, Bali, Paris...)"
              className="flex-1 glass border border-white/10 focus:border-yellow-400/50 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none transition-all text-sm"
            />
            <button
              onClick={handleHiddenGems}
              disabled={gemsLoading}
              className="px-5 py-3 bg-gradient-to-r from-yellow-400 to-orange-600 text-black font-bold display-font rounded-xl text-sm flex items-center gap-2 hover:scale-105 transition-transform disabled:opacity-40"
            >
              {gemsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Eye className="w-4 h-4" /> Discover</>}
            </button>
          </div>

          <AnimatePresence>
            {hiddenGems?.gems && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="grid md:grid-cols-2 gap-4"
              >
                {hiddenGems.gems.map((gem: any, i: number) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="glass border border-yellow-500/15 rounded-xl p-4 hover:border-yellow-500/35 transition-all"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <span className="text-xs px-2 py-0.5 bg-yellow-400/10 text-yellow-400 rounded-full border border-yellow-400/20 mb-2 inline-block">{gem.type}</span>
                        <h4 className="text-white font-bold">{gem.name}</h4>
                      </div>
                      <div className="flex items-center gap-1 text-yellow-400 text-sm">
                        <Star className="w-3 h-3 fill-yellow-400" />
                        {gem.rating}
                      </div>
                    </div>
                    <p className="text-white/50 text-sm mb-2">{gem.description}</p>
                    <div className="flex items-center gap-2 text-xs text-white/30">
                      <span>🕐 {gem.bestTime}</span>
                      <span>•</span>
                      <span>🚶 {gem.howToGet}</span>
                    </div>
                    {gem.insiderTip && (
                      <div className="mt-2 text-xs text-yellow-400/70">💡 {gem.insiderTip}</div>
                    )}
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <AIChatWidget />
    </div>
  );
}

function ExploreCard({ dest, liked, onLike }: { dest: any; liked: boolean; onLike: () => void }) {
  const [imgErr, setImgErr] = useState(false);
  return (
    <div className="relative group rounded-2xl overflow-hidden border border-white/5 hover:border-cyan-400/25 transition-all duration-300 hover:-translate-y-2 hover:shadow-neon-cyan">
      <div className="relative h-52 overflow-hidden">
        <img
          src={imgErr ? `https://source.unsplash.com/600x400/?${dest.name}` : dest.image}
          alt={dest.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          onError={() => setImgErr(true)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        <button
          onClick={e => { e.preventDefault(); onLike(); }}
          className={`absolute top-3 right-3 p-2 rounded-full glass border transition-all ${liked ? 'border-pink-400/50 text-pink-400' : 'border-white/20 text-white/50'}`}
        >
          <Heart className={`w-4 h-4 ${liked ? 'fill-pink-400' : ''}`} />
        </button>
        {dest.trending && (
          <span className="absolute top-3 left-3 px-2 py-1 glass border border-orange-400/30 text-orange-400 text-xs display-font rounded-full">🔥 HOT</span>
        )}
        <div className="absolute bottom-3 left-3 right-3">
          <div className="text-white font-black display-font text-lg">{dest.name}</div>
          <div className="text-white/60 text-xs flex items-center gap-1"><MapPin className="w-3 h-3" />{dest.country}</div>
        </div>
      </div>
      <div className="bg-[#0D1B2A]/90 p-4">
        <p className="text-white/50 text-xs mb-3 line-clamp-2">{dest.desc}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-yellow-400 text-xs"><Star className="w-3 h-3 fill-yellow-400" />{dest.rating}</div>
            <div className="flex items-center gap-1 text-white/40 text-xs"><Thermometer className="w-3 h-3" />{dest.temp}</div>
            <span className="text-cyan-400 text-xs">{dest.price}</span>
          </div>
          <Link href={`/planner?destination=${encodeURIComponent(dest.name + ', ' + dest.country)}`}>
            <button className="text-xs px-3 py-1.5 bg-gradient-to-r from-cyan-400 to-violet-600 text-black font-bold display-font rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
              Plan →
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

function ExploreListItem({ dest, liked, onLike }: { dest: any; liked: boolean; onLike: () => void }) {
  const [imgErr, setImgErr] = useState(false);
  return (
    <div className="flex gap-4 glass border border-white/5 hover:border-cyan-400/20 rounded-2xl p-4 transition-all group">
      <div className="w-28 h-20 rounded-xl overflow-hidden flex-shrink-0">
        <img src={imgErr ? `https://source.unsplash.com/300x200/?${dest.name}` : dest.image} alt={dest.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" onError={() => setImgErr(true)} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-white font-bold">{dest.name}</div>
            <div className="text-white/40 text-xs flex items-center gap-1"><MapPin className="w-3 h-3" />{dest.country}</div>
          </div>
          <button onClick={onLike} className={`p-1.5 transition-colors ${liked ? 'text-pink-400' : 'text-white/30 hover:text-pink-400'}`}><Heart className={`w-4 h-4 ${liked ? 'fill-pink-400' : ''}`} /></button>
        </div>
        <p className="text-white/40 text-xs mt-1 line-clamp-1">{dest.desc}</p>
        <div className="flex items-center gap-3 mt-2">
          <div className="flex items-center gap-1 text-yellow-400 text-xs"><Star className="w-3 h-3 fill-yellow-400" />{dest.rating}</div>
          <span className="text-cyan-400 text-xs">{dest.price}</span>
          <span className="text-white/30 text-xs">{dest.temp}</span>
          <Link href={`/planner?destination=${encodeURIComponent(dest.name + ', ' + dest.country)}`} className="ml-auto">
            <button className="text-xs px-3 py-1 bg-gradient-to-r from-cyan-400 to-violet-600 text-black font-bold display-font rounded-lg">Plan →</button>
          </Link>
        </div>
      </div>
    </div>
  );
}
