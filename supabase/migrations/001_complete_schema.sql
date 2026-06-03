-- ============================================================
-- VoyageX AI — Complete Supabase PostgreSQL Schema
-- Run in Supabase SQL Editor
-- ============================================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ─── PROFILES ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  username TEXT UNIQUE NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  role TEXT NOT NULL DEFAULT 'tourist'
    CHECK (role IN ('tourist','guide','hotel_owner','admin','super_admin')),
  xp INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  streak_days INTEGER DEFAULT 0,
  total_trips INTEGER DEFAULT 0,
  countries_visited INTEGER DEFAULT 0,
  preferred_language TEXT DEFAULT 'en',
  travel_style TEXT DEFAULT 'adventure',
  home_city TEXT,
  instagram_handle TEXT,
  verified BOOLEAN DEFAULT FALSE,
  is_public BOOLEAN DEFAULT TRUE,
  subscription_plan TEXT DEFAULT 'free',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── TRIPS ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS trips (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  destination TEXT NOT NULL,
  country TEXT,
  start_date DATE,
  end_date DATE,
  budget NUMERIC(12,2) DEFAULT 0,
  currency TEXT DEFAULT 'USD',
  travel_type TEXT DEFAULT 'adventure',
  group_type TEXT DEFAULT 'solo',
  group_size INTEGER DEFAULT 1,
  status TEXT DEFAULT 'planned'
    CHECK (status IN ('planned','active','completed','cancelled')),
  cover_image TEXT,
  ai_generated BOOLEAN DEFAULT FALSE,
  itinerary_data JSONB,
  notes TEXT,
  carbon_offset_kg NUMERIC(8,2),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── ITINERARIES ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS itineraries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  day_number INTEGER NOT NULL,
  title TEXT,
  activities JSONB DEFAULT '[]',
  meals JSONB DEFAULT '{}',
  accommodation JSONB DEFAULT '{}',
  transport JSONB DEFAULT '{}',
  daily_cost NUMERIC(10,2),
  hidden_gems JSONB DEFAULT '[]',
  photo_spots JSONB DEFAULT '[]',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── BOOKINGS ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) NOT NULL,
  trip_id UUID REFERENCES trips(id),
  booking_type TEXT NOT NULL CHECK (booking_type IN ('hotel','flight','activity','transfer','package')),
  provider_name TEXT,
  confirmation_code TEXT UNIQUE,
  start_datetime TIMESTAMPTZ,
  end_datetime TIMESTAMPTZ,
  amount NUMERIC(12,2),
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'confirmed' CHECK (status IN ('pending','confirmed','cancelled','completed')),
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── HOTELS ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS hotels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES profiles(id),
  name TEXT NOT NULL,
  description TEXT,
  destination TEXT NOT NULL,
  country TEXT,
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  star_rating INTEGER CHECK (star_rating BETWEEN 1 AND 5),
  price_per_night NUMERIC(10,2),
  currency TEXT DEFAULT 'USD',
  amenities JSONB DEFAULT '[]',
  images JSONB DEFAULT '[]',
  contact_email TEXT,
  contact_phone TEXT,
  website TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  is_eco_certified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── SOCIAL POSTS ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS social_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  images JSONB DEFAULT '[]',
  location TEXT,
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  travel_mood TEXT,
  ai_caption TEXT,
  tags JSONB DEFAULT '[]',
  trip_id UUID REFERENCES trips(id),
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  shares_count INTEGER DEFAULT 0,
  saves_count INTEGER DEFAULT 0,
  is_reel BOOLEAN DEFAULT FALSE,
  video_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── LIKES ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS likes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  post_id UUID REFERENCES social_posts(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);

