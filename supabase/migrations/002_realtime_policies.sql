-- ============================================================
-- VoyageX — Realtime Subscriptions & Additional Policies
-- Run after 001_complete_schema.sql
-- ============================================================

-- Enable Realtime for key tables
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
ALTER PUBLICATION supabase_realtime ADD TABLE social_posts;
ALTER PUBLICATION supabase_realtime ADD TABLE tracking_data;
ALTER PUBLICATION supabase_realtime ADD TABLE emergency_contacts;
ALTER PUBLICATION supabase_realtime ADD TABLE chatbot_history;
ALTER PUBLICATION supabase_realtime ADD TABLE likes;
ALTER PUBLICATION supabase_realtime ADD TABLE comments;

-- ─── Storage Buckets (run via Supabase dashboard or API) ─────────────────────
-- supabase.storage.createBucket('avatars', { public: true })
-- supabase.storage.createBucket('trip-covers', { public: true })
-- supabase.storage.createBucket('social-media', { public: true })
-- supabase.storage.createBucket('hotel-images', { public: true })
-- supabase.storage.createBucket('journal-images', { public: false })

-- ─── Admin role policies ──────────────────────────────────────────────────────
-- Allow admins to read all profiles
CREATE POLICY "Admin full access profiles"
  ON profiles FOR ALL
  USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('admin', 'super_admin')
  );

-- Allow admins to manage all trips
CREATE POLICY "Admin view all trips"
  ON trips FOR SELECT
  USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('admin', 'super_admin')
  );

-- Allow admins to view all analytics
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Analytics admin only"
  ON analytics FOR SELECT
  USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('admin', 'super_admin')
  );
CREATE POLICY "Analytics insert all"
  ON analytics FOR INSERT
  WITH CHECK (TRUE);

-- Hotel owners can manage their own hotels
ALTER TABLE hotels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Hotels public read" ON hotels FOR SELECT USING (TRUE);
CREATE POLICY "Hotel owner write"
  ON hotels FOR INSERT
  WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Hotel owner update"
  ON hotels FOR UPDATE
  USING (auth.uid() = owner_id);

-- Bookings: own only
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own bookings" ON bookings FOR ALL USING (auth.uid() = user_id);

-- Reviews: public read, auth write
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Reviews public read" ON reviews FOR SELECT USING (TRUE);
CREATE POLICY "Reviews auth write" ON reviews FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Likes: auth
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Likes public read" ON likes FOR SELECT USING (TRUE);
CREATE POLICY "Likes auth write" ON likes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Likes own delete" ON likes FOR DELETE USING (auth.uid() = user_id);

-- Comments: public read, auth write
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Comments public read" ON comments FOR SELECT USING (TRUE);
CREATE POLICY "Comments auth write" ON comments FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Comments own delete" ON comments FOR DELETE USING (auth.uid() = user_id);

-- Follows: public read, auth write own
ALTER TABLE follows ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Follows public read" ON follows FOR SELECT USING (TRUE);
CREATE POLICY "Follows auth write" ON follows FOR INSERT WITH CHECK (auth.uid() = follower_id);
CREATE POLICY "Follows own delete" ON follows FOR DELETE USING (auth.uid() = follower_id);

-- ─── Functions ───────────────────────────────────────────────────────────────

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, username, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'username', SPLIT_PART(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'full_name', SPLIT_PART(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NULL)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- XP update + level calculation
CREATE OR REPLACE FUNCTION update_user_xp(p_user_id UUID, p_xp_gain INTEGER)
RETURNS void AS $$
DECLARE
  new_xp INTEGER;
  new_level INTEGER;
BEGIN
  UPDATE profiles SET xp = xp + p_xp_gain WHERE id = p_user_id
  RETURNING xp INTO new_xp;
  -- Level formula: level = floor(sqrt(xp / 100)) + 1
  new_level := FLOOR(SQRT(new_xp::FLOAT / 100)) + 1;
  UPDATE profiles SET level = new_level WHERE id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Auto-increment post likes count
CREATE OR REPLACE FUNCTION sync_post_likes()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE social_posts SET likes_count = likes_count + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE social_posts SET likes_count = GREATEST(0, likes_count - 1) WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER likes_count_sync
  AFTER INSERT OR DELETE ON likes
  FOR EACH ROW EXECUTE FUNCTION sync_post_likes();

-- Auto-increment comment count
CREATE OR REPLACE FUNCTION sync_comment_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE social_posts SET comments_count = comments_count + 1 WHERE id = NEW.post_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE social_posts SET comments_count = GREATEST(0, comments_count - 1) WHERE id = OLD.post_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER comments_count_sync
  AFTER INSERT OR DELETE ON comments
  FOR EACH ROW EXECUTE FUNCTION sync_comment_count();
