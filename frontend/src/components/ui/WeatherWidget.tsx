'use client';

import { motion } from 'framer-motion';
import { useWeather } from '@/hooks/useHooks';
import { Wind, Droplets, Thermometer } from 'lucide-react';

export function WeatherWidget({ destination }: { destination: string }) {
  const { weather, loading } = useWeather(destination);

  if (loading) {
    return (
      <div className="glass border border-white/10 rounded-2xl p-4 animate-pulse">
        <div className="skeleton h-4 w-24 mb-2 rounded" />
        <div className="skeleton h-8 w-16 rounded" />
      </div>
    );
  }

  if (!weather) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass border border-blue-500/20 rounded-2xl p-5"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="text-white/40 text-xs display-font mb-1">CURRENT WEATHER</div>
          <div className="text-white font-semibold">{destination}</div>
        </div>
        <div className="text-4xl">{weather.icon}</div>
      </div>

      <div className="flex items-end gap-2 mb-3">
        <span className="text-4xl font-black text-white display-font">{weather.temp}°</span>
        <span className="text-white/50 mb-1">C</span>
      </div>
      <div className="text-white/60 text-sm mb-4">{weather.condition}</div>

      <div className="flex gap-4 text-xs text-white/40 mb-4">
        <div className="flex items-center gap-1">
          <Droplets className="w-3 h-3 text-blue-400" />
          {weather.humidity}%
        </div>
        <div className="flex items-center gap-1">
          <Wind className="w-3 h-3 text-cyan-400" />
          {weather.wind} km/h
        </div>
      </div>

      {/* 5-day forecast */}
      <div className="flex gap-2">
        {weather.forecast?.map((day: any) => (
          <div key={day.day} className="flex-1 text-center glass rounded-xl p-2 border border-white/5">
            <div className="text-white/40 text-xs">{day.day}</div>
            <div className="text-lg my-1">{day.icon}</div>
            <div className="text-white text-xs font-bold">{day.high}°</div>
            <div className="text-white/30 text-xs">{day.low}°</div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