-- ─── COMMENTS ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  post_id UUID REFERENCES social_posts(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  parent_id UUID REFERENCES comments(id),
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── FOLLOWS ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS follows (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  follower_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  following_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(follower_id, following_id)
);

-- ─── SAVED PLACES ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS saved_places (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  place_name TEXT NOT NULL,
  country TEXT,
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  category TEXT,
  notes TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── REVIEWS ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) NOT NULL,
  destination TEXT,
  hotel_id UUID REFERENCES hotels(id),
  trip_id UUID REFERENCES trips(id),
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  title TEXT,
  content TEXT NOT NULL,
  images JSONB DEFAULT '[]',
  travel_type TEXT,
  helpful_count INTEGER DEFAULT 0,
  verified_visit BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── NOTIFICATIONS ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT,
  data JSONB DEFAULT '{}',
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── EMERGENCY CONTACTS / SOS LOGS ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS emergency_contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  message TEXT,
  emergency_contacts JSONB DEFAULT '[]',
  status TEXT DEFAULT 'active',
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── REWARDS & BADGES ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  icon TEXT,
  xp_reward INTEGER DEFAULT 0,
  condition_type TEXT,
  condition_value INTEGER
);

CREATE TABLE IF NOT EXISTS user_badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  badge_id UUID REFERENCES badges(id) NOT NULL,
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, badge_id)
);

-- ─── TRAVEL GROUPS ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS travel_groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  creator_id UUID REFERENCES profiles(id) NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  destination TEXT,
  trip_date DATE,
  max_members INTEGER DEFAULT 10,
  cover_image TEXT,
  is_public BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS group_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  group_id UUID REFERENCES travel_groups(id) ON DELETE CASCADE,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT DEFAULT 'member',
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(group_id, user_id)
);

