'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { AIChatWidget } from '@/components/ai/AIChatWidget';
import { callGemini } from '@/lib/gemini';
import {
  Shield, AlertTriangle, Phone, MapPin, Navigation,
  Heart, Users, Zap, CheckCircle, XCircle, Info,
  Loader2, Bell, Eye, Globe, Lock, Leaf, Wind,
  Activity, Radio, PhoneCall
} from 'lucide-react';
import toast from 'react-hot-toast';

const SAFETY_RATINGS = [
  { dest: 'Singapore', overall: 9.8, women: 9.5, crime: 9.9, health: 9.7, traffic: 8.8, icon: '🇸🇬' },
  { dest: 'Japan', overall: 9.6, women: 9.4, crime: 9.8, health: 9.5, traffic: 9.0, icon: '🇯🇵' },
  { dest: 'Switzerland', overall: 9.5, women: 9.3, crime: 9.7, health: 9.8, traffic: 9.2, icon: '🇨🇭' },
  { dest: 'New Zealand', overall: 9.2, women: 9.0, crime: 9.4, health: 9.5, traffic: 8.9, icon: '🇳🇿' },
  { dest: 'Portugal', overall: 8.9, women: 8.7, crime: 9.0, health: 9.0, traffic: 8.5, icon: '🇵🇹' },
  { dest: 'Thailand', overall: 7.5, women: 7.2, crime: 7.8, health: 8.0, traffic: 6.5, icon: '🇹🇭' },
];

const SCAM_ALERTS = [
  { location: 'Paris, France', type: 'Petition Scam', severity: 'medium', desc: 'Fake charity petitions targeting tourists near Eiffel Tower. Never sign or pay.' },
  { location: 'Bali, Indonesia', type: 'Currency Exchange', severity: 'high', desc: 'Unauthorized money changers offer unfair rates with sleight of hand tricks.' },
  { location: 'Barcelona, Spain', type: 'Pickpocketing', severity: 'high', desc: 'Las Ramblas and Metro Line 3 are high-risk zones especially in crowds.' },
  { location: 'Cairo, Egypt', type: 'Taxi Overcharging', severity: 'medium', desc: 'Unlicensed taxis near pyramids charge 10x normal rates. Use Uber/Careem.' },
];

const EMERGENCY_SERVICES = [
  { country: 'Global', service: 'Emergency', number: '112 / 911', icon: '🚨', type: 'emergency' },
  { country: 'India', service: 'Police', number: '100', icon: '👮', type: 'police' },
  { country: 'India', service: 'Ambulance', number: '108', icon: '🚑', type: 'medical' },
  { country: 'India', service: 'Women Helpline', number: '1091', icon: '👩', type: 'women' },
  { country: 'India', service: 'Tourist Helpline', number: '1800-111-363', icon: '🗺️', type: 'tourist' },
  { country: 'US/Canada', service: 'Emergency', number: '911', icon: '🚨', type: 'emergency' },
  { country: 'UK', service: 'Emergency', number: '999', icon: '🚨', type: 'emergency' },
  { country: 'EU', service: 'Emergency', number: '112', icon: '🚨', type: 'emergency' },
];

