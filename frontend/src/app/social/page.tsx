'use client';

import { useState, useEffect, useRef, useMemo, useCallback, memo } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { socialAPI } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import dynamic from 'next/dynamic';
const AIChatWidget = dynamic(() => import('@/components/ai/AIChatWidget').then(mod => mod.AIChatWidget), { ssr: false });
import { generateAICaption, generateTravelBlog } from '@/lib/gemini';
import {
  Heart, MessageCircle, Share2, Bookmark, MoreHorizontal,
  Camera, Plus, Sparkles, MapPin, Users, Zap, TrendingUp,
  Award, Flame, Globe, Filter, Loader2, X
} from 'lucide-react';
import toast from 'react-hot-toast';

const PostCard = memo(({ post, i, toggleLike, toggleSave, likedPosts, savedPosts, user, onAddComment, onDeleteComment }: any) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitComment = async (e: any) => {
    e.preventDefault();
    if (!commentText.trim() || isSubmitting) return;
    setIsSubmitting(true);
    await onAddComment(post.id, commentText);
    setCommentText('');
    setIsSubmitting(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.1 }}
      className="glass border border-white/5 rounded-2xl overflow-hidden hover:border-white/10 transition-all"
    >
      {/* Post Header */}
      <div className="flex items-center gap-3 p-4">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center display-font font-bold text-black text-sm">
          {post.user.avatar}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-white font-bold text-sm">{post.user.name}</span>
            {post.user.verified && (
              <span className="w-4 h-4 rounded-full bg-cyan-400 flex items-center justify-center text-black text-xs">✓</span>
            )}
            <span className="px-1.5 py-0.5 bg-yellow-400/10 text-yellow-400 text-xs rounded-full border border-yellow-400/20">Lv.{post.user.level}</span>
          </div>
          <div className="flex items-center gap-2 text-white/40 text-xs">
            <MapPin className="w-3 h-3" />
            {post.location}
            <span>·</span>
            <span>{post.timeAgo}</span>
            <span>·</span>
            <span>{post.mood}</span>
          </div>
        </div>
        <button className="text-white/30 hover:text-white transition-colors"><MoreHorizontal className="w-5 h-5" /></button>
      </div>

      {/* Post Image */}
      <div className="relative">
        <img src={post.image} alt={post.location} className="w-full h-80 object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
      </div>

      {/* Actions */}
      <div className="p-4">
        <div className="flex items-center gap-4 mb-3">
          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={() => toggleLike(post.id)}
            className={`flex items-center gap-1.5 text-sm transition-colors ${likedPosts.has(post.id) ? 'text-pink-400' : 'text-white/50 hover:text-pink-400'}`}
          >
            <Heart className={`w-5 h-5 ${likedPosts.has(post.id) ? 'fill-pink-400' : ''}`} />
            {(typeof post.id === 'number' ? (post.likes + (likedPosts.has(post.id) ? 1 : 0)) : post.likes).toLocaleString()}
          </motion.button>
          <button 
            onClick={() => setShowComments(!showComments)}
            className="flex items-center gap-1.5 text-sm text-white/50 hover:text-cyan-400 transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            {post.comments}
          </button>
          <button className="flex items-center gap-1.5 text-sm text-white/50 hover:text-white transition-colors">
            <Share2 className="w-5 h-5" />
          </button>
          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={() => toggleSave(post.id)}
            className={`ml-auto ${savedPosts.has(post.id) ? 'text-yellow-400' : 'text-white/50 hover:text-yellow-400'} transition-colors`}
          >
            <Bookmark className={`w-5 h-5 ${savedPosts.has(post.id) ? 'fill-yellow-400' : ''}`} />
          </motion.button>
        </div>

        <p className="text-white/80 text-sm leading-relaxed mb-2">{post.caption}</p>
        <div className="flex flex-wrap gap-1">
          {post.tags.map((tag: string) => (
            <span key={tag} className="text-cyan-400/70 text-xs hover:text-cyan-400 cursor-pointer transition-colors">{tag}</span>
          ))}
        </div>
      </div>

      {/* Comments Section */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-white/5 bg-white/5 overflow-hidden"
          >
            <div className="p-4 max-h-60 overflow-y-auto space-y-4">
              {post.commentsList?.length > 0 ? (
                post.commentsList.map((comment: any) => (
                  <div key={comment.id} className="flex gap-3 text-sm">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center display-font font-bold text-black text-xs shrink-0">
                      {(comment.profiles?.full_name || 'E').charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-bold">{comment.profiles?.full_name || 'Explorer'}</span>
                        <span className="text-white/40 text-xs">
                          {new Date(comment.created_at).toLocaleDateString()}
                        </span>
                        {user?.id === comment.user_id && (
                          <button 
                            onClick={() => onDeleteComment(post.id, comment.id)}
                            className="ml-auto text-white/20 hover:text-red-400 transition-colors"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <p className="text-white/80 mt-0.5">{comment.content}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-white/30 text-sm py-2">No comments yet. Be the first!</div>
              )}
            </div>
            
            <form onSubmit={handleSubmitComment} className="p-4 border-t border-white/5 flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan-400/50 transition-all"
              />
              <button 
                type="submit"
                disabled={isSubmitting || !commentText.trim()}
                className="px-4 py-2 bg-gradient-to-r from-cyan-400 to-violet-600 text-black display-font font-bold rounded-xl text-sm disabled:opacity-50 hover:opacity-90 transition-all"
              >
                Post
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});
PostCard.displayName = 'PostCard';

const SAMPLE_POSTS = [
  {
    id: 1, user: { name: 'Priya Sharma', username: 'priya_wanders', avatar: 'PS', level: 18, verified: true },
    location: 'Santorini, Greece', caption: "When the caldera turns gold at sunset, nothing else exists. This moment — perfectly imperfect, endlessly beautiful. 🌅✨", image: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800&q=80', likes: 2847, comments: 143, saves: 891, timeAgo: '2h', tags: ['#Santorini', '#GoldenHour', '#THE JOURNEY'], mood: '🥰 Romantic'
  },
  {
    id: 2, user: { name: 'Marcus Chen', username: 'marcusexplores', avatar: 'MC', level: 24, verified: true },
    location: 'Kyoto, Japan', caption: "5AM at Fushimi Inari before the crowds. 1000 torii gates, zero tourists. Some experiences can only be earned by early risers. 🌸⛩️", image: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=800&q=80', likes: 5123, comments: 287, saves: 1640, timeAgo: '4h', tags: ['#Kyoto', '#Japan', '#HiddenMoments'], mood: '🔥 Inspired'
  },
  {
    id: 3, user: { name: 'Aisha O.', username: 'aisha.solo', avatar: 'AO', level: 15, verified: false },
    location: 'Patagonia, Argentina', caption: "Day 8 of Torres del Paine. My legs hate me. My soul has never felt more alive. Solo travel is the ultimate self-discovery. 🏔️💪", image: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=800&q=80', likes: 1934, comments: 98, saves: 567, timeAgo: '6h', tags: ['#Patagonia', '#SoloTravel', '#WomenWhoTravel'], mood: '💪 Empowered'
  },
  {
    id: 4, user: { name: 'Raj Patel', username: 'raj.globe', avatar: 'RP', level: 31, verified: true },
    location: 'Maldives', caption: "Underwater breakfast. Glass floor villa. This is not a dream — this is Tuesday. 🐠💎 The Maldives will ruin every other vacation forever.", image: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=800&q=80', likes: 8456, comments: 412, saves: 3201, timeAgo: '8h', tags: ['#Maldives', '#LuxuryTravel', '#Overwater'], mood: '✨ Luxury'
  },
  {
    id: 5, user: { name: 'Yuki Tanaka', username: 'yuki.travels', avatar: 'YT', level: 22, verified: true },
    location: 'Bali, Indonesia', caption: "Morning yoga overlooking rice terraces. Coconut in hand. Gamelan music in the air. This is why I travel. 🌿🧘", image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80', likes: 3287, comments: 176, saves: 924, timeAgo: '12h', tags: ['#Bali', '#DigitalNomad', '#SpiritualTravel'], mood: '🌿 Peaceful'
  },
];

const LEADERBOARD = [
  { rank: 1, name: 'Marcus Chen', xp: 48200, trips: 89, countries: 67, avatar: 'MC', badge: '🥇' },
  { rank: 2, name: 'Raj Patel', xp: 41800, trips: 72, countries: 58, avatar: 'RP', badge: '🥈' },
  { rank: 3, name: 'Priya Sharma', xp: 38500, trips: 61, countries: 44, avatar: 'PS', badge: '🥉' },
  { rank: 4, name: 'Yuki Tanaka', xp: 31200, trips: 48, countries: 38, avatar: 'YT', badge: '⭐' },
  { rank: 5, name: 'Aisha O.', xp: 28900, trips: 41, countries: 35, avatar: 'AO', badge: '⭐' },
];

const TRENDING_TAGS = ['#SoloTravel', '#HiddenGems', '#BudgetTravel', '#THE JOURNEYAI', '#Wanderlust', '#NaturePhotography', '#FoodTravel', '#DigitalNomad'];

export default function SocialPage() {
  const [likedPosts, setLikedPosts] = useState<Set<string | number>>(new Set());
  const { user } = useAuth();
  const [realPosts, setRealPosts] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let isMounted = true;
    
    const loadFeedData = async () => {
      try {
        const postsPromise = socialAPI.getPosts() as any;
        let likesPromise = Promise.resolve({ success: false, data: null });
        let bookmarksPromise = Promise.resolve({ success: false, data: null });

        if (user?.id) {
          likesPromise = socialAPI.getLikedPosts(user.id) as any;
          bookmarksPromise = socialAPI.getBookmarkedPosts(user.id) as any;
        }

        const [postsRes, likesRes, bookmarksRes] = await Promise.all([
          postsPromise,
          likesPromise,
          bookmarksPromise
        ]) as [any, any, any];

        if (!isMounted) return;

        if (postsRes.success) {
          setRealPosts(postsRes.data?.posts || []);
        }
        if (likesRes.success && likesRes.data?.liked_post_ids) {
          setLikedPosts(new Set(likesRes.data.liked_post_ids));
        }
        if (bookmarksRes.success && bookmarksRes.data?.bookmarked_post_ids) {
          setSavedPosts(new Set(bookmarksRes.data.bookmarked_post_ids));
        }
      } catch (e) {
        console.error('Feed loading error:', e);
      }
    };

    loadFeedData();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const [savedPosts, setSavedPosts] = useState<Set<string | number>>(new Set());
  const [activeTab, setActiveTab] = useState<'feed' | 'trending' | 'following' | 'leaderboard'>('feed');
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [captionLoading, setCaptionLoading] = useState(false);
  const [generatedCaption, setGeneratedCaption] = useState('');
  const [newPost, setNewPost] = useState({ caption: '', location: '', mood: '' });
  const [blogDest, setBlogDest] = useState('');
  const [blogLoading, setBlogLoading] = useState(false);
  const [generatedBlog, setGeneratedBlog] = useState('');

  const toggleLike = useCallback(async (id: number | string) => {
    let wasLiked = false;
    setLikedPosts(prev => {
      wasLiked = prev.has(id);
      const n = new Set(prev);
      if (wasLiked) n.delete(id);
      else n.add(id);
      return n;
    });

    // Optimistically update realPosts
    if (typeof id === 'string') {
      setRealPosts(prev => prev.map(p => {
        if (p.id === id) {
          return { ...p, likes_count: Math.max(0, (p.likes_count || 0) + (wasLiked ? -1 : 1)) };
        }
        return p;
      }));
      
      if (user?.id) {
        socialAPI.toggleLike(id, user.id).catch(console.error);
      }
    } else {
      // For demo posts, it's a number. We don't persist it, but we can update local state if we had one.
      // Since demo posts are static in SAMPLE_POSTS, we can't easily mutate them without state.
      // The user requested: "Ensure likes work for both real posts and community posts where applicable."
      // The local likedPosts Set already tracks it, so the heart icon will toggle.
      // But the count won't change unless we make SAMPLE_POSTS part of state.
      // We will leave demo posts count static but toggle the heart.
    }
  }, [user]);

  const toggleSave = useCallback(async (id: number | string) => {
    setSavedPosts(prev => {
      if (prev.has(id)) {
        const n = new Set(prev);
        n.delete(id);
        return n;
      } else {
        const n = new Set(prev);
        n.add(id);
        return n;
      }
    });
    if (typeof id === 'string' && user) await socialAPI.toggleBookmark(id, user.id);
  }, [user]);

  const handleGenerateCaption = async () => {
    if (!newPost.location) return toast.error('Enter a location first');
    setCaptionLoading(true);
    try {
      const result = await generateAICaption(newPost.location, newPost.mood || 'adventurous');
      setGeneratedCaption(result);
    } catch {
      toast.error('Caption generation failed. Check your Gemini API key.');
    } finally {
      setCaptionLoading(false);
    }
  };


  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setMediaFile(file);
      setMediaPreview(URL.createObjectURL(file));
    }
  };

  const handleSharePost = async () => {
    if (!user) return toast.error('You must be logged in to post');
    if (!newPost.caption && !generatedCaption && !mediaFile) return toast.error('Add a photo or caption');

    setIsUploading(true);
    const toastId = toast.loading('Publishing your journey...');

    try {
      let imageUrl = '';
      if (mediaFile) {
        const fileExt = mediaFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `${user.id}/${fileName}`;

        const { error: uploadError, data } = await supabase.storage
          .from('uploads')
          .upload(filePath, mediaFile);

        if (uploadError) {
          toast.error('Could not upload image to Supabase. Make sure the storage bucket is configured.');
          imageUrl = mediaPreview!;
        } else {
          const { data: publicUrlData } = supabase.storage.from('uploads').getPublicUrl(filePath);
          imageUrl = publicUrlData.publicUrl;
        }
      }

      const payload = {
        content: newPost.caption || generatedCaption,
        location: newPost.location || null,
        images: imageUrl ? [imageUrl] : [],
        travel_mood: newPost.mood || null,
        tags: [],
      };

      const res = await socialAPI.createPost(user.id, payload) as any;
      if (res.success) {
        toast.success('Post published! 🎉', { id: toastId });
        setShowCreatePost(false);
        setNewPost({ caption: '', location: '', mood: '' });
        setGeneratedCaption('');
        setMediaFile(null);
        setMediaPreview(null);
        
        // Optimistic update
        setRealPosts(prev => [{
          id: res.data?.id || Math.random(),
          profiles: { full_name: (user as any).full_name || 'User', username: (user as any).username || 'user' },
          content: payload.content,
          location: payload.location,
          images: payload.images,
          travel_mood: payload.travel_mood,
          tags: payload.tags,
          likes_count: 0,
          comments_count: 0
        }, ...prev]);
      } else {
        throw new Error('Failed to save post');
      }
    } catch (e: any) {
      toast.error(e.message, { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  const handleGenerateBlog = async () => {
    if (!blogDest) return toast.error('Enter a destination');
    setBlogLoading(true);
    try {
      const result = await generateTravelBlog(blogDest, ['culture', 'food', 'adventure', 'local life']);
      setGeneratedBlog(result);
    } catch {
      toast.error('Blog generation failed.');
    } finally {
      setBlogLoading(false);
    }
  };

  const handleAddComment = async (postId: string, content: string) => {
    if (!user?.id) return toast.error('Please login to comment');
    try {
      const res = await socialAPI.addComment(postId, user.id, content) as any;
      if (res.success) {
        toast.success('Comment added');
        const newComment = {
          id: res.data?.id || Date.now().toString(),
          user_id: user.id,
          post_id: postId,
          content,
          created_at: new Date().toISOString(),
          profiles: {
            username: user.username || '',
            full_name: (user as any).full_name || 'You',
            avatar_url: user.avatar_url || ''
          }
        };
        setRealPosts(prev => prev.map(p => {
          if (p.id === postId) {
            return {
              ...p,
              comments_count: (p.comments_count || 0) + 1,
              comments: [...(p.comments || []), newComment]
            };
          }
          return p;
        }));
      } else {
        toast.error('Failed to add comment');
      }
    } catch (e) {
      toast.error('Error adding comment');
    }
  };

  const handleDeleteComment = async (postId: string, commentId: string) => {
    if (!user?.id) return;
    try {
      const res = await socialAPI.deleteComment(commentId, user.id) as any;
      if (res.success) {
        toast.success('Comment deleted');
        setRealPosts(prev => prev.map(p => {
          if (p.id === postId) {
            return {
              ...p,
              comments_count: Math.max(0, (p.comments_count || 1) - 1),
              comments: (p.comments || []).filter((c: any) => c.id !== commentId)
            };
          }
          return p;
        }));
      } else {
        toast.error(res.error || 'Failed to delete');
      }
    } catch (e) {
      toast.error('Error deleting comment');
    }
  };

  const combinedFeed = useMemo(() => [
    ...realPosts.map((p: any) => ({
      id: p.id,
      user: {
        name: p.profiles?.full_name || 'Explorer',
        username: p.profiles?.username || '',
        avatar: (p.profiles?.full_name || 'E').charAt(0),
        level: p.profiles?.level || 1,
        verified: false,
      },
      location: p.location || 'Unknown location',
      caption: p.content,
      image: p.images?.[0] || 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80',
      likes: p.likes_count || 0,
      comments: p.comments_count || 0,
      commentsList: p.comments || [],
      saves: 0,
      timeAgo: 'Just now',
      tags: p.tags || [],
      mood: p.travel_mood || 'Adventurous',
    })),
    ...SAMPLE_POSTS,
  ], [realPosts]);

  return (
    <div className="min-h-screen bg-[#020609]">
      <Navbar />

      <div className="pt-24 pb-16 px-6 max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="display-font text-4xl font-black text-white mb-2">
            Travel <span className="gradient-text">Community</span>
          </h1>
          <p className="text-white/50">Connect with 2.4M+ explorers worldwide</p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Feed */}
          <div className="lg:col-span-2">
            {/* Tab navigation */}
            <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-none">
              {[
                { id: 'feed', label: 'For You', icon: Zap },
                { id: 'trending', label: 'Trending', icon: TrendingUp },
                { id: 'following', label: 'Following', icon: Users },
                { id: 'leaderboard', label: 'Leaderboard', icon: Award },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setActiveTab(id as any)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm display-font whitespace-nowrap transition-all ${activeTab === id
                    ? 'bg-gradient-to-r from-cyan-400 to-violet-600 text-black font-bold'
                    : 'glass border border-white/10 text-white/50 hover:text-white'
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              ))}
            </div>

            {/* Create Post Button */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              onClick={() => setShowCreatePost(true)}
              className="w-full glass border border-dashed border-white/20 hover:border-cyan-400/40 rounded-2xl p-4 flex items-center gap-4 mb-6 transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center">
                <Plus className="w-5 h-5 text-black" />
              </div>
              <div className="text-left">
                <div className="text-white/60 group-hover:text-white transition-colors">Share your journey...</div>
                <div className="text-white/30 text-xs">AI will enhance your caption ✨</div>
              </div>
              <Sparkles className="w-5 h-5 text-cyan-400 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
            </motion.button>

            {/* Leaderboard Tab */}
            {activeTab === 'leaderboard' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                {LEADERBOARD.map((user, i) => (
                  <motion.div
                    key={user.rank}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${i === 0 ? 'glass border-yellow-500/30 bg-yellow-500/5' : 'glass border-white/5 hover:border-white/15'
                      }`}
                  >
                    <div className="text-2xl w-8 text-center">{user.badge}</div>
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center display-font font-bold text-black">
                      {user.avatar}
                    </div>
                    <div className="flex-1">
                      <div className="text-white font-bold">{user.name}</div>
                      <div className="text-white/40 text-xs">{user.countries} countries · {user.trips} trips</div>
                    </div>
                    <div className="text-right">
                      <div className="text-yellow-400 font-bold display-font">{user.xp.toLocaleString()}</div>
                      <div className="text-white/30 text-xs">XP</div>
                    </div>
                    <button
                      onClick={() => socialAPI.toggleFollow(user.name, user.name)}
                      className="px-3 py-1.5 glass border border-white/10 rounded-lg text-xs text-white/50 hover:text-white hover:border-cyan-400/30 transition-all"
                    >
                      Follow
                    </button>
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* Feed Posts */}
            {activeTab !== 'leaderboard' && (
              <div className="space-y-6">
                {combinedFeed.map((post: any, i: number) => (
                  <PostCard 
                    key={post.id} 
                    post={post} 
                    i={i} 
                    toggleLike={toggleLike} 
                    toggleSave={toggleSave} 
                    likedPosts={likedPosts} 
                    savedPosts={savedPosts} 
                    user={user}
                    onAddComment={handleAddComment}
                    onDeleteComment={handleDeleteComment}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* AI Blog Generator */}
            <div className="glass border border-pink-500/20 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-pink-400" />
                <h3 className="display-font text-white font-bold">AI Blog Generator</h3>
              </div>
              <p className="text-white/40 text-xs mb-3">Generate a stunning travel blog post in seconds</p>
              <input
                value={blogDest}
                onChange={e => setBlogDest(e.target.value)}
                placeholder="e.g. Bali, Indonesia"
                className="w-full glass border border-white/10 focus:border-pink-400/50 rounded-xl px-4 py-2.5 text-white text-sm placeholder-white/30 focus:outline-none mb-3 transition-all"
              />
              <button
                onClick={handleGenerateBlog}
                disabled={blogLoading}
                className="w-full py-2.5 bg-gradient-to-r from-pink-400 to-rose-600 text-white font-bold display-font rounded-xl text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all disabled:opacity-40"
              >
                {blogLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Writing...</> : <><Sparkles className="w-4 h-4" /> Generate Blog</>}
              </button>
              {generatedBlog && (
                <div className="mt-4 max-h-60 overflow-y-auto">
                  <div className="text-white/60 text-xs leading-relaxed whitespace-pre-wrap">{generatedBlog.slice(0, 500)}...</div>
                  <button
                    onClick={() => { navigator.clipboard.writeText(generatedBlog); toast.success('Blog copied!'); }}
                    className="mt-2 text-xs text-cyan-400 hover:text-cyan-300"
                  >
                    Copy full blog →
                  </button>
                </div>
              )}
            </div>

            {/* Trending Tags */}
            <div className="glass border border-white/10 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                <h3 className="display-font text-white text-sm font-bold">Trending Tags</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {TRENDING_TAGS.map(tag => (
                  <span
                    key={tag}
                    className="px-3 py-1 glass border border-white/10 rounded-full text-xs text-cyan-400/70 hover:text-cyan-400 hover:border-cyan-400/30 cursor-pointer transition-all"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Top Explorers */}
            <div className="glass border border-white/10 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Globe className="w-4 h-4 text-violet-400" />
                <h3 className="display-font text-white text-sm font-bold">Top Explorers</h3>
              </div>
              <div className="space-y-3">
                {LEADERBOARD.slice(0, 4).map(user => (
                  <div key={user.rank} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-violet-600 flex items-center justify-center display-font text-xs font-bold text-black">{user.avatar}</div>
                    <div className="flex-1">
                      <div className="text-white text-sm font-semibold">{user.name}</div>
                      <div className="text-white/30 text-xs">{user.countries} countries</div>
                    </div>
                    <button
                      onClick={() => socialAPI.toggleFollow(user.name, user.name)}
                      className="text-xs text-cyan-400 hover:text-cyan-300 display-font">
                      Follow
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Active challenges */}
            <div className="glass border border-yellow-500/20 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Flame className="w-4 h-4 text-yellow-400" />
                <h3 className="display-font text-white text-sm font-bold">Active Challenges</h3>
              </div>
              <div className="space-y-3">
                {[
                  { title: '🌏 7-Country Sprint', participants: 847, reward: '5000 XP', daysLeft: 12 },
                  { title: '📸 Sunrise Collection', participants: 2341, reward: '2500 XP', daysLeft: 5 },
                  { title: '🍜 Street Food Hunter', participants: 1203, reward: '3000 XP', daysLeft: 8 },
                ].map(ch => (
                  <div key={ch.title} className="glass border border-white/5 rounded-xl p-3">
                    <div className="text-white text-sm font-semibold mb-1">{ch.title}</div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-white/40">{ch.participants.toLocaleString()} joined · {ch.daysLeft}d left</span>
                      <span className="text-yellow-400 font-bold">{ch.reward}</span>
                    </div>
                    <button className="w-full mt-2 py-1.5 glass border border-yellow-400/30 rounded-lg text-xs text-yellow-400 hover:bg-yellow-400/10 transition-all">Join Challenge</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Create Post Modal */}
      <AnimatePresence>
        {showCreatePost && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="glass-strong border border-white/10 rounded-3xl p-6 w-full max-w-lg shadow-luxury"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="display-font text-white font-bold">Share Your Journey</h2>
                <button onClick={() => setShowCreatePost(false)} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-white/50">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleMediaChange}
                  accept="image/*,video/*"
                  className="hidden"
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-video relative glass border border-dashed border-white/20 rounded-2xl flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-cyan-400/40 overflow-hidden transition-all">
                  {mediaPreview ? (
                    <img src={mediaPreview} className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <Camera className="w-10 h-10 text-white/20" />
                      <span className="text-white/30 text-sm">Click to upload photo or video</span>
                    </>
                  )}
                </div>

                <input
                  value={newPost.location}
                  onChange={e => setNewPost(p => ({ ...p, location: e.target.value }))}
                  placeholder="Add location..."
                  className="w-full glass border border-white/10 focus:border-cyan-400/50 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none text-sm transition-all"
                />

                <textarea
                  value={newPost.caption || generatedCaption}
                  onChange={e => setNewPost(p => ({ ...p, caption: e.target.value }))}
                  placeholder="Write a caption or let AI generate one..."
                  rows={4}
                  className="w-full glass border border-white/10 focus:border-cyan-400/50 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none text-sm resize-none transition-all"
                />

                <div className="flex gap-3">
                  <button
                    onClick={handleGenerateCaption}
                    disabled={captionLoading}
                    className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-400 to-pink-600 text-white text-sm font-bold display-font rounded-xl hover:opacity-90 disabled:opacity-40 transition-all"
                  >
                    {captionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    AI Caption
                  </button>
                  <button
                    onClick={handleSharePost}
                    disabled={isUploading}
                    className="flex-1 btn-primary py-2.5 text-sm"
                  >
                    {isUploading ? 'Publishing...' : 'Share Post'}
                  </button>
                </div>

                {generatedCaption && (
                  <div className="glass border border-violet-500/20 rounded-xl p-3">
                    <div className="text-violet-400 text-xs display-font mb-2">AI GENERATED CAPTIONS:</div>
                    <pre className="text-white/60 text-xs whitespace-pre-wrap">{generatedCaption}</pre>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AIChatWidget />
    </div>
  );
}