-- ─── EXPENSES ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  trip_id UUID REFERENCES trips(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  amount NUMERIC(10,2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  date DATE,
  paid_by UUID REFERENCES profiles(id),
  split_with JSONB DEFAULT '[]',
  receipt_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── AI GENERATED CONTENT ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ai_generated_content (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id),
  content_type TEXT NOT NULL CHECK (content_type IN ('itinerary','blog','caption','hidden_gems','packing','summary','food')),
  destination TEXT,
  prompt_data JSONB,
  result_data JSONB,
  tokens_used INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── CHATBOT HISTORY ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS chatbot_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user','assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── ANALYTICS ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_type TEXT NOT NULL,
  user_id UUID REFERENCES profiles(id),
  properties JSONB DEFAULT '{}',
  session_id TEXT,
  ip_hash TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- ─── FRAUD LOGS ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS fraud_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id UUID REFERENCES profiles(id),
  destination TEXT NOT NULL,
  incident_type TEXT NOT NULL,
  description TEXT,
  severity TEXT DEFAULT 'medium',
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── REPORTS ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id UUID REFERENCES profiles(id),
  destination TEXT NOT NULL,
  incident_type TEXT NOT NULL,
  description TEXT,
  severity TEXT DEFAULT 'medium',
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  status TEXT DEFAULT 'pending_review',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── SUBSCRIPTIONS ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free',
  status TEXT DEFAULT 'active',
  stripe_subscription_id TEXT,
  stripe_customer_id TEXT,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── PAYMENT HISTORY ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS payment_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  description TEXT,
  stripe_payment_intent_id TEXT,
  razorpay_order_id TEXT,
  status TEXT DEFAULT 'succeeded',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── TRAVEL JOURNALS ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS travel_journals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  trip_id UUID REFERENCES trips(id),
  title TEXT,
  content TEXT,
  images JSONB DEFAULT '[]',
  mood TEXT,
  location TEXT,
  weather TEXT,
  ai_enhanced BOOLEAN DEFAULT FALSE,
  entry_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── SUPPORT TICKETS ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS support_tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id),
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  status TEXT DEFAULT 'open' CHECK (status IN ('open','in_progress','resolved','closed')),
  priority TEXT DEFAULT 'medium',
  assigned_to UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── TRACKING DATA ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tracking_data (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) NOT NULL,
  trip_id UUID REFERENCES trips(id),
  latitude NUMERIC(10,7) NOT NULL,
  longitude NUMERIC(10,7) NOT NULL,
  accuracy NUMERIC(8,2),
  speed NUMERIC(6,2),
  altitude NUMERIC(8,2),
  is_sharing BOOLEAN DEFAULT FALSE,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- ─── QR TICKETS ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS qr_tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  booking_id UUID REFERENCES bookings(id),
  user_id UUID REFERENCES profiles(id) NOT NULL,
  ticket_code TEXT UNIQUE NOT NULL,
  qr_data TEXT,
  ticket_type TEXT,
  valid_from TIMESTAMPTZ,
  valid_until TIMESTAMPTZ,
  used BOOLEAN DEFAULT FALSE,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── MULTILINGUAL CONTENT ─────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS multilingual_content (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content_key TEXT NOT NULL,
  language_code TEXT NOT NULL,
  translated_text TEXT NOT NULL,
  source_text TEXT,
  auto_translated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(content_key, language_code)
);

-- ─── RECOMMENDATIONS ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS recommendations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  destination TEXT NOT NULL,
  match_score NUMERIC(5,2),
  reason TEXT,
  source TEXT DEFAULT 'ml',
  dismissed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── INDEXES ──────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_trips_user ON trips(user_id);
CREATE INDEX IF NOT EXISTS idx_trips_destination ON trips USING GIN(to_tsvector('english', destination));
CREATE INDEX IF NOT EXISTS idx_posts_user ON social_posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_created ON social_posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_event ON analytics(event_type, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_chatbot_session ON chatbot_history(session_id);
CREATE INDEX IF NOT EXISTS idx_tracking_user ON tracking_data(user_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, read, created_at DESC);

-- ─── ROW LEVEL SECURITY ────────────────────────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE social_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE travel_journals ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracking_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE chatbot_history ENABLE ROW LEVEL SECURITY;

-- Profiles: read public, write own
CREATE POLICY "Public profiles readable" ON profiles FOR SELECT USING (is_public = TRUE OR auth.uid() = id);
CREATE POLICY "Users update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Trips: owner full access
CREATE POLICY "Own trips full access" ON trips FOR ALL USING (auth.uid() = user_id);

-- Posts: public read, owner write
CREATE POLICY "Posts public read" ON social_posts FOR SELECT USING (TRUE);
CREATE POLICY "Posts owner write" ON social_posts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Posts owner update" ON social_posts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Posts owner delete" ON social_posts FOR DELETE USING (auth.uid() = user_id);

-- Notifications: own only
CREATE POLICY "Own notifications" ON notifications FOR ALL USING (auth.uid() = user_id);

-- Expenses: trip member access (simplified)
CREATE POLICY "Own expenses" ON expenses FOR ALL USING (auth.uid() = user_id);

-- Journals: own only
CREATE POLICY "Own journals" ON travel_journals FOR ALL USING (auth.uid() = user_id);

-- Tracking: own only
CREATE POLICY "Own tracking" ON tracking_data FOR ALL USING (auth.uid() = user_id);

-- Chatbot: own only
CREATE POLICY "Own chatbot history" ON chatbot_history FOR ALL USING (auth.uid() = user_id);

-- ─── TRIGGERS — auto-update updated_at ─────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trips_updated BEFORE UPDATE ON trips FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER support_tickets_updated BEFORE UPDATE ON support_tickets FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ─── SEED: Badges ──────────────────────────────────────────────────────────
INSERT INTO badges (name, description, icon, xp_reward, condition_type, condition_value) VALUES
  ('First Journey', 'Completed your first trip', '🎒', 100, 'trips_completed', 1),
  ('Globe Trotter', 'Visited 10 countries', '🌍', 500, 'countries_visited', 10),
  ('AI Pioneer', 'Generated 10 AI itineraries', '🧠', 250, 'ai_itineraries', 10),
  ('Social Star', 'Got 100 followers', '⭐', 300, 'followers', 100),
  ('Explorer Elite', 'Completed 20 trips', '💎', 1000, 'trips_completed', 20),
  ('Safety Guardian', 'Submitted 5 safety reports', '🛡️', 200, 'safety_reports', 5),
  ('7-Day Warrior', 'Maintained 7-day streak', '🔥', 150, 'streak_days', 7),
  ('Hidden Gems Hunter', 'Discovered 10 hidden gems', '🗺️', 400, 'hidden_gems_found', 10),
  ('Carbon Champion', 'Offset 100kg of carbon', '🌿', 350, 'carbon_offset_kg', 100),
  ('World Wanderer', 'Visited 50 countries', '🏆', 5000, 'countries_visited', 50)
ON CONFLICT (name) DO NOTHING;