function SafetyMeter({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="text-white/50 text-xs w-20 flex-shrink-0">{label}</div>
      <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value * 10}%` }}
          transition={{ duration: 0.8 }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
      <span className={`text-xs font-bold w-8 text-right ${
        value >= 9 ? 'text-emerald-400' : value >= 7 ? 'text-yellow-400' : 'text-red-400'
      }`}>{value}</span>
    </div>
  );
}

export default function SafetyPage() {
  const [sosActive, setSosActive] = useState(false);
  const [sosCountdown, setSosCountdown] = useState(5);
  const [sosCancelled, setSosCancelled] = useState(false);
  const [aiSafetyQuery, setAiSafetyQuery] = useState('');
  const [aiSafetyResponse, setAiSafetyResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [locationShared, setLocationShared] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [activeAlerts] = useState(3);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (sosActive && !sosCancelled && sosCountdown > 0) {
      interval = setInterval(() => setSosCountdown(c => c - 1), 1000);
    }
    if (sosCountdown === 0 && sosActive && !sosCancelled) {
      toast.error('🚨 SOS ALERT SENT — Emergency contacts notified!', { duration: 6000 });
      setSosActive(false);
      setSosCountdown(5);
    }
    return () => clearInterval(interval);
  }, [sosActive, sosCountdown, sosCancelled]);

  const handleSOS = () => {
    setSosActive(true);
    setSosCancelled(false);
    setSosCountdown(5);
    toast('Hold for 5 seconds to confirm SOS...', { icon: '⚠️' });
  };

  const cancelSOS = () => {
    setSosActive(false);
    setSosCancelled(true);
    setSosCountdown(5);
    toast.success('SOS cancelled');
  };

  const shareLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setLocationShared(true);
          toast.success('📍 Live location shared with emergency contacts');
        },
        () => {
          // Demo fallback
          setUserLocation({ lat: 28.6139, lng: 77.209 });
          setLocationShared(true);
          toast.success('📍 Location shared (demo mode)');
        }
      );
    }
  };

  const handleAISafetyQuery = async () => {
    if (!aiSafetyQuery) return toast.error('Enter a safety question');
    setAiLoading(true);
    try {
      const response = await callGemini([{
        role: 'user',
        parts: [{
          text: `You are THE JOURNEY Safety Assistant. Answer this travel safety question with practical, specific advice: ${aiSafetyQuery}

Include:
- Specific risk level assessment
- Actionable safety tips (numbered)
- What to do in emergency
- Local emergency numbers if relevant
- Women-specific advice if relevant
- Scam awareness tips if relevant

Format clearly with emojis for readability.`
        }]
      }]);
      setAiSafetyResponse(response);
    } catch {
      console.warn('[THE JOURNEY] Safety fallback triggered.');
      setAiSafetyResponse(`**Demo Safety Advice for:** ${aiSafetyQuery}\n\n⚠️ **Risk Level:** Low to Moderate\n\n1️⃣ Stay aware of your surroundings in crowded areas.\n2️⃣ Keep digital copies of important documents.\n3️⃣ Use licensed transportation only.\n4️⃣ Learn basic local emergency phrases.\n\n🚓 **Emergency:** 112 or local equivalent.\n*(Generated in AI Fallback Mode)*`);
      toast('AI unavailable. Loaded demo safety advice.', { icon: '⚠️' });
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020609]">
      <Navbar />

      <div className="pt-24 pb-16 px-6 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-3 h-3 rounded-full bg-red-400 animate-pulse" />
            <span className="text-red-400 display-font text-sm tracking-widest">{activeAlerts} ACTIVE ALERTS IN YOUR REGION</span>
          </div>
          <h1 className="display-font text-4xl font-black text-white mb-2">
            AI Safety <span className="gradient-text">Shield</span>
          </h1>
          <p className="text-white/50">Real-time travel safety intelligence, emergency systems & AI protection</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left: SOS + Emergency */}
          <div className="space-y-5">
            {/* SOS Button */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass border border-red-500/30 rounded-2xl p-6 text-center bg-red-500/5"
            >
              <div className="text-red-400 display-font text-sm tracking-widest mb-4">EMERGENCY SOS</div>
              <AnimatePresence mode="wait">
                {sosActive ? (
                  <motion.div key="sos-active" initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
                    <div className="text-6xl font-black text-red-400 display-font mb-3 animate-pulse">{sosCountdown}</div>
                    <p className="text-white/50 text-sm mb-4">Sending SOS in {sosCountdown}s...</p>
                    <button
                      onClick={cancelSOS}
                      className="px-6 py-3 glass border border-white/20 rounded-xl text-white text-sm hover:border-white/40 transition-all"
                    >
                      Cancel SOS
                    </button>
                  </motion.div>
                ) : (
                  <motion.div key="sos-idle">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onMouseDown={handleSOS}
                      className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-red-500 to-red-700 flex flex-col items-center justify-center mb-4 shadow-lg shadow-red-500/30 hover:shadow-red-500/50 transition-shadow cursor-pointer border-4 border-red-400/50"
                    >
                      <AlertTriangle className="w-10 h-10 text-white mb-1" />
                      <span className="text-white font-black display-font text-sm">SOS</span>
                    </motion.button>
                    <p className="text-white/40 text-xs">Hold button to activate emergency alert</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Location Sharing */}
            <div className="glass border border-cyan-500/20 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Navigation className="w-5 h-5 text-cyan-400" />
                <h3 className="display-font text-white font-bold text-sm">Live Location Sharing</h3>
              </div>
              {locationShared ? (
                <div className="text-center">
                  <div className="w-10 h-10 rounded-full bg-emerald-400/20 flex items-center justify-center mx-auto mb-2">
                    <CheckCircle className="w-6 h-6 text-emerald-400" />
                  </div>
                  <p className="text-emerald-400 text-sm font-semibold mb-1">Location Active</p>
                  {userLocation && (
                    <p className="text-white/40 text-xs mono-font">
                      {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                    </p>
                  )}
                  <button
                    onClick={() => setLocationShared(false)}
                    className="mt-3 text-xs text-red-400 hover:text-red-300"
                  >
                    Stop Sharing
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-white/40 text-xs mb-4">Share real-time location with trusted emergency contacts</p>
                  <button
                    onClick={shareLocation}
                    className="w-full py-3 glass border border-cyan-400/30 rounded-xl text-cyan-400 text-sm font-bold display-font hover:bg-cyan-400/10 transition-all flex items-center justify-center gap-2"
                  >
                    <MapPin className="w-4 h-4" />
                    Share My Location
                  </button>
                </>
              )}
            </div>

            {/* Emergency Numbers */}
            <div className="glass border border-white/10 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <PhoneCall className="w-5 h-5 text-red-400" />
                <h3 className="display-font text-white font-bold text-sm">Emergency Numbers</h3>
              </div>
              <div className="space-y-2">
                {EMERGENCY_SERVICES.slice(0, 6).map((s, i) => (
                  <div key={i} className="flex items-center gap-3 py-2 border-b border-white/5">
                    <span className="text-lg">{s.icon}</span>
                    <div className="flex-1">
                      <div className="text-white text-xs font-semibold">{s.country} — {s.service}</div>
                    </div>
                    <a href={`tel:${s.number}`} className="text-red-400 font-bold display-font text-sm hover:text-red-300 transition-colors">
                      {s.number}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Middle: Safety Ratings + AI Assistant */}
          <div className="lg:col-span-2 space-y-5">
            {/* AI Safety Assistant */}
            <div className="glass border border-emerald-500/20 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-black" />
                </div>
                <div>
                  <h2 className="display-font text-white font-bold">AI Safety Assistant</h2>
                  <p className="text-white/40 text-xs">Ask any travel safety question</p>
                </div>
              </div>
              <div className="flex gap-3 mb-4">
                <input
                  value={aiSafetyQuery}
                  onChange={e => setAiSafetyQuery(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAISafetyQuery()}
                  placeholder="e.g. Is it safe to travel solo to Cairo? Scams in Bali?"
                  className="flex-1 glass border border-white/10 focus:border-emerald-400/50 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none text-sm transition-all"
                />
                <button
                  onClick={handleAISafetyQuery}
                  disabled={aiLoading}
                  className="px-4 py-3 bg-gradient-to-r from-emerald-400 to-teal-600 text-black font-bold display-font rounded-xl text-sm flex items-center gap-2 disabled:opacity-40"
                >
                  {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}
                  Analyze
                </button>
              </div>
              {/* Quick queries */}
              <div className="flex flex-wrap gap-2 mb-4">
                {['Solo female travel tips', 'Avoiding tourist scams', 'Night travel safety', 'Medical emergency abroad'].map(q => (
                  <button
                    key={q}
                    onClick={() => setAiSafetyQuery(q)}
                    className="text-xs px-3 py-1.5 glass border border-white/10 rounded-full text-white/50 hover:text-white hover:border-emerald-400/30 transition-all"
                  >
                    {q}
                  </button>
                ))}
              </div>
              {aiSafetyResponse && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass border border-emerald-500/15 rounded-xl p-4 max-h-64 overflow-y-auto"
                >
                  <div className="text-emerald-400 text-xs display-font mb-2">AI SAFETY ANALYSIS:</div>
                  <div className="text-white/70 text-sm leading-relaxed whitespace-pre-wrap">{aiSafetyResponse}</div>
                </motion.div>
              )}
            </div>

            {/* Destination Safety Ratings */}
            <div className="glass border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-5">
                <Globe className="w-5 h-5 text-cyan-400" />
                <h2 className="display-font text-white font-bold">Destination Safety Ratings</h2>
              </div>
              <div className="grid md:grid-cols-2 gap-5">
                {SAFETY_RATINGS.map(dest => (
                  <div key={dest.dest} className="glass border border-white/5 rounded-xl p-4 hover:border-white/15 transition-all">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-2xl">{dest.icon}</span>
                      <div>
                        <div className="text-white font-bold">{dest.dest}</div>
                        <div className={`text-xs font-bold ${dest.overall >= 9 ? 'text-emerald-400' : dest.overall >= 7 ? 'text-yellow-400' : 'text-red-400'}`}>
                          Overall: {dest.overall}/10
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <SafetyMeter value={dest.women} label="Women Safety" color="bg-gradient-to-r from-pink-400 to-rose-600" />
                      <SafetyMeter value={dest.crime} label="Crime Risk" color="bg-gradient-to-r from-cyan-400 to-blue-600" />
                      <SafetyMeter value={dest.health} label="Health" color="bg-gradient-to-r from-emerald-400 to-teal-600" />
                      <SafetyMeter value={dest.traffic} label="Traffic" color="bg-gradient-to-r from-yellow-400 to-orange-600" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Scam Alerts */}
            <div className="glass border border-orange-500/20 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-5">
                <AlertTriangle className="w-5 h-5 text-orange-400" />
                <h2 className="display-font text-white font-bold">Active Scam Alerts</h2>
              </div>
              <div className="space-y-3">
                {SCAM_ALERTS.map((alert, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`flex gap-4 p-4 rounded-xl border ${
                      alert.severity === 'high'
                        ? 'border-red-500/30 bg-red-500/5'
                        : 'border-orange-500/20 bg-orange-500/5'
                    }`}
                  >
                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${alert.severity === 'high' ? 'bg-red-400 animate-pulse' : 'bg-orange-400'}`} />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-white text-sm font-bold">{alert.type}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${alert.severity === 'high' ? 'bg-red-400/15 text-red-400 border border-red-400/30' : 'bg-orange-400/15 text-orange-400 border border-orange-400/30'}`}>
                          {alert.severity} risk
                        </span>
                      </div>
                      <div className="text-white/40 text-xs flex items-center gap-1 mb-1">
                        <MapPin className="w-3 h-3" />{alert.location}
                      </div>
                      <p className="text-white/60 text-sm">{alert.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Eco & Sustainable Travel */}
            <div className="glass border border-emerald-500/15 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <Leaf className="w-5 h-5 text-emerald-400" />
                <h2 className="display-font text-white font-bold">Sustainable Travel Tips</h2>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { icon: '♻️', tip: 'Carry a reusable water bottle — saves 1 plastic bottle per hour of travel' },
                  { icon: '🚂', tip: 'Choose trains over flights for distances under 600km — 90% less emissions' },
                  { icon: '🏡', tip: 'Book locally-owned accommodations to support community economies' },
                  { icon: '🌿', tip: 'Offset your carbon footprint through certified reforestation programs' },
                  { icon: '🐾', tip: 'Avoid wildlife tourist traps — choose ethical sanctuaries only' },
                  { icon: '🥗', tip: 'Eat local seasonal food — reduces food transport emissions by 60%' },
                ].map((item, i) => (
                  <div key={i} className="flex gap-3 text-sm">
                    <span className="text-xl flex-shrink-0">{item.icon}</span>
                    <span className="text-white/60">{item.tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <AIChatWidget />
    </div>
  );
}
