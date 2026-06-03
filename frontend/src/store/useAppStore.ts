import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  username: string;
  full_name: string;
  avatar_url: string | null;
  role: 'tourist' | 'guide' | 'hotel_owner' | 'admin' | 'super_admin';
  xp: number;
  level: number;
  streak_days: number;
  total_trips: number;
  countries_visited: number;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface AppState {
  // Auth
  user: User | null;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  
  // UI
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  activeTheme: 'dark' | 'cyber' | 'aurora';
  setActiveTheme: (theme: 'dark' | 'cyber' | 'aurora') => void;
  
  // AI Chat
  chatMessages: ChatMessage[];
  addChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;
  isChatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  
  // Trip Planning
  currentTrip: any | null;
  setCurrentTrip: (trip: any | null) => void;
  savedItinerary: any | null;
  setSavedItinerary: (itinerary: any | null) => void;
  
  // Maps
  selectedDestination: { lat: number; lng: number; name: string } | null;
  setSelectedDestination: (dest: any | null) => void;
  
  // Notifications
  notifications: { id: string; title: string; message: string; type: string; read: boolean }[];
  addNotification: (notif: any) => void;
  markNotificationRead: (id: string) => void;
  
  // Language
  currentLanguage: string;
  setCurrentLanguage: (lang: string) => void;
  
  // Emergency
  sosActive: boolean;
  setSosActive: (active: boolean) => void;
  
  // Preferences
  travelMood: string;
  setTravelMood: (mood: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Auth
      user: null,
      isAuthenticated: false,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      
      // UI
      sidebarOpen: true,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      activeTheme: 'dark',
      setActiveTheme: (theme) => set({ activeTheme: theme }),
      
      // AI Chat
      chatMessages: [],
      addChatMessage: (message) =>
        set((state) => ({ chatMessages: [...state.chatMessages, message] })),
      clearChat: () => set({ chatMessages: [] }),
      isChatOpen: false,
      setChatOpen: (open) => set({ isChatOpen: open }),
      
      // Trip Planning
      currentTrip: null,
      setCurrentTrip: (trip) => set({ currentTrip: trip }),
      savedItinerary: null,
      setSavedItinerary: (itinerary) => set({ savedItinerary: itinerary }),
      
      // Maps
      selectedDestination: null,
      setSelectedDestination: (dest) => set({ selectedDestination: dest }),
      
      // Notifications
      notifications: [],
      addNotification: (notif) =>
        set((state) => ({ notifications: [notif, ...state.notifications] })),
      markNotificationRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),
      
      // Language
      currentLanguage: 'en',
      setCurrentLanguage: (lang) => set({ currentLanguage: lang }),
      
      // Emergency
      sosActive: false,
      setSosActive: (active) => set({ sosActive: active }),
      
      // Preferences
      travelMood: 'adventure',
      setTravelMood: (mood) => set({ travelMood: mood }),
    }),
    {
      name: 'voyagex-store',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        currentLanguage: state.currentLanguage,
        activeTheme: state.activeTheme,
        travelMood: state.travelMood,
      }),
    }
  )
);
