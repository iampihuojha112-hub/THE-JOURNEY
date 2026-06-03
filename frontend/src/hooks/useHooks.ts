'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

// ─── useVoice ─────────────────────────────────────────────────────────────────
export function useVoice() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SR) {
      setIsSupported(true);
      const r = new SR();
      r.continuous = false;
      r.interimResults = true;
      r.lang = 'en-US';
      r.onresult = (e: any) => {
        const t = Array.from(e.results).map((x: any) => x[0].transcript).join('');
        setTranscript(t);
      };
      r.onend = () => setIsListening(false);
      r.onerror = () => setIsListening(false);
      recognitionRef.current = r;
    }
  }, []);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      setTranscript('');
      recognitionRef.current.start();
      setIsListening(true);
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
  }, []);

  const toggle = useCallback(() => {
    isListening ? stopListening() : startListening();
  }, [isListening, startListening, stopListening]);

  return { isListening, transcript, isSupported, startListening, stopListening, toggle, setTranscript };
}

// ─── useGeolocation ───────────────────────────────────────────────────────────
export function useGeolocation() {
  const [location, setLocation] = useState<{ lat: number; lng: number; accuracy?: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const watchRef = useRef<number | null>(null);

  const getLocation = useCallback(() => {
    if (!navigator.geolocation) { setError('Geolocation not supported'); return; }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy });
        setLoading(false);
        setError(null);
      },
      (err) => { setError(err.message); setLoading(false); },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  }, []);

  const watchLocation = useCallback(() => {
    if (!navigator.geolocation) return;
    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy }),
      (err) => setError(err.message),
      { enableHighAccuracy: true }
    );
  }, []);

  const stopWatch = useCallback(() => {
    if (watchRef.current !== null) {
      navigator.geolocation.clearWatch(watchRef.current);
      watchRef.current = null;
    }
  }, []);

  useEffect(() => () => stopWatch(), [stopWatch]);

  return { location, error, loading, getLocation, watchLocation, stopWatch };
}

// ─── useWeather ───────────────────────────────────────────────────────────────
export function useWeather(destination: string) {
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!destination) return;
    // Mock weather data — replace with OpenWeather API call
    setLoading(true);
    setTimeout(() => {
      const mockWeather: Record<string, any> = {
        default: { temp: 24, condition: 'Partly Cloudy', humidity: 65, wind: 12, icon: '⛅', forecast: [
          { day: 'Mon', icon: '☀️', high: 26, low: 18 }, { day: 'Tue', icon: '🌤️', high: 24, low: 17 },
          { day: 'Wed', icon: '🌧️', high: 20, low: 15 }, { day: 'Thu', icon: '☀️', high: 27, low: 19 },
          { day: 'Fri', icon: '⛅', high: 25, low: 18 },
        ]},
      };
      const d = destination.toLowerCase();
      if (d.includes('iceland')) setWeather({ ...mockWeather.default, temp: 8, condition: 'Overcast', icon: '🌧️' });
      else if (d.includes('bali') || d.includes('maldives')) setWeather({ ...mockWeather.default, temp: 30, condition: 'Tropical Warm', icon: '☀️' });
      else if (d.includes('japan')) setWeather({ ...mockWeather.default, temp: 22, condition: 'Clear', icon: '🌸' });
      else setWeather(mockWeather.default);
      setLoading(false);
    }, 600);
  }, [destination]);

  return { weather, loading };
}

// ─── useLocalStorage ─────────────────────────────────────────────────────────
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initial;
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : initial; }
    catch { return initial; }
  });

  const set = useCallback((v: T | ((prev: T) => T)) => {
    setValue(prev => {
      const next = typeof v === 'function' ? (v as (p: T) => T)(prev) : v;
      try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
      return next;
    });
  }, [key]);

  return [value, set] as const;
}

// ─── useDebounce ──────────────────────────────────────────────────────────────
export function useDebounce<T>(value: T, delay = 400): T {
  const [dv, setDv] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDv(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return dv;
}
