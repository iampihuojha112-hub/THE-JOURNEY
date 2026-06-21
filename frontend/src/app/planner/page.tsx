'use client';

import { useState, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import dynamic from 'next/dynamic';
const AIChatWidget = dynamic(() => import('@/components/ai/AIChatWidget').then(mod => mod.AIChatWidget), { ssr: false });
const ParticleField = dynamic(() => import('@/components/3d/ParticleField').then(mod => mod.ParticleField), { ssr: false });
const ItineraryDisplay = dynamic(() => import('@/components/ai/ItineraryDisplay').then(mod => mod.ItineraryDisplay), { ssr: false });
import { generateItinerary } from '@/lib/gemini';
import { tripsAPI } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import {
  Brain, MapPin, Calendar, DollarSign, Users, Heart, Leaf,
  Zap, Loader2, ChevronRight, Sparkles, Globe, Mic
} from 'lucide-react';
import toast from 'react-hot-toast';

const TRAVEL_TYPES = [
  { id: 'luxury', label: 'Luxury', icon: '💎' },
  { id: 'adventure', label: 'Adventure', icon: '🏔️' },
  { id: 'family', label: 'Family', icon: '👨‍👩‍👧' },
  { id: 'solo', label: 'Solo', icon: '🎒' },
  { id: 'romantic', label: 'Romantic', icon: '💕' },
  { id: 'eco', label: 'Eco-Tourism', icon: '🌿' },
  { id: 'cultural', label: 'Cultural', icon: '🏛️' },
  { id: 'backpacker', label: 'Backpacker', icon: '🛶' },
];

const INTERESTS = [
  'Food & Cuisine', 'History & Culture', 'Adventure Sports', 'Nature & Wildlife',
  'Photography', 'Art & Museums', 'Nightlife', 'Wellness & Spa', 'Shopping',
  'Architecture', 'Local Markets', 'Beach & Ocean', 'Mountains & Trekking',
  'Spiritual & Temples', 'Street Food Tours',
];

const MOODS = [
  { id: 'excited', label: 'Excited & Energetic', emoji: '⚡' },
  { id: 'relaxed', label: 'Chill & Relaxed', emoji: '🌊' },
  { id: 'romantic', label: 'Romantic Vibes', emoji: '💫' },
  { id: 'curious', label: 'Curious Explorer', emoji: '🔍' },
  { id: 'adventurous', label: 'Thrill Seeker', emoji: '🏄' },
  { id: 'cultural', label: 'Culture Seeker', emoji: '🎭' },
];

const CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AUD', 'CAD', 'SGD'];

export default function PlannerPage() {
  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [itinerary, setItinerary] = useState<any>(null);
  const [form, setForm] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    budget: 2000,
    currency: 'USD',
    travelType: 'adventure',
    interests: [] as string[],
    groupType: 'couple',
    mood: 'excited',
    climatePreference: 'any',
  });
  const [selectedHotel, setSelectedHotel] = useState<any>(null);
  const [selectedTransport, setSelectedTransport] = useState<any>(null);

  const calculateDuration = () => {
    if (!form.startDate || !form.endDate) return 7;
    const start = new Date(form.startDate);
    const end = new Date(form.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
  };

  const updateForm = (key: string, value: any) => setForm(f => ({ ...f, [key]: value }));

  const toggleInterest = (interest: string) => {
    setForm(f => ({
      ...f,
      interests: f.interests.includes(interest)
        ? f.interests.filter(i => i !== interest)
        : [...f.interests, interest],
    }));
  };

  const handleGenerate = async () => {
    if (!form.destination) return toast.error('Please enter a destination!');
    if (form.interests.length === 0) return toast.error('Select at least one interest!');

    setIsGenerating(true);
    try {
      const duration = calculateDuration();
      const result = await generateItinerary({
        destination: form.destination,
        duration,
        budget: form.budget,
        currency: form.currency,
        travelType: form.travelType,
        interests: form.interests,
        groupType: form.groupType,
        mood: form.mood,
      });
      setItinerary(result);
      setStep(4);
      toast.success('🎉 AI itinerary generated!');
    } catch (err) {
      toast.error('AI generation failed. Please check your Gemini API key.');
    } finally {
      setIsGenerating(false);
    }
  };

  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const handleSaveTrip = async () => {
    setIsSaving(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        toast.error('You must be logged in to save a trip.');
        setIsSaving(false);
        return;
      }
      const payload = {
        title: itinerary?.tripSummary?.title || `${form.destination} Trip`,
        destination: form.destination,
        start_date: form.startDate,
        end_date: form.endDate,
        budget: form.budget,
        currency: form.currency,
        travel_type: form.travelType,
        cover_image: selectedHotel?.image || null,
        ai_generated: true,
        itinerary: itinerary,
        hotel: selectedHotel,
        transport: selectedTransport,
        payment_status: 'paid',
        booking_status: 'planned',
      };
      const res = await tripsAPI.createTrip(session.user.id, payload);
      if (res.success) {
        toast.success('Trip saved and booked successfully!');
        router.push('/dashboard');
      } else {
        toast.error(res.error || 'Failed to save trip');
      }
    } catch (err) {
      toast.error('An error occurred while saving the trip.');
    } finally {
      setIsSaving(false);
    }
  };

  const STEPS = [
    { num: 1, label: 'Destination & Dates' },
    { num: 2, label: 'Preferences' },
    { num: 3, label: 'Personalize' },
    { num: 4, label: 'Itinerary' },
    { num: 5, label: 'Hotels & Transport' },
    { num: 6, label: 'Review & Pay' },
  ];

  return (
    <div className="min-h-screen bg-[#020609]">
      <Navbar />
      <ParticleField />

      <div className="pt-24 pb-16 px-6 max-w-5xl mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 glass border border-cyan-500/30 rounded-full px-4 py-2 mb-4">
            <Brain className="w-4 h-4 text-cyan-400" />
            <span className="text-cyan-400 text-sm display-font tracking-widest">NEURAL TRIP PLANNER</span>
          </div>
          <h1 className="section-title text-5xl text-white mb-3">
            Plan Your <span className="gradient-text">Perfect Trip</span>
          </h1>
          <p className="text-white/50 text-lg">AI generates a complete, personalized itinerary in seconds</p>
        </motion.div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {STEPS.map((s, i) => (
            <div key={s.num} className="flex items-center gap-2">
              <button
                onClick={() => itinerary ? setStep(s.num) : s.num < step + 1 && setStep(s.num)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 text-sm display-font ${step === s.num
                    ? 'bg-gradient-to-r from-cyan-400 to-violet-600 text-black font-bold'
                    : step > s.num
                      ? 'glass border border-cyan-400/30 text-cyan-400'
                      : 'glass border border-white/10 text-white/30'
                  }`}
              >
                <span className="w-5 h-5 rounded-full flex items-center justify-center bg-current/10 text-xs">
                  {s.num}
                </span>
                <span className="hidden sm:block">{s.label}</span>
              </button>
              {i < STEPS.length - 1 && (
                <div className={`w-8 h-px transition-all ${step > s.num ? 'bg-cyan-400' : 'bg-white/10'}`} />
              )}
            </div>
          ))}
        </div>

        {/* STEP 1: Destination */}
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="glass border border-white/10 rounded-3xl p-8"
            >
              <h2 className="display-font text-2xl text-white mb-6 flex items-center gap-3">
                <MapPin className="w-6 h-6 text-cyan-400" />
                Where do you want to go?
              </h2>

              <div className="space-y-6">
                <div>
                  <label className="text-white/60 text-sm mb-2 block">Destination *</label>
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
                    <input
                      value={form.destination}
                      onChange={e => updateForm('destination', e.target.value)}
                      placeholder="e.g. Tokyo, Japan or Southeast Asia"
                      className="w-full bg-white/5 border border-white/10 focus:border-cyan-400/50 rounded-xl py-4 pl-12 pr-4 text-white placeholder-white/30 focus:outline-none transition-all text-lg"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {['🇯🇵 Tokyo', '🇬🇷 Santorini', '🇮🇩 Bali', '🇮🇸 Iceland', '🇲🇻 Maldives', '🇵🇪 Machu Picchu'].map(d => (
                      <button
                        key={d}
                        onClick={() => updateForm('destination', d.split(' ').slice(1).join(' '))}
                        className="px-3 py-1.5 glass border border-white/10 hover:border-cyan-400/30 rounded-full text-sm text-white/60 hover:text-white transition-all"
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="text-white/60 text-sm mb-2 block flex items-center gap-2">
                      <Calendar className="w-4 h-4" /> Travel Dates
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="date"
                        value={form.startDate}
                        onChange={e => updateForm('startDate', e.target.value)}
                        className="w-1/2 bg-white/5 border border-white/10 focus:border-cyan-400/50 rounded-xl py-3 px-3 text-white focus:outline-none transition-all text-sm [color-scheme:dark]"
                      />
                      <span className="text-white/40">→</span>
                      <input
                        type="date"
                        value={form.endDate}
                        min={form.startDate}
                        onChange={e => updateForm('endDate', e.target.value)}
                        className="w-1/2 bg-white/5 border border-white/10 focus:border-cyan-400/50 rounded-xl py-3 px-3 text-white focus:outline-none transition-all text-sm [color-scheme:dark]"
                      />
                    </div>
                    {form.startDate && form.endDate && (
                      <div className="text-cyan-400 text-xs mt-2 text-center display-font">{calculateDuration()} Days</div>
                    )}
                  </div>

                  <div>
                    <label className="text-white/60 text-sm mb-2 block flex items-center gap-2">
                      <DollarSign className="w-4 h-4" /> Budget
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={form.currency}
                        onChange={e => updateForm('currency', e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400/50 text-sm"
                      >
                        {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <input
                        type="number"
                        value={form.budget}
                        onChange={e => updateForm('budget', parseInt(e.target.value) || 0)}
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-cyan-400/50"
                      />
                    </div>
                    <div className="flex gap-2 mt-2">
                      {[500, 1500, 3000, 7000, 15000].map(b => (
                        <button key={b} onClick={() => updateForm('budget', b)}
                          className={`flex-1 py-1 rounded-lg text-xs transition-all ${form.budget === b ? 'bg-cyan-400/20 border border-cyan-400/50 text-cyan-400' : 'glass border border-white/10 text-white/40 hover:text-white'}`}>
                          {b >= 1000 ? `${b / 1000}K` : b}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => form.destination && setStep(2)}
                  disabled={!form.destination}
                  className="w-full btn-primary py-4 text-base flex items-center justify-center gap-3 disabled:opacity-30"
                >
                  Continue <ChevronRight className="w-5 h-5" />
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Travel Type */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="space-y-6"
            >
              <div className="glass border border-white/10 rounded-3xl p-8">
                <h2 className="display-font text-2xl text-white mb-6 flex items-center gap-3">
                  <Users className="w-6 h-6 text-violet-400" />
                  Travel Style & Interests
                </h2>

                <div className="mb-6">
                  <label className="text-white/60 text-sm mb-3 block">Travel Style</label>
                  <div className="grid grid-cols-4 gap-3">
                    {TRAVEL_TYPES.map(t => (
                      <button
                        key={t.id}
                        onClick={() => updateForm('travelType', t.id)}
                        className={`p-3 rounded-xl border transition-all duration-200 text-center ${form.travelType === t.id
                            ? 'border-cyan-400 bg-cyan-400/10 text-cyan-400'
                            : 'border-white/10 glass text-white/60 hover:border-white/30'
                          }`}
                      >
                        <div className="text-2xl mb-1">{t.icon}</div>
                        <div className="text-xs display-font">{t.label}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-white/60 text-sm mb-3 block">
                    Interests <span className="text-cyan-400">({form.interests.length} selected)</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {INTERESTS.map(interest => (
                      <button
                        key={interest}
                        onClick={() => toggleInterest(interest)}
                        className={`px-4 py-2 rounded-full border text-sm transition-all duration-200 ${form.interests.includes(interest)
                            ? 'border-violet-400 bg-violet-400/10 text-violet-400'
                            : 'border-white/10 glass text-white/60 hover:border-white/30'
                          }`}
                      >
                        {interest}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button onClick={() => setStep(1)} className="btn-glass flex-1 py-3">← Back</button>
                  <button onClick={() => setStep(3)} className="btn-primary flex-1 py-3 flex items-center justify-center gap-2">
                    Continue <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3: Mood & Personalize */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="glass border border-white/10 rounded-3xl p-8"
            >
              <h2 className="display-font text-2xl text-white mb-6 flex items-center gap-3">
                <Heart className="w-6 h-6 text-pink-400" />
                Personalize Your Experience
              </h2>

              <div className="mb-6">
                <label className="text-white/60 text-sm mb-3 block">Travel Mood</label>
                <div className="grid grid-cols-3 gap-3">
                  {MOODS.map(m => (
                    <button
                      key={m.id}
                      onClick={() => updateForm('mood', m.id)}
                      className={`p-4 rounded-xl border transition-all ${form.mood === m.id
                          ? 'border-pink-400 bg-pink-400/10 text-pink-400'
                          : 'border-white/10 glass text-white/60 hover:border-white/30'
                        }`}
                    >
                      <div className="text-3xl mb-2">{m.emoji}</div>
                      <div className="text-xs display-font">{m.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <label className="text-white/60 text-sm mb-3 block">Group Type</label>
                <div className="flex gap-3">
                  {['solo', 'couple', 'friends', 'family', 'business'].map(g => (
                    <button
                      key={g}
                      onClick={() => updateForm('groupType', g)}
                      className={`flex-1 py-2 rounded-xl border text-sm display-font capitalize transition-all ${form.groupType === g
                          ? 'border-yellow-400 bg-yellow-400/10 text-yellow-400'
                          : 'border-white/10 glass text-white/50 hover:border-white/30'
                        }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Trip Summary */}
              <div className="glass border border-cyan-500/20 rounded-2xl p-4 mb-6">
                <div className="text-cyan-400 text-sm display-font mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" /> TRIP SUMMARY
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-white/40">Destination:</span> <span className="text-white">{form.destination}</span></div>
                  <div><span className="text-white/40">Duration:</span> <span className="text-white">{calculateDuration()} days</span></div>
                  <div><span className="text-white/40">Budget:</span> <span className="text-white">{form.currency} {form.budget.toLocaleString()}</span></div>
                  <div><span className="text-white/40">Style:</span> <span className="text-white capitalize">{form.travelType}</span></div>
                  <div><span className="text-white/40">Group:</span> <span className="text-white capitalize">{form.groupType}</span></div>
                  <div><span className="text-white/40">Interests:</span> <span className="text-white">{form.interests.length} selected</span></div>
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="btn-glass flex-1 py-3">← Back</button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="btn-primary flex-1 py-4 flex items-center justify-center gap-3"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Generating with AI...
                    </>
                  ) : (
                    <>
                      <Brain className="w-5 h-5" />
                      Generate AI Itinerary
                      <Sparkles className="w-4 h-4" />
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* STEP 4: Results */}
          {step === 4 && itinerary && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <ItineraryDisplay
                itinerary={itinerary}
                formData={form}
                onRegenerate={() => { setItinerary(null); setStep(1); }}
                onContinue={() => setStep(5)}
              />
            </motion.div>
          )}

          {/* STEP 5: Hotels & Transport */}
          {step === 5 && (
            <motion.div key="step5" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <div className="glass border border-white/10 rounded-3xl p-8">
                <h2 className="display-font text-2xl text-white mb-6">Select Accommodation</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                  {[
                    { type: 'Budget', name: 'City Center Hostel', price: 40, rating: 4.2, image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&q=80&w=400' },
                    { type: 'Mid-Range', name: 'Boutique Hotel 42', price: 120, rating: 4.6, image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=400' },
                    { type: 'Luxury', name: 'Grand Resort & Spa', price: 350, rating: 4.9, image: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&q=80&w=400' }
                  ].map(h => (
                    <div key={h.name} onClick={() => setSelectedHotel(h)} className={`cursor-pointer rounded-2xl overflow-hidden border-2 transition-all ${selectedHotel?.name === h.name ? 'border-cyan-400 scale-105' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                      <img src={h.image} className="w-full h-32 object-cover" alt={h.name} />
                      <div className="p-4 glass bg-black/50">
                        <div className="text-xs text-cyan-400 font-bold mb-1">{h.type}</div>
                        <div className="text-white font-bold">{h.name}</div>
                        <div className="flex justify-between mt-2 text-sm">
                          <span className="text-yellow-400">★ {h.rating}</span>
                          <span className="text-white">${h.price}/night</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <h2 className="display-font text-2xl text-white mb-6">Select Transport</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                  {[
                    { type: 'Flight', name: 'Airways Direct', price: 450, detail: 'Direct • 4h 20m' },
                    { type: 'Local + Train', name: 'Scenic Rail Pass', price: 120, detail: 'Flexible 7-day pass' }
                  ].map(t => (
                    <div key={t.name} onClick={() => setSelectedTransport(t)} className={`cursor-pointer p-5 rounded-2xl glass border-2 transition-all ${selectedTransport?.name === t.name ? 'border-violet-400' : 'border-white/10 opacity-70 hover:opacity-100'}`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-xs text-violet-400 font-bold mb-1">{t.type}</div>
                          <div className="text-white font-bold text-lg">{t.name}</div>
                          <div className="text-white/50 text-sm mt-1">{t.detail}</div>
                        </div>
                        <div className="text-xl text-white font-bold">${t.price}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep(4)} className="btn-glass flex-1 py-3">← Back</button>
                  <button
                    onClick={() => setStep(6)}
                    disabled={!selectedHotel || !selectedTransport}
                    className="btn-primary flex-1 py-3 disabled:opacity-30">
                    Continue to Review
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 6: Review & Pay */}
          {step === 6 && (
            <motion.div key="step6" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} className="glass border border-white/10 rounded-3xl p-8 max-w-2xl mx-auto">
              <h2 className="display-font text-2xl text-white mb-6 text-center">Review & Book Trip</h2>
              <div className="bg-white/5 rounded-2xl p-6 mb-6">
                <h3 className="text-lg text-white font-bold mb-4 border-b border-white/10 pb-2">Trip Summary</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between"><span className="text-white/60">Destination</span> <span className="text-white font-semibold">{form.destination}</span></div>
                  <div className="flex justify-between"><span className="text-white/60">Dates</span> <span className="text-white font-semibold">{form.startDate} to {form.endDate}</span></div>
                  <div className="flex justify-between"><span className="text-white/60">Hotel ({selectedHotel?.type})</span> <span className="text-white font-semibold">${selectedHotel?.price} / night</span></div>
                  <div className="flex justify-between"><span className="text-white/60">Transport</span> <span className="text-white font-semibold">${selectedTransport?.price}</span></div>
                  <div className="flex justify-between mt-4 pt-4 border-t border-white/10 text-lg">
                    <span className="text-white font-bold">Total Estimated Cost</span>
                    <span className="text-cyan-400 font-bold">${(selectedHotel?.price * calculateDuration()) + selectedTransport?.price}</span>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-white font-bold mb-4">Payment Method (Demo)</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button className="p-3 rounded-xl border border-white/20 glass text-white text-sm hover:border-cyan-400">Credit Card</button>
                  <button className="p-3 rounded-xl border border-white/20 glass text-white text-sm hover:border-cyan-400">UPI / NetBanking</button>
                </div>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setStep(5)} className="btn-glass flex-1 py-4">← Back</button>
                <button
                  onClick={handleSaveTrip}
                  disabled={isSaving}
                  className="btn-primary flex-1 py-4 bg-gradient-to-r from-emerald-400 to-cyan-500 text-black font-bold">
                  {isSaving ? 'Processing...' : 'Confirm & Pay'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading overlay */}
        <AnimatePresence>
          {isGenerating && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                className="glass border border-cyan-500/30 rounded-3xl p-12 text-center max-w-sm"
              >
                <div className="relative mb-6">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    className="w-20 h-20 mx-auto rounded-full border-2 border-transparent border-t-cyan-400 border-r-violet-500"
                  />
                  <Brain className="w-8 h-8 text-cyan-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
                <h3 className="display-font text-xl text-white mb-2">AI is Crafting Your Trip</h3>
                <p className="text-white/50 text-sm mb-4">Analyzing {form.destination}, optimizing routes, discovering hidden gems...</p>
                <div className="space-y-2">
                  {['🔍 Researching destination...', '🗺️ Building daily routes...', '💰 Optimizing budget...', '💎 Finding hidden gems...'].map((t, i) => (
                    <motion.div
                      key={t}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.5 }}
                      className="text-xs text-white/40 text-left"
                    >
                      {t}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AIChatWidget />
    </div>
  );
}
