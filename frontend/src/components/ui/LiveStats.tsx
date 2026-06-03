'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Globe, Map, Star, Zap, TrendingUp } from 'lucide-react';

const STATS = [
  { icon: Users, label: 'Active Travelers', value: 24183, suffix: '', color: 'text-cyan-400', increment: 1 },
  { icon: Globe, label: 'Countries', value: 195, suffix: '+', color: 'text-violet-400', increment: 0 },
  { icon: Map, label: 'Trips Planned Today', value: 8472, suffix: '', color: 'text-pink-400', increment: 3 },
  { icon: Star, label: 'AI Itineraries', value: 142390, suffix: '+', color: 'text-yellow-400', increment: 5 },
  { icon: Zap, label: 'AI Requests/min', value: 1847, suffix: '', color: 'text-emerald-400', increment: 10 },
  { icon: TrendingUp, label: 'Satisfaction', value: 98.7, suffix: '%', color: 'text-orange-400', increment: 0 },
];

function AnimatedNumber({ value, suffix }: { value: number; suffix: string }) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const interval = setInterval(() => {
      setDisplay(v => {
        const change = (Math.random() - 0.3) * 5;
        return Math.max(0, v + change);
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const formatted = display > 1000
    ? display.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    : display.toFixed(suffix === '%' ? 1 : 0);

  return <span>{formatted}{suffix}</span>;
}

export function LiveStats() {
  return (
    <div className="max-w-7xl mx-auto px-6">
      <div className="flex items-center gap-3 overflow-x-auto scrollbar-none py-2">
        <div className="flex items-center gap-2 flex-shrink-0 mr-4">
          <div className="status-online" />
          <span className="text-white/40 text-xs display-font tracking-widest">LIVE</span>
        </div>

        {STATS.map(({ icon: Icon, label, value, suffix, color }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-center gap-3 flex-shrink-0 px-4 py-2 glass rounded-xl border border-white/5"
          >
            <Icon className={`w-4 h-4 ${color}`} />
            <div>
              <div className={`text-sm font-bold display-font ${color}`}>
                <AnimatedNumber value={value} suffix={suffix} />
              </div>
              <div className="text-white/30 text-xs">{label}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
