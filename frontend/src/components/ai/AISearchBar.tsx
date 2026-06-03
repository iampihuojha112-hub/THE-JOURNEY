'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Mic, MicOff, Sparkles, MapPin, TrendingUp, X } from 'lucide-react';
import { useRouter } from 'next/navigation';

const SUGGESTIONS = [
  { icon: '🌸', label: 'Cherry blossoms in Kyoto this spring', type: 'AI Suggest' },
  { icon: '🏔️', label: 'Adventure trip to Nepal under $2000', type: 'Budget Trip' },
  { icon: '🏝️', label: 'Luxury Maldives resort getaway', type: 'Luxury' },
  { icon: '🎌', label: 'Hidden gems in Tokyo', type: 'Hidden Gems' },
  { icon: '🌅', label: 'Santorini honeymoon package', type: 'Romantic' },
  { icon: '🦁', label: 'African safari adventure', type: 'Wildlife' },
];

const TRENDING_SEARCHES = ['Bali 2025', 'Budget Europe trip', 'Solo Japan', 'Maldives honeymoon', 'Himalaya trek'];

export function AISearchBar() {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const router = useRouter();

  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join('');
        setQuery(transcript);
      };

      recognitionRef.current.onend = () => setIsListening(false);
    }
  }, []);

  const toggleVoice = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setIsProcessing(true);
    await new Promise(r => setTimeout(r, 800));
    setIsProcessing(false);
    router.push(`/planner?q=${encodeURIComponent(searchQuery)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch(query);
  };

  return (
    <div className="relative max-w-2xl">
      {/* Search container */}
      <motion.div
        animate={{
          boxShadow: isFocused
            ? '0 0 30px rgba(0,245,255,0.3), 0 0 60px rgba(0,245,255,0.1)'
            : '0 0 0px transparent',
        }}
        className="relative"
      >
        <div className={`relative flex items-center glass border ${
          isFocused ? 'border-cyan-400/60' : 'border-white/10'
        } rounded-2xl transition-all duration-300 overflow-hidden`}>
          
          {/* AI indicator */}
          <div className="flex items-center gap-2 pl-4 pr-3 border-r border-white/10">
            <motion.div
              animate={{ rotate: isProcessing ? 360 : 0 }}
              transition={{ duration: 1, repeat: isProcessing ? Infinity : 0, ease: 'linear' }}
            >
              <Sparkles className={`w-5 h-5 ${isProcessing ? 'text-yellow-400' : 'text-cyan-400'}`} />
            </motion.div>
            <span className="text-cyan-400/70 text-xs display-font hidden sm:block">AI</span>
          </div>

          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            onKeyDown={handleKeyDown}
            placeholder="Ask AI: Plan a 7-day Japan trip under $3000..."
            className="flex-1 bg-transparent text-white placeholder-white/30 px-4 py-4 text-base focus:outline-none"
            style={{ fontFamily: 'Rajdhani, sans-serif' }}
          />

          {/* Voice button */}
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggleVoice}
            className={`p-3 mx-1 rounded-xl transition-all duration-200 ${
              isListening 
                ? 'bg-red-500/20 text-red-400 animate-pulse' 
                : 'text-white/40 hover:text-white/70 hover:bg-white/5'
            }`}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </motion.button>

          {/* Search button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleSearch(query)}
            disabled={isProcessing}
            className="m-2 px-5 py-2.5 bg-gradient-to-r from-cyan-400 to-violet-600 text-black font-bold rounded-xl text-sm display-font flex items-center gap-2 disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                  className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full"
                />
                AI Processing...
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                Search
              </>
            )}
          </motion.button>
        </div>

        {/* Voice listening indicator */}
        <AnimatePresence>
          {isListening && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute -top-10 left-0 flex items-center gap-2 text-red-400 text-sm"
            >
              <div className="flex gap-1">
                {[...Array(4)].map((_, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: [4, 16, 4] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                    className="w-1 bg-red-400 rounded-full"
                  />
                ))}
              </div>
              <span>Listening...</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dropdown suggestions */}
        <AnimatePresence>
          {isFocused && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              className="absolute top-full left-0 right-0 mt-2 glass-strong border border-white/10 rounded-2xl overflow-hidden z-50 shadow-luxury"
            >
              {/* Trending */}
              <div className="px-4 pt-3 pb-2">
                <div className="flex items-center gap-2 text-xs text-white/40 mb-2">
                  <TrendingUp className="w-3 h-3" />
                  <span className="display-font tracking-widest">TRENDING</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {TRENDING_SEARCHES.map((s) => (
                    <button
                      key={s}
                      onClick={() => { setQuery(s); handleSearch(s); }}
                      className="text-xs px-3 py-1 glass rounded-full border border-white/10 text-white/60 hover:text-cyan-400 hover:border-cyan-400/30 transition-all"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-px bg-white/5 mx-4" />

              {/* AI Suggestions */}
              <div className="p-2">
                <div className="px-2 py-2 text-xs text-white/40 display-font tracking-widest">
                  AI SUGGESTIONS
                </div>
                {SUGGESTIONS.filter(s =>
                  !query || s.label.toLowerCase().includes(query.toLowerCase())
                ).slice(0, 5).map((s) => (
                  <button
                    key={s.label}
                    onClick={() => { setQuery(s.label); handleSearch(s.label); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 transition-all group text-left"
                  >
                    <span className="text-lg">{s.icon}</span>
                    <div className="flex-1">
                      <span className="text-sm text-white/80 group-hover:text-white transition-colors">
                        {s.label}
                      </span>
                    </div>
                    <span className="text-xs text-cyan-400/60 display-font">{s.type}</span>
                  </button>
                ))}
              </div>

              <div className="px-4 py-3 border-t border-white/5 flex items-center gap-2">
                <Sparkles className="w-3 h-3 text-cyan-400" />
                <span className="text-xs text-white/30">Powered by THE JOURNEY Intelligence Engine</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
