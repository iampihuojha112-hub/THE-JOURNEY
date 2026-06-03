// ============================================================
// THE JOURNEY — TypeScript Type Definitions
// ============================================================

export type UserRole = 'tourist' | 'guide' | 'hotel_owner' | 'admin' | 'super_admin';
export type TripStatus = 'planned' | 'active' | 'completed' | 'cancelled';
export type TravelType = 'luxury' | 'adventure' | 'family' | 'solo' | 'romantic' | 'eco' | 'cultural' | 'backpacker';
export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical';
export type SubscriptionPlan = 'free' | 'pro' | 'elite' | 'business';

// ─── User / Profile ───────────────────────────────────────────────────────────
export interface UserProfile {
  id: string;
  email: string;
  username: string;
  full_name: string;
  avatar_url: string | null;
  bio?: string;
  role: UserRole;
  xp: number;
  level: number;
  streak_days: number;
  total_trips: number;
  countries_visited: number;
  preferred_language?: string;
  travel_style?: TravelType;
  home_city?: string;
  verified?: boolean;
  is_public?: boolean;
  subscription_plan?: SubscriptionPlan;
  created_at?: string;
  updated_at?: string;
}

// ─── Trip ─────────────────────────────────────────────────────────────────────
export interface Trip {
  id: string;
  user_id: string;
  title: string;
  destination: string;
  country?: string;
  start_date: string;
  end_date: string;
  budget: number;
  currency: string;
  travel_type: TravelType;
  group_type?: string;
  group_size?: number;
  status: TripStatus;
  cover_image?: string;
  ai_generated: boolean;
  itinerary_data?: ItineraryData;
  notes?: string;
  created_at: string;
}

// ─── Itinerary ────────────────────────────────────────────────────────────────
export interface ItineraryData {
  tripSummary: {
    title: string;
    tagline: string;
    overview: string;
    bestTimeToVisit: string;
    difficultyLevel: 'Easy' | 'Moderate' | 'Challenging';
    highlights: string[];
  };
  budget: {
    total: number;
    breakdown: Record<string, number>;
    dailyAverage: number;
    budgetTips: string[];
  };
  days: DayPlan[];
  accommodation: Hotel[];
  localFood: FoodItem[];
  packingList: Record<string, string[]>;
  safetyTips: string[];
  emergencyNumbers: Record<string, string>;
  sustainabilityTips: string[];
  aiInsights: string;
}

export interface DayPlan {
  day: number;
  title: string;
  theme: string;
  weather?: string;
  activities: Activity[];
  meals: {
    breakfast?: MealInfo;
    lunch?: MealInfo;
    dinner?: MealInfo;
  };
  accommodation?: {
    name: string;
    type: string;
    cost: number;
    rating: number;
  };
  transport?: {
    mode: string;
    cost: number;
    duration: string;
  };
  dailyCost: number;
  hiddenGems?: string[];
  photoSpots?: string[];
}

export interface Activity {
  time: string;
  activity: string;
  description: string;
  duration: string;
  cost: number;
  category: 'sightseeing' | 'food' | 'adventure' | 'culture' | 'transport' | 'shopping';
  tips?: string;
  rating?: number;
}

export interface MealInfo {
  place: string;
  dish: string;
  cost: number;
}

export interface Hotel {
  name: string;
  type: 'luxury' | 'budget' | 'boutique' | 'hostel' | 'airbnb';
  location: string;
  rating: number;
  pricePerNight: number;
  amenities: string[];
  whyChoose?: string;
}

export interface FoodItem {
  name: string;
  type: string;
  description: string;
  ingredients?: string[];
  price: string;
  spiceLevel?: 'mild' | 'medium' | 'hot' | 'very hot';
  vegetarian: boolean;
  mustTry?: boolean;
  wherToTry?: string;
  localTip?: string;
}

// ─── Social ───────────────────────────────────────────────────────────────────
export interface SocialPost {
  id: string;
  user_id: string;
  content: string;
  images: string[];
  location?: string;
  latitude?: number;
  longitude?: number;
  travel_mood?: string;
  ai_caption?: string;
  tags: string[];
  likes_count: number;
  comments_count: number;
  shares_count: number;
  saves_count: number;
  is_reel?: boolean;
  video_url?: string;
  profiles?: {
    username: string;
    full_name: string;
    avatar_url: string | null;
    level: number;
  };
  created_at: string;
}

export interface Comment {
  id: string;
  user_id: string;
  post_id: string;
  content: string;
  parent_id?: string;
  likes_count: number;
  profiles?: Pick<UserProfile, 'username' | 'full_name' | 'avatar_url'>;
  created_at: string;
}

// ─── Safety ───────────────────────────────────────────────────────────────────
export interface SafetyRating {
  destination: string;
  overall_score: number;
  women_safety: number;
  crime_index: number;
  health_index: number;
  traffic_safety: number;
  tourist_friendly: number;
  risk_level: 'low' | 'medium' | 'high';
  main_risks: string[];
  safe_zones: string[];
  avoid_zones: string[];
  best_practices: string[];
  emergency_numbers: Record<string, string>;
  women_specific_tips: string[];
  scam_alerts: string[];
}

export interface ScamAlert {
  location: string;
  type: string;
  severity: AlertSeverity;
  desc: string;
  date?: string;
}

// ─── ML Predictions ───────────────────────────────────────────────────────────
export interface BudgetPrediction {
  predicted_total_usd: number;
  daily_average_usd: number;
  confidence_interval: { low: number; high: number };
  breakdown_estimate: Record<string, number>;
  region: string;
  model: string;
}

export interface CrowdPrediction {
  crowd_level: 'low' | 'medium' | 'high';
  crowd_score: number;
  probabilities: Record<string, number>;
  best_time: string;
  recommendation: string;
  peak_months: string[];
  model: string;
}

export interface DestinationRecommendation {
  destination: string;
  match_score: number;
  distance_metric: number;
}

// ─── Analytics ────────────────────────────────────────────────────────────────
export interface AnalyticsEvent {
  event_type: string;
  user_id?: string;
  properties?: Record<string, any>;
  timestamp?: string;
}

// ─── API ──────────────────────────────────────────────────────────────────────
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ─── Chat ─────────────────────────────────────────────────────────────────────
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// ─── Notification ─────────────────────────────────────────────────────────────
export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'emergency';
  read: boolean;
  created_at?: string;
}

// ─── Destination ──────────────────────────────────────────────────────────────
export interface Destination {
  id: number;
  name: string;
  country: string;
  image: string;
  rating: number;
  travelers: string;
  tag: string;
  temp: string;
  mood: string;
  category?: string;
  desc?: string;
  price?: string;
  trending?: boolean;
}

// ─── Hidden Gem ───────────────────────────────────────────────────────────────
export interface HiddenGem {
  name: string;
  type: string;
  description: string;
  whySecret: string;
  bestTime: string;
  howToGet: string;
  insiderTip: string;
  rating: number;
  category: string;
}

// ─── Packing ──────────────────────────────────────────────────────────────────
export interface PackingCategory {
  name: string;
  icon: string;
  items: {
    item: string;
    quantity: number;
    priority: 'essential' | 'recommended' | 'optional';
    tip?: string;
  }[];
}

export interface PackingList {
  packingScore: number;
  categories: PackingCategory[];
  weightEstimate: string;
  bagRecommendation: string;
  smartTips: string[];
}
