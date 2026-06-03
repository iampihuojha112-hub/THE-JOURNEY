'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin, Clock, DollarSign, Star, ChevronDown, ChevronUp,
  Download, Share2, RefreshCw, Sparkles, Package, Shield,
  Leaf, Camera, Utensils, Hotel, Plane, TrendingUp
} from 'lucide-react';
import toast from 'react-hot-toast';

interface ItineraryDisplayProps {
  itinerary: any;
  formData: any;
  onRegenerate: () => void;
  onContinue?: () => void;
}

export function ItineraryDisplay({ itinerary, formData, onRegenerate, onContinue }: ItineraryDisplayProps) {
  const [activeDay, setActiveDay] = useState(0);
  const [activeTab, setActiveTab] = useState<'itinerary' | 'budget' | 'hotels' | 'food' | 'packing' | 'safety'>('itinerary');

  if (itinerary?.error) {
    return (
      <div className="glass border border-red-500/30 rounded-3xl p-8 text-center">
        <div className="text-red-400 text-4xl mb-4">⚠️</div>
        <h3 className="text-white font-bold mb-2">AI Generation Error</h3>
        <p className="text-white/50 mb-4">{itinerary.error}</p>
        <button onClick={onRegenerate} className="btn-primary">Try Again</button>
      </div>
    );
  }

  const { tripSummary, budget, days = [], accommodation = [], localFood = [], packingList, safetyTips = [], aiInsights } = itinerary;

  const TABS = [
    { id: 'itinerary', label: 'Itinerary', icon: MapPin },
    { id: 'budget', label: 'Budget', icon: DollarSign },
    { id: 'hotels', label: 'Hotels', icon: Hotel },
    { id: 'food', label: 'Food', icon: Utensils },
    { id: 'packing', label: 'Packing', icon: Package },
    { id: 'safety', label: 'Safety', icon: Shield },
  ];

  const getCategoryColor = (cat: string) => {
    const map: Record<string, string> = {
      sightseeing: 'text-cyan-400 bg-cyan-400/10',
      food: 'text-yellow-400 bg-yellow-400/10',
      adventure: 'text-orange-400 bg-orange-400/10',
      culture: 'text-violet-400 bg-violet-400/10',
      transport: 'text-blue-400 bg-blue-400/10',
    };
    return map[cat?.toLowerCase()] || 'text-white/60 bg-white/5';
  };

  return (
    <div className="space-y-6">
      {/* Trip Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass border border-cyan-500/20 rounded-3xl p-8 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-violet-500/5" />
        <div className="relative">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                <span className="text-cyan-400 text-sm display-font tracking-widest">AI GENERATED ITINERARY</span>
              </div>
              <h2 className="display-font text-3xl font-black text-white mb-1">
                {tripSummary?.title || `${formData.destination} Adventure`}
              </h2>
              <p className="text-white/50 italic">"{tripSummary?.tagline || 'A journey beyond imagination'}"</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => toast.success('Downloading itinerary...')} className="p-2 glass border border-white/10 rounded-xl hover:border-cyan-400/30 transition-all">
                <Download className="w-4 h-4 text-white/60" />
              </button>
              <button onClick={() => toast.success('Trip link copied!')} className="p-2 glass border border-white/10 rounded-xl hover:border-cyan-400/30 transition-all">
                <Share2 className="w-4 h-4 text-white/60" />
              </button>
              <button onClick={onRegenerate} className="p-2 glass border border-white/10 rounded-xl hover:border-cyan-400/30 transition-all">
                <RefreshCw className="w-4 h-4 text-white/60" />
              </button>
            </div>
          </div>

          <p className="text-white/60 mb-6">{tripSummary?.overview}</p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: MapPin, label: 'Destination', value: formData.destination },
              { icon: Clock, label: 'Duration', value: `${formData.duration} days` },
              { icon: DollarSign, label: 'Total Budget', value: `${formData.currency} ${formData.budget.toLocaleString()}` },
              { icon: TrendingUp, label: 'Difficulty', value: tripSummary?.difficultyLevel || 'Moderate' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="glass rounded-xl p-3 border border-white/5">
                <div className="flex items-center gap-2 text-white/40 text-xs mb-1">
                  <Icon className="w-3 h-3" />
                  {label}
                </div>
                <div className="text-white font-semibold">{value}</div>
              </div>
            ))}
          </div>

          {tripSummary?.highlights && (
            <div className="mt-4 flex flex-wrap gap-2">
              {tripSummary.highlights.map((h: string) => (
                <span key={h} className="px-3 py-1 glass border border-white/10 rounded-full text-xs text-white/60">
                  ✨ {h}
                </span>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* AI Insights Banner */}
      {aiInsights && (
        <div className="glass border border-violet-500/20 rounded-2xl p-5 flex gap-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-400 to-pink-600 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="text-violet-400 text-xs display-font mb-1">ARIA AI INSIGHT</div>
            <p className="text-white/70 text-sm">{aiInsights}</p>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex gap-2 overflow-x-auto scrollbar-none">
        {TABS.map(({ id, label, icon: Icon }) => (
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

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {/* ITINERARY TAB */}
        {activeTab === 'itinerary' && (
          <motion.div key="itinerary" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
            {/* Day selector */}
            <div className="flex gap-2 overflow-x-auto scrollbar-none pb-2">
              {days.map((day: any, i: number) => (
                <button
                  key={i}
                  onClick={() => setActiveDay(i)}
                  className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm display-font transition-all ${
                    activeDay === i
                      ? 'bg-cyan-400/20 border border-cyan-400/50 text-cyan-400'
                      : 'glass border border-white/10 text-white/50 hover:text-white'
                  }`}
                >
                  Day {day.day}
                </button>
              ))}
            </div>

            {days[activeDay] && (
              <motion.div
                key={activeDay}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass border border-white/10 rounded-2xl overflow-hidden"
              >
                {/* Day header */}
                <div className="p-5 bg-gradient-to-r from-cyan-500/10 to-violet-500/10 border-b border-white/5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="display-font text-xl text-white">Day {days[activeDay].day}: {days[activeDay].title}</h3>
                      <p className="text-white/50 text-sm">{days[activeDay].theme}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-cyan-400 font-bold">{formData.currency} {days[activeDay].dailyCost?.toLocaleString()}</div>
                      <div className="text-white/40 text-xs">estimated</div>
                    </div>
                  </div>
                  {days[activeDay].weather && (
                    <div className="mt-2 text-xs text-white/40">☁️ {days[activeDay].weather}</div>
                  )}
                </div>

                {/* Activities */}
                <div className="p-5 space-y-4">
                  {days[activeDay].activities?.map((activity: any, j: number) => (
                    <div key={j} className="flex gap-4 group">
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 rounded-lg bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center text-cyan-400 text-xs display-font flex-shrink-0">
                          {activity.time?.split(' ')[0]}
                        </div>
                        {j < days[activeDay].activities.length - 1 && <div className="w-px h-full bg-white/5 mt-2" />}
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="flex items-start justify-between mb-1">
                          <div>
                            <span className={`text-xs px-2 py-0.5 rounded-full mr-2 ${getCategoryColor(activity.category)}`}>
                              {activity.category}
                            </span>
                            <span className="text-white font-semibold">{activity.activity}</span>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            <span className="text-yellow-400 text-xs">{activity.rating}</span>
                            <span className="text-white/40 text-xs">· {formData.currency} {activity.cost}</span>
                          </div>
                        </div>
                        <p className="text-white/50 text-sm">{activity.description}</p>
                        {activity.tips && (
                          <div className="mt-2 flex items-start gap-2 text-xs text-yellow-400/70">
                            <span className="flex-shrink-0">💡</span>
                            <span>{activity.tips}</span>
                          </div>
                        )}
                        <div className="text-white/30 text-xs mt-1">⏱ {activity.duration}</div>
                      </div>
                    </div>
                  ))}

                  {/* Meals */}
                  {days[activeDay].meals && (
                    <div className="border-t border-white/5 pt-4">
                      <div className="text-white/40 text-xs display-font mb-3">MEALS</div>
                      <div className="grid grid-cols-3 gap-3">
                        {Object.entries(days[activeDay].meals).map(([meal, info]: [string, any]) => info && (
                          <div key={meal} className="glass rounded-xl p-3 border border-white/5">
                            <div className="text-white/40 text-xs capitalize mb-1">{meal}</div>
                            <div className="text-white text-sm font-semibold">{info.place}</div>
                            <div className="text-white/50 text-xs">{info.dish}</div>
                            <div className="text-cyan-400 text-xs mt-1">{formData.currency} {info.cost}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hidden Gems */}
                  {days[activeDay].hiddenGems?.length > 0 && (
                    <div className="border-t border-white/5 pt-4">
                      <div className="text-violet-400 text-xs display-font mb-2">💎 HIDDEN GEMS</div>
                      {days[activeDay].hiddenGems.map((gem: string, k: number) => (
                        <div key={k} className="text-white/50 text-sm">• {gem}</div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* BUDGET TAB */}
        {activeTab === 'budget' && budget && (
          <motion.div key="budget" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass border border-white/10 rounded-2xl p-6">
            <h3 className="display-font text-xl text-white mb-6">Budget Breakdown</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                {budget.breakdown && Object.entries(budget.breakdown).map(([key, val]: [string, any]) => {
                  const pct = ((val / budget.total) * 100).toFixed(0);
                  return (
                    <div key={key}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-white/60 capitalize">{key}</span>
                        <span className="text-white">{formData.currency} {val?.toLocaleString()} <span className="text-white/40">({pct}%)</span></span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.8, delay: 0.1 }}
                          className="h-full bg-gradient-to-r from-cyan-400 to-violet-600 rounded-full"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="space-y-4">
                <div className="glass border border-cyan-500/20 rounded-xl p-4 text-center">
                  <div className="text-4xl font-black gradient-text display-font mb-1">
                    {formData.currency} {budget.total?.toLocaleString()}
                  </div>
                  <div className="text-white/50 text-sm">Total Trip Budget</div>
                </div>
                <div className="glass border border-white/5 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-yellow-400 display-font">
                    {formData.currency} {budget.dailyAverage?.toLocaleString()}
                  </div>
                  <div className="text-white/50 text-sm">Per Day Average</div>
                </div>
                {budget.budgetTips?.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-white/40 text-xs display-font">MONEY SAVING TIPS</div>
                    {budget.budgetTips.map((tip: string, i: number) => (
                      <div key={i} className="flex gap-2 text-sm text-white/50">
                        <span className="text-emerald-400">💡</span>
                        {tip}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* HOTELS TAB */}
        {activeTab === 'hotels' && (
          <motion.div key="hotels" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            {accommodation.length > 0 ? accommodation.map((hotel: any, i: number) => (
              <div key={i} className="glass border border-white/10 rounded-2xl p-5 hover:border-cyan-400/20 transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="text-white font-bold text-lg">{hotel.name}</h4>
                    <div className="flex items-center gap-2 text-sm text-white/50 mt-1">
                      <MapPin className="w-3 h-3" />
                      {hotel.location}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      <span className="text-white font-bold">{hotel.rating}</span>
                    </div>
                    <div className="text-cyan-400 font-bold">{formData.currency} {hotel.pricePerNight}/night</div>
                  </div>
                </div>
                <div className="text-white/50 text-sm mb-3">{hotel.whyChoose}</div>
                <div className="flex flex-wrap gap-2">
                  {hotel.amenities?.map((a: string) => (
                    <span key={a} className="px-2 py-1 glass border border-white/5 rounded-full text-xs text-white/40">{a}</span>
                  ))}
                </div>
              </div>
            )) : (
              <div className="glass border border-white/10 rounded-2xl p-8 text-center text-white/40">
                No accommodation data available. Try regenerating.
              </div>
            )}
          </motion.div>
        )}

        {/* FOOD TAB */}
        {activeTab === 'food' && (
          <motion.div key="food" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid md:grid-cols-2 gap-4">
            {localFood.length > 0 ? localFood.map((food: any, i: number) => (
              <div key={i} className="glass border border-white/10 rounded-2xl p-5 hover:border-yellow-400/20 transition-all">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="text-white font-bold">{food.name}</h4>
                  <div className="flex items-center gap-2">
                    <span className="text-yellow-400 text-sm">{food.price}</span>
                    {food.mustTry && <span className="px-2 py-0.5 bg-yellow-400/10 border border-yellow-400/30 rounded-full text-xs text-yellow-400">Must Try!</span>}
                  </div>
                </div>
                <div className="text-white/50 text-sm mb-3">{food.description}</div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-white/40">📍 {food.wherToTry}</span>
                  {food.vegetarian && <span className="text-emerald-400">🌿 Veg</span>}
                  {food.spiceLevel && <span className="text-orange-400">🌶️ {food.spiceLevel}</span>}
                </div>
                {food.localTip && (
                  <div className="mt-2 text-xs text-yellow-400/70">💡 {food.localTip}</div>
                )}
              </div>
            )) : (
              <div className="col-span-2 glass border border-white/10 rounded-2xl p-8 text-center text-white/40">
                No food recommendations available.
              </div>
            )}
          </motion.div>
        )}

        {/* PACKING TAB */}
        {activeTab === 'packing' && packingList && (
          <motion.div key="packing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(packingList).map(([category, items]: [string, any]) => (
              <div key={category} className="glass border border-white/10 rounded-2xl p-5">
                <h4 className="display-font text-white mb-3 capitalize">{category}</h4>
                <div className="space-y-1.5">
                  {Array.isArray(items) && items.map((item: string, i: number) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-white/60">
                      <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 flex-shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        )}

        {/* SAFETY TAB */}
        {activeTab === 'safety' && (
          <motion.div key="safety" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="glass border border-emerald-500/20 rounded-2xl p-6">
              <h3 className="display-font text-white mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-emerald-400" /> Safety Tips
              </h3>
              <div className="space-y-3">
                {safetyTips.map((tip: string, i: number) => (
                  <div key={i} className="flex gap-3 text-sm">
                    <span className="text-emerald-400 flex-shrink-0">✓</span>
                    <span className="text-white/60">{tip}</span>
                  </div>
                ))}
              </div>
            </div>
            {itinerary.emergencyNumbers && (
              <div className="glass border border-red-500/20 rounded-2xl p-6">
                <h3 className="display-font text-white mb-4 text-red-400">🚨 Emergency Numbers</h3>
                {Object.entries(itinerary.emergencyNumbers).map(([k, v]: [string, any]) => (
                  <div key={k} className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-white/50 capitalize">{k}</span>
                    <span className="text-red-400 font-bold">{v}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {onContinue && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-8 flex justify-end">
          <button onClick={onContinue} className="btn-primary py-4 px-8 flex items-center gap-2">
            Continue to Hotels & Transport <ChevronDown className="w-5 h-5 -rotate-90" />
          </button>
        </motion.div>
      )}
    </div>
  );
}
