import re

with open('page.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Add imports
content = content.replace(
    "import { useState } from 'react';",
    "import { useState, useEffect, useRef } from 'react';\nimport { useAuth } from '@/components/auth/AuthProvider';\nimport { socialAPI } from '@/lib/api';\nimport { supabase } from '@/lib/supabase';"
)

# Add states
state_str = """
  const { user } = useAuth();
  const [realPosts, setRealPosts] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchRealPosts();
  }, []);

  const fetchRealPosts = async () => {
    try {
      const res = await socialAPI.getPosts();
      if (res.success) setRealPosts(res.data.posts);
    } catch (e) {
      console.error(e);
    }
  };
"""
content = content.replace(
    "const [likedPosts, setLikedPosts] = useState<Set<number>>(new Set());",
    "const [likedPosts, setLikedPosts] = useState<Set<string | number>>(new Set());" + state_str
)

content = content.replace(
    "const [savedPosts, setSavedPosts] = useState<Set<number>>(new Set());",
    "const [savedPosts, setSavedPosts] = useState<Set<string | number>>(new Set());"
)

# Toggles
toggles = """
  const toggleLike = async (id: number | string) => {
    setLikedPosts(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
    if (typeof id === 'string' && user) await socialAPI.toggleLike(id, user.id);
  };
  const toggleSave = async (id: number | string) => {
    setSavedPosts(prev => { const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n; });
    if (typeof id === 'string' && user) await socialAPI.toggleBookmark(id, user.id);
  };
"""
content = re.sub(r"const toggleLike =.*?};\s*const toggleSave =.*?};", toggles.strip(), content, flags=re.DOTALL)

# Handle Share
handle_share = """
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
      
      const res = await socialAPI.createPost(user.id, payload);
      if (res.success) {
        toast.success('Post published! 🎉', { id: toastId });
        setShowCreatePost(false);
        setNewPost({ caption: '', location: '', mood: '' });
        setGeneratedCaption('');
        setMediaFile(null);
        setMediaPreview(null);
        fetchRealPosts();
      } else {
        throw new Error('Failed to save post');
      }
    } catch (e: any) {
      toast.error(e.message, { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };
"""
content = content.replace(
    "const handleGenerateBlog = async () => {",
    handle_share + "\n  const handleGenerateBlog = async () => {"
)

# Modify feed rendering
combined_feed = """
  const combinedFeed = [
    ...realPosts.map(p => ({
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
      saves: 0,
      timeAgo: 'Just now',
      tags: p.tags || [],
      mood: p.travel_mood || 'Adventurous'
    })),
    ...SAMPLE_POSTS
  ];
"""
content = content.replace(
    "{SAMPLE_POSTS.map((post, i) => (",
    combined_feed + "\n                {combinedFeed.map((post, i) => ("
)

# Modify Modal Upload UI
upload_ui = """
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
"""
content = re.sub(r"<div className=\"aspect-video.*?</div>", upload_ui.strip(), content, flags=re.DOTALL)

# Modify Share Button
share_btn = """
                  <button
                    onClick={handleSharePost}
                    disabled={isUploading}
                    className="flex-1 btn-primary py-2.5 text-sm"
                  >
                    {isUploading ? 'Publishing...' : 'Share Post'}
                  </button>
"""
content = re.sub(r"<button\s+onClick=\{\(\) => \{ toast.success\('Post published! 🎉'\); setShowCreatePost\(false\); \}\}\s+className=\"flex-1 btn-primary py-2.5 text-sm\"\s*>\s*Share Post\s*</button>", share_btn.strip(), content, flags=re.DOTALL)

with open('page.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
