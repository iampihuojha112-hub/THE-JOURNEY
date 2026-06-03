'use client';

import { useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { useAppStore } from '@/store/useAppStore';
import { nanoid } from 'nanoid';

/**
 * Subscribes to Supabase Realtime for live notifications.
 * Safe to call with no user (no-op if unauthenticated).
 */
export function useRealtimeNotifications(userId?: string) {
  const { addNotification } = useAppStore();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    if (!userId) return;

    channelRef.current = supabase
      .channel(`notifications:${userId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        (payload) => {
          const n = payload.new as any;
          addNotification({
            id: n.id || nanoid(),
            title: n.title,
            message: n.message,
            type: n.type || 'info',
            read: false,
          });
        }
      )
      .subscribe();

    return () => {
      channelRef.current?.unsubscribe();
    };
  }, [userId, addNotification]);
}

/**
 * Subscribes to live social post updates (new likes/comments).
 */
export function useRealtimePosts(onNewPost?: (post: any) => void) {
  useEffect(() => {
    const channel = supabase
      .channel('social_posts_live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'social_posts' },
        (payload) => onNewPost?.(payload.new)
      )
      .subscribe();

    return () => { channel.unsubscribe(); };
  }, [onNewPost]);
}

/**
 * Subscribes to emergency/SOS alerts for admin monitoring.
 */
export function useRealtimeEmergency(onAlert?: (alert: any) => void) {
  useEffect(() => {
    const channel = supabase
      .channel('emergency_live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'emergency_contacts' },
        (payload) => onAlert?.(payload.new)
      )
      .subscribe();

    return () => { channel.unsubscribe(); };
  }, [onAlert]);
}
