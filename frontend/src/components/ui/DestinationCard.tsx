'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Star, Users, Heart, TrendingUp, Thermometer } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

interface Destination {
  id: number;
  name: string;
  country: string;
  image: string;
  rating: number;
  travelers: string;
  tag: string;
  temp: string;
  mood: string;
}

export function DestinationCard({ destination: d, index }: { destination: Destination; index: number }) {
  const [liked, setLiked] = useState(false);
  const [imageError, setImageError] = useState(false);

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="relative group rounded-2xl overflow-hidden cursor-pointer border border-white/5 hover:border-cyan-400/30 transition-all duration-300"
    >
      {/* Image */}
      <div className="relative h-64 overflow-hidden">
        <Image
          src={imageError ? `https://source.unsplash.com/800x600/?${d.name},travel` : d.image}
          alt={d.name}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-110"
          onError={() => setImageError(true)}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
          <span className="px-3 py-1 glass text-xs font-semibold rounded-full display-font border border-white/20">
            {d.tag}
          </span>
          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={(e) => { e.preventDefault(); setLiked(!liked); }}
            className={`p-2 glass rounded-full border transition-all ${
              liked ? 'border-pink-400/50 text-pink-400' : 'border-white/20 text-white/60'
            }`}
          >
            <Heart className={`w-4 h-4 ${liked ? 'fill-pink-400' : ''}`} />
          </motion.button>
        </div>

        {/* Temperature */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2">
          <div className="flex items-center gap-1 px-2 py-1 glass rounded-full border border-white/10">
            <Thermometer className="w-3 h-3 text-orange-400" />
            <span className="text-xs text-white">{d.temp}</span>
          </div>
        </div>

        {/* Bottom info overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="flex items-end justify-between">
            <div>
              <h3 className="text-xl font-black text-white display-font tracking-wider">{d.name}</h3>
              <div className="flex items-center gap-1 text-white/70 text-sm">
                <MapPin className="w-3 h-3" />
                <span>{d.country}</span>
              </div>
            </div>
            <Link href={`/planner?destination=${encodeURIComponent(d.name)}`}>
              <motion.button
                whileHover={{ scale: 1.05 }}
                className="px-3 py-1.5 bg-gradient-to-r from-cyan-400 to-violet-600 text-black text-xs font-bold display-font rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300"
              >
                Plan Trip →
              </motion.button>
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="bg-[#0D1B2A]/90 border-t border-white/5 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          <span className="text-white font-bold text-sm">{d.rating}</span>
          <span className="text-white/40 text-xs">rating</span>
        </div>
        <div className="flex items-center gap-1.5 text-white/50 text-xs">
          <Users className="w-3.5 h-3.5" />
          <span>{d.travelers} active</span>
        </div>
        <div className="flex items-center gap-1 px-2 py-1 bg-emerald-500/10 rounded-full">
          <TrendingUp className="w-3 h-3 text-emerald-400" />
          <span className="text-emerald-400 text-xs font-semibold">{d.mood}</span>
        </div>
      </div>
    </motion.div>
  );
}
