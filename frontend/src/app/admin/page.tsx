'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAppStore } from '@/store/useAppStore';
import { Navbar } from '@/components/layout/Navbar';
import {
  Users, Globe, AlertTriangle, Shield, Activity, BarChart2,
  Trash2, Edit2, ShieldAlert, CheckCircle, Search, Server, Bell,
  MessageSquare, Settings, Check, XCircle, Heart
} from 'lucide-react';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Cell } from 'recharts';

const SYSTEM_STATUS = [
  { service: 'API Gateway', status: 'healthy', uptime: '99.98%', latency: '12ms' },
  { service: 'Gemini AI', status: 'healthy', uptime: '99.91%', latency: '380ms' },
  { service: 'Supabase DB', status: 'healthy', uptime: '99.99%', latency: '8ms' },
  { service: 'Realtime WS', status: 'healthy', uptime: '99.87%', latency: '5ms' },
  { service: 'ML Engine', status: 'degraded', uptime: '98.2%', latency: '1200ms' },
  { service: 'Media CDN', status: 'healthy', uptime: '99.95%', latency: '45ms' },
];

export default function AdminDashboard() {
  const router = useRouter();
  const { user, isAuthenticated } = useAppStore();
  const [activeSection, setActiveSection] = useState('overview');
  const [loading, setLoading] = useState(true);

  // Data States
  const [stats, setStats] = useState({ users: 0, trips: 0, posts: 0, safetyReports: 0 });
  const [usersList, setUsersList] = useState<any[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [tripsList, setTripsList] = useState<any[]>([]);
  const [popularDestinations, setPopularDestinations] = useState<any[]>([]);
  const [postsList, setPostsList] = useState<any[]>([]);
  const [communityStats, setCommunityStats] = useState({ posts: 0, comments: 0, likes: 0 });
  const [reportsList, setReportsList] = useState<any[]>([]);

  // Route Guard & Initial Fetch
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/auth');
      return;
    }
    if (user?.role !== 'admin' && user?.role !== 'super_admin') {
      router.replace('/dashboard');
      return;
    }
    fetchDashboardData();
  }, [user, isAuthenticated, router]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Overview Stats
      const [
        { count: usersCount },
        { count: tripsCount },
        { count: postsCount },
        { count: reportsCount }
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('trips').select('*', { count: 'exact', head: true }),
        supabase.from('social_posts').select('*', { count: 'exact', head: true }),
        supabase.from('safety_reports').select('*', { count: 'exact', head: true })
      ]);
      setStats({ 
        users: usersCount || 0, 
        trips: tripsCount || 0, 
        posts: postsCount || 0, 
        safetyReports: reportsCount || 0 
      });

      // 2. Fetch Users
      const { data: usersData } = await supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(50);
      if (usersData) setUsersList(usersData);

      // 3. Fetch Trips & Aggregations
      const { data: tripsData } = await supabase.from('trips').select('*, profiles(full_name)').order('created_at', { ascending: false }).limit(50);
      if (tripsData) {
        setTripsList(tripsData);
        const destCount = tripsData.reduce((acc, t) => {
          acc[t.destination] = (acc[t.destination] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);
        const popular = Object.entries(destCount).map(([name, visits]) => ({ name, visits })).sort((a,b) => (b.visits as number) - (a.visits as number)).slice(0, 5);
        setPopularDestinations(popular);
      }

      // 4. Fetch Community
      const { data: recentPosts } = await supabase.from('social_posts').select('*, profiles(full_name)').order('created_at', { ascending: false }).limit(20);
      if (recentPosts) setPostsList(recentPosts);
      const { count: commentsCount } = await supabase.from('comments').select('*', { count: 'exact', head: true });
      const { count: likesCount } = await supabase.from('likes').select('*', { count: 'exact', head: true });
      setCommunityStats({ posts: postsCount || 0, comments: commentsCount || 0, likes: likesCount || 0 });

      // 5. Fetch Safety Reports
      const { data: recentReports } = await supabase.from('safety_reports').select('*, profiles(full_name)').order('created_at', { ascending: false }).limit(20);
      if (recentReports) setReportsList(recentReports);

    } catch (error) {
      console.error('Error fetching admin data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', userId);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Role updated');
      setUsersList(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
    }
  };

  const handleDeletePost = async (postId: string) => {
    const { error } = await supabase.from('social_posts').delete().eq('id', postId);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success('Post deleted');
      setPostsList(prev => prev.filter(p => p.id !== postId));
      setStats(s => ({ ...s, posts: s.posts - 1 }));
    }
  };

  if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) return null;

  return (
    <div className="min-h-screen bg-[#020609]">
      <Navbar />
      
      <div className="pt-20 flex h-screen overflow-hidden">
        {/* Sidebar */}
        <div className="w-64 glass border-r border-white/10 p-6 space-y-2 flex flex-col h-full">
          <div className="text-white/40 text-xs font-bold display-font mb-4 tracking-wider mt-4">ADMIN MENU</div>
          {[
            { id: 'overview', label: 'Overview', icon: BarChart2 },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'trips', label: 'Trips', icon: Globe },
            { id: 'community', label: 'Community', icon: MessageSquare },
            { id: 'safety', label: 'Safety', icon: Shield },
            { id: 'system', label: 'System', icon: Server },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all display-font text-sm ${
                activeSection === item.id 
                  ? 'bg-gradient-to-r from-cyan-400 to-violet-600 text-black font-bold' 
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto p-8 relative">
          <div className="max-w-6xl mx-auto">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 rounded-full border-2 border-t-cyan-400 border-transparent animate-spin" />
              </div>
            ) : (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                
                {/* OVERVIEW SECTION */}
                {activeSection === 'overview' && (
                  <div className="space-y-6">
                    <div>
                      <h1 className="display-font text-3xl font-black text-white mb-2">Platform Overview</h1>
                      <p className="text-white/50 text-sm">Real-time metrics from the Supabase database.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <MetricCard icon={Users} label="Total Users" value={stats.users} color="text-cyan-400" bg="bg-cyan-400/10" border="border-cyan-500/20" />
                      <MetricCard icon={Globe} label="Total Trips" value={stats.trips} color="text-violet-400" bg="bg-violet-400/10" border="border-violet-500/20" />
                      <MetricCard icon={MessageSquare} label="Community Posts" value={stats.posts} color="text-emerald-400" bg="bg-emerald-400/10" border="border-emerald-500/20" />
                      <MetricCard icon={ShieldAlert} label="Safety Reports" value={stats.safetyReports} color="text-red-400" bg="bg-red-400/10" border="border-red-500/20" />
                    </div>
                  </div>
                )}

                {/* USERS SECTION */}
                {activeSection === 'users' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h1 className="display-font text-2xl font-black text-white">User Management</h1>
                      <div className="flex items-center gap-2 glass px-3 py-2 rounded-lg border border-white/10 w-64">
                        <Search className="w-4 h-4 text-white/30" />
                        <input 
                          type="text" 
                          placeholder="Search users..." 
                          className="bg-transparent border-none outline-none text-sm text-white w-full"
                          value={userSearch}
                          onChange={e => setUserSearch(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="glass border border-white/10 rounded-2xl overflow-hidden">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-white/5 border-b border-white/10">
                          <tr>
                            <th className="px-6 py-4 text-white/50 font-medium">User</th>
                            <th className="px-6 py-4 text-white/50 font-medium">Email</th>
                            <th className="px-6 py-4 text-white/50 font-medium">Role</th>
                            <th className="px-6 py-4 text-white/50 font-medium text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {usersList.filter(u => u.email?.includes(userSearch) || u.full_name?.includes(userSearch)).map((u) => (
                            <tr key={u.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                              <td className="px-6 py-4">
                                <div className="text-white font-medium">{u.full_name || 'Unknown'}</div>
                                <div className="text-white/40 text-xs">@{u.username}</div>
                              </td>
                              <td className="px-6 py-4 text-white/70">{u.email}</td>
                              <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded-full text-xs border ${
                                  u.role === 'admin' ? 'border-violet-500/30 text-violet-400 bg-violet-500/10' :
                                  u.role === 'tourist' ? 'border-cyan-500/30 text-cyan-400 bg-cyan-500/10' :
                                  'border-white/10 text-white/60 bg-white/5'
                                }`}>
                                  {u.role}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <select 
                                  className="bg-black/50 border border-white/10 rounded px-2 py-1 text-xs text-white outline-none mr-2"
                                  value={u.role}
                                  onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                                >
                                  <option value="tourist">Tourist</option>
                                  <option value="guide">Guide</option>
                                  <option value="hotel_owner">Hotel Owner</option>
                                  <option value="admin">Admin</option>
                                </select>
                                <button className="text-red-400 hover:text-red-300 text-xs" onClick={() => toast('Suspend not implemented in backend', { icon: '⚠️' })}>
                                  Suspend
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* TRIPS SECTION */}
                {activeSection === 'trips' && (
                  <div className="space-y-6">
                    <h1 className="display-font text-2xl font-black text-white">Trip Analytics</h1>
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="md:col-span-2 glass border border-white/10 rounded-2xl p-6">
                        <h3 className="display-font text-white font-bold mb-4">Recent Trips Created</h3>
                        <div className="space-y-3">
                          {tripsList.slice(0, 5).map(trip => (
                            <div key={trip.id} className="flex justify-between items-center p-3 rounded-xl border border-white/5 hover:bg-white/5">
                              <div>
                                <div className="text-white text-sm font-bold">{trip.title}</div>
                                <div className="text-white/50 text-xs">by {trip.profiles?.full_name || 'Unknown User'}</div>
                              </div>
                              <div className="text-right">
                                <div className="text-cyan-400 text-sm font-bold">{trip.destination}</div>
                                <div className="text-white/40 text-xs">{new Date(trip.created_at).toLocaleDateString()}</div>
                              </div>
                            </div>
                          ))}
                          {tripsList.length === 0 && <div className="text-white/50 text-sm">No trips in database.</div>}
                        </div>
                      </div>
                      <div className="glass border border-white/10 rounded-2xl p-6">
                        <h3 className="display-font text-white font-bold mb-4">Popular Destinations</h3>
                        <div className="h-48">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={popularDestinations} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                              <XAxis type="number" hide />
                              <YAxis type="category" dataKey="name" stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 11 }} width={80} />
                              <RechartsTooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#000', borderColor: 'rgba(255,255,255,0.1)' }} />
                              <Bar dataKey="visits" fill="#8B5CF6" radius={[0, 4, 4, 0]}>
                                {popularDestinations.map((_, i) => (
                                  <Cell key={i} fill={i === 0 ? '#00F5FF' : '#8B5CF6'} />
                                ))}
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* COMMUNITY SECTION */}
                {activeSection === 'community' && (
                  <div className="space-y-6">
                    <h1 className="display-font text-2xl font-black text-white mb-2">Community Moderation</h1>
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <MetricCard icon={MessageSquare} label="Total Posts" value={communityStats.posts} color="text-violet-400" bg="bg-violet-400/10" border="border-violet-500/20" />
                      <MetricCard icon={Activity} label="Total Comments" value={communityStats.comments} color="text-cyan-400" bg="bg-cyan-400/10" border="border-cyan-500/20" />
                      <MetricCard icon={Heart} label="Total Likes" value={communityStats.likes} color="text-pink-400" bg="bg-pink-400/10" border="border-pink-500/20" />
                    </div>
                    
                    <div className="glass border border-white/10 rounded-2xl p-6">
                      <h3 className="display-font text-white font-bold mb-4">Recent Posts</h3>
                      <div className="space-y-4">
                        {postsList.map(post => (
                          <div key={post.id} className="p-4 rounded-xl border border-white/10 bg-black/20 flex gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-white text-sm font-bold">{post.profiles?.full_name || 'User'}</span>
                                <span className="text-white/40 text-xs">• {new Date(post.created_at).toLocaleString()}</span>
                              </div>
                              <p className="text-white/80 text-sm mb-3">{post.content}</p>
                              <div className="flex gap-4 text-xs text-white/40">
                                <span>📍 {post.location || 'Unknown'}</span>
                                <span>❤️ {post.likes_count || 0}</span>
                                <span>💬 {post.comments_count || 0}</span>
                              </div>
                            </div>
                            <button 
                              onClick={() => handleDeletePost(post.id)}
                              className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 h-fit transition-colors"
                              title="Delete Post"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        {postsList.length === 0 && <div className="text-white/50 text-sm">No community posts yet.</div>}
                      </div>
                    </div>
                  </div>
                )}

                {/* SAFETY SECTION */}
                {activeSection === 'safety' && (
                  <div className="space-y-6">
                    <h1 className="display-font text-2xl font-black text-white">Safety Monitoring</h1>
                    <div className="glass border border-white/10 rounded-2xl overflow-hidden">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-white/5 border-b border-white/10">
                          <tr>
                            <th className="px-6 py-4 text-white/50 font-medium">Destination</th>
                            <th className="px-6 py-4 text-white/50 font-medium">Incident Type</th>
                            <th className="px-6 py-4 text-white/50 font-medium">Severity</th>
                            <th className="px-6 py-4 text-white/50 font-medium">Status</th>
                            <th className="px-6 py-4 text-white/50 font-medium text-right">Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {reportsList.map((r) => (
                            <tr key={r.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                              <td className="px-6 py-4 text-white font-medium">{r.destination}</td>
                              <td className="px-6 py-4 text-white/70">{r.incident_type}</td>
                              <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded-full text-xs border ${
                                  r.severity === 'critical' || r.severity === 'high' ? 'border-red-500/30 text-red-400 bg-red-500/10' :
                                  r.severity === 'medium' ? 'border-yellow-500/30 text-yellow-400 bg-yellow-500/10' :
                                  'border-blue-500/30 text-blue-400 bg-blue-500/10'
                                }`}>
                                  {r.severity}
                                </span>
                              </td>
                              <td className="px-6 py-4 text-white/50">{r.status}</td>
                              <td className="px-6 py-4 text-right text-white/50">{new Date(r.created_at).toLocaleDateString()}</td>
                            </tr>
                          ))}
                          {reportsList.length === 0 && (
                            <tr><td colSpan={5} className="px-6 py-8 text-center text-white/50">No safety reports filed.</td></tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* SYSTEM SECTION */}
                {activeSection === 'system' && (
                  <div className="space-y-6">
                    <h1 className="display-font text-2xl font-black text-white mb-2">System Health</h1>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="glass border border-white/10 rounded-2xl p-6">
                        <div className="flex items-center gap-2 mb-6">
                          <Server className="w-5 h-5 text-cyan-400" />
                          <h3 className="display-font text-white font-bold">Services Status</h3>
                        </div>
                        <div className="space-y-4">
                          {SYSTEM_STATUS.map((svc, i) => (
                            <div key={i} className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0">
                              <div className={`w-2 h-2 rounded-full ${svc.status === 'healthy' ? 'bg-emerald-400' : 'bg-yellow-400 animate-pulse'}`} />
                              <div className="flex-1">
                                <div className="text-white text-sm font-bold">{svc.service}</div>
                                <div className="text-white/30 text-xs">Uptime: {svc.uptime}</div>
                              </div>
                              <div className="text-right">
                                <div className={`text-xs font-bold ${svc.status === 'healthy' ? 'text-emerald-400' : 'text-yellow-400'}`}>{svc.status}</div>
                                <div className="text-white/30 text-xs">{svc.latency}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="glass border border-white/10 rounded-2xl p-6">
                        <div className="flex items-center gap-2 mb-6">
                          <Bell className="w-5 h-5 text-violet-400" />
                          <h3 className="display-font text-white font-bold">System Alerts</h3>
                        </div>
                        <div className="space-y-4">
                          <AlertCard type="warning" msg="ML Engine response time elevated (>1s)" time="5m ago" />
                          <AlertCard type="info" msg="DB backup completed successfully" time="1h ago" />
                          <AlertCard type="success" msg="All nodes operating at optimal capacity" time="3h ago" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, label, value, color, bg, border }: any) {
  return (
    <div className={`glass border ${border} rounded-2xl p-5 hover:bg-white/5 transition-colors`}>
      <div className={`w-10 h-10 rounded-xl ${bg} ${color} flex items-center justify-center mb-4`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="text-3xl font-black text-white display-font">{value}</div>
      <div className="text-white/50 text-sm mt-1">{label}</div>
    </div>
  );
}

function AlertCard({ type, msg, time }: any) {
  return (
    <div className={`flex gap-3 p-4 rounded-xl border ${
      type === 'warning' ? 'border-yellow-500/20 bg-yellow-500/5' :
      type === 'info' ? 'border-blue-500/20 bg-blue-500/5' :
      'border-emerald-500/20 bg-emerald-500/5'
    }`}>
      {type === 'warning' ? <AlertTriangle className="w-5 h-5 text-yellow-400" /> :
       type === 'info' ? <Activity className="w-5 h-5 text-blue-400" /> :
       <CheckCircle className="w-5 h-5 text-emerald-400" />}
      <div>
        <p className="text-white/80 text-sm">{msg}</p>
        <p className="text-white/40 text-xs mt-1">{time}</p>
      </div>
    </div>
  );
}
