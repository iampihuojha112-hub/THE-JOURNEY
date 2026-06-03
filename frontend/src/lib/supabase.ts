import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          full_name: string;
          avatar_url: string | null;
          bio: string | null;
          role: 'tourist' | 'guide' | 'hotel_owner' | 'admin' | 'super_admin';
          xp: number;
          level: number;
          streak_days: number;
          total_trips: number;
          countries_visited: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      trips: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          destination: string;
          start_date: string;
          end_date: string;
          budget: number;
          currency: string;
          travel_type: string;
          status: 'planned' | 'active' | 'completed' | 'cancelled';
          cover_image: string | null;
          ai_generated: boolean;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['trips']['Row'], 'created_at'>;
        Update: Partial<Database['public']['Tables']['trips']['Insert']>;
      };
      social_posts: {
        Row: {
          id: string;
          user_id: string;
          content: string;
          images: string[];
          location: string | null;
          likes_count: number;
          comments_count: number;
          travel_mood: string | null;
          ai_caption: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['social_posts']['Row'], 'id' | 'created_at' | 'likes_count' | 'comments_count'>;
        Update: Partial<Database['public']['Tables']['social_posts']['Insert']>;
      };
    };
  };
};
