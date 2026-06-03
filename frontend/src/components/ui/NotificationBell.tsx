'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, CheckCheck, Zap, Shield, MapPin, Star, AlertTriangle } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

const ICON_MAP: Record<string, any> = {
  emergency: AlertTriangle,
  success: Star,
  warning: Zap,
  info: MapPin,
  error: Shield,
};

const COLOR_MAP: Record<string, string> = {
  emergency: 'text-red-400 bg-red-400/10 border-red-400/20',
  success: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  warning: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  info: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
  error: 'text-red-400 bg-red-400/10 border-red-400/20',
};

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { notifications, markNotificationRead } = useAppStore();
  const unread = notifications.filter(n => !n.read).length;

  const DEMO_NOTIFICATIONS = [
    { id: 'd1', title: '🎉 AI Itinerary Ready', message: 'Your Bali trip plan is complete!', type: 'success', read: false },
    { id: 'd2', title: '🔥 7-Day Streak!', message: 'You\'ve been exploring for 7 days!', type: 'success', read: false },
    { id: 'd3', title: '⚠️ Travel Alert', message: 'Monsoon season in SE Asia — plan accordingly', type: 'warning', read: true },
    { id: 'd4', title: '💎 New Achievement', message: 'AI Pioneer badge unlocked!', type: 'info', read: true },
  ];

  const allNotifs = [...notifications, ...DEMO_NOTIFICATIONS].slice(0, 8);
  const totalUnread = unread + DEMO_NOTIFICATIONS.filter(n => !n.read).length;

  return (
    <div className="relative">
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => setOpen(!open)}
        className="relative p-2 glass border border-white/10 rounded-xl hover:border-cyan-400/30 transition-all"
      >
        <Bell className="w-5 h-5 text-white/60" />
        {totalUnread > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs text-white flex items-center justify-center display-font font-bold"
          >
            {totalUnread > 9 ? '9+' : totalUnread}
          </motion.span>
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 top-full mt-2 w-80 glass-strong border border-white/10 rounded-2xl overflow-hidden shadow-luxury z-50"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
              <span className="display-font text-sm font-bold text-white">Notifications</span>
              <div className="flex items-center gap-2">
                {totalUnread > 0 && (
                  <button
                    onClick={() => allNotifs.forEach(n => markNotificationRead(n.id))}
                    className="text-xs text-cyan-400 flex items-center gap-1 hover:text-cyan-300"
                  >
                    <CheckCheck className="w-3 h-3" /> Mark all read
                  </button>
                )}
                <button onClick={() => setOpen(false)} className="text-white/30 hover:text-white transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto">
              {allNotifs.length === 0 ? (
                <div className="py-8 text-center text-white/30 text-sm">No notifications yet</div>
              ) : (
                allNotifs.map(n => {
                  const Icon = ICON_MAP[n.type] || Bell;
                  const colorClass = COLOR_MAP[n.type] || COLOR_MAP.info;
                  return (
                    <motion.div
                      key={n.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      onClick={() => markNotificationRead(n.id)}
                      className={`flex gap-3 px-4 py-3 hover:bg-white/5 cursor-pointer transition-all border-b border-white/3 ${!n.read ? 'bg-white/2' : ''}`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border ${colorClass}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <span className={`text-sm font-semibold ${!n.read ? 'text-white' : 'text-white/60'}`}>{n.title}</span>
                          {!n.read && <div className="w-2 h-2 rounded-full bg-cyan-400 flex-shrink-0 mt-1.5 ml-2" />}
                        </div>
                        <p className="text-white/40 text-xs mt-0.5 line-clamp-2">{n.message}</p>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            <div className="px-4 py-2 border-t border-white/5 text-center">
              <button className="text-xs text-cyan-400 hover:text-cyan-300">View all notifications</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
