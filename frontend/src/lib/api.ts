/**
 * THE JOURNEY API Client
 * Typed fetch wrapper for FastAPI backend endpoints
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ success: boolean; data?: T; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
    });
    const json = await res.json();
    if (!res.ok) return { success: false, error: json.detail || 'Request failed' };
    return json;
  } catch (err: any) {
    return { success: false, error: err.message || 'Network error' };
  }
}

// ─── AI Endpoints ─────────────────────────────────────────────────────────────
export const aiAPI = {
  generateItinerary: (body: any) =>
    request('/api/v1/ai/itinerary', { method: 'POST', body: JSON.stringify(body) }),

  chat: (body: any) =>
    request('/api/v1/ai/chat', { method: 'POST', body: JSON.stringify(body) }),

  generateCaption: (body: any) =>
    request('/api/v1/ai/caption', { method: 'POST', body: JSON.stringify(body) }),

  generateBlog: (body: any) =>
    request('/api/v1/ai/blog', { method: 'POST', body: JSON.stringify(body) }),

  hiddenGems: (destination: string, category?: string) =>
    request('/api/v1/ai/hidden-gems', { method: 'POST', body: JSON.stringify({ destination, category }) }),

  packingList: (body: any) =>
    request('/api/v1/ai/packing', { method: 'POST', body: JSON.stringify(body) }),

  translate: (text: string, targetLanguage: string) =>
    request('/api/v1/ai/translate', { method: 'POST', body: JSON.stringify({ text, target_language: targetLanguage }) }),

  moodDestinations: (mood: string, budget: string, duration: string) =>
    request('/api/v1/ai/mood-destinations', { method: 'POST', body: JSON.stringify({ mood, budget, duration }) }),

  foodRecommendations: (destination: string, preferences: string[]) =>
    request('/api/v1/ai/food', { method: 'POST', body: JSON.stringify({ destination, preferences }) }),

  travelSummary: (tripData: any) =>
    request('/api/v1/ai/travel-summary', { method: 'POST', body: JSON.stringify(tripData) }),
};

// ─── ML Endpoints ─────────────────────────────────────────────────────────────
export const mlAPI = {
  predictBudget: (body: any) =>
    request('/api/v1/ml/predict-budget', { method: 'POST', body: JSON.stringify(body) }),

  predictCrowd: (destination: string, date: string, timeOfDay?: string) =>
    request('/api/v1/ml/predict-crowd', {
      method: 'POST',
      body: JSON.stringify({ destination, date, time_of_day: timeOfDay }),
    }),

  recommend: (body: any) =>
    request('/api/v1/ml/recommend', { method: 'POST', body: JSON.stringify(body) }),

  modelStatus: () =>
    request('/api/v1/ml/model-status'),
};

// ─── Trips Endpoints ──────────────────────────────────────────────────────────
export const tripsAPI = {
  getTrips: (userId: string, limit = 20) =>
    request(`/api/v1/trips/?user_id=${userId}&limit=${limit}`),

  createTrip: (userId: string, body: any) =>
    request(`/api/v1/trips/?user_id=${userId}`, { method: 'POST', body: JSON.stringify(body) }),

  getTrip: (tripId: string) =>
    request(`/api/v1/trips/${tripId}`),

  updateTrip: (tripId: string, body: any) =>
    request(`/api/v1/trips/${tripId}`, { method: 'PATCH', body: JSON.stringify(body) }),

  deleteTrip: (tripId: string) =>
    request(`/api/v1/trips/${tripId}`, { method: 'DELETE' }),

  getStats: (userId: string) =>
    request(`/api/v1/trips/stats/${userId}`),
};

// ─── Social Endpoints ─────────────────────────────────────────────────────────
export const socialAPI = {
  getPosts: (limit = 20) =>
    request(`/api/v1/social/posts?limit=${limit}`),

  createPost: (userId: string, body: any) =>
    request(`/api/v1/social/posts?user_id=${userId}`, { method: 'POST', body: JSON.stringify(body) }),

  toggleLike: (postId: string, userId: string) =>
    request(`/api/v1/social/posts/${postId}/like?user_id=${userId}`, { method: 'POST' }),

  getLeaderboard: (limit = 10) =>
    request(`/api/v1/social/leaderboard?limit=${limit}`),

  getComments: (postId: string) =>
    request(`/api/v1/social/posts/${postId}/comments`),

  addComment: (postId: string, userId: string, content: string, parentId?: string) =>
    request(`/api/v1/social/posts/${postId}/comments?user_id=${userId}&content=${encodeURIComponent(content)}${parentId ? `&parent_id=${parentId}` : ''}`, { method: 'POST' }),

  deleteComment: (commentId: string, userId: string) =>
    request(`/api/v1/social/comments/${commentId}?user_id=${userId}`, { method: 'DELETE' }),

  getLikedPosts: (userId: string) =>
    request(`/api/v1/social/liked-posts?user_id=${userId}`),

  getBookmarkedPosts: (userId: string) =>
    request(`/api/v1/social/bookmarked-posts?user_id=${userId}`),

  toggleBookmark: (postId: string, userId: string) =>
    request(`/api/v1/social/posts/${postId}/bookmark?user_id=${userId}`, { method: 'POST' }),

  toggleFollow: (targetId: string, followerId: string) =>
    request(`/api/v1/social/users/${targetId}/follow?follower_id=${followerId}`, { method: 'POST' }),
};

// ─── Safety Endpoints ─────────────────────────────────────────────────────────
export const safetyAPI = {
  triggerSOS: (body: any) =>
    request('/api/v1/safety/sos', { method: 'POST', body: JSON.stringify(body) }),

  getSafetyRatings: (destination: string) =>
    request(`/api/v1/safety/ratings?destination=${encodeURIComponent(destination)}`),

  submitReport: (body: any) =>
    request('/api/v1/safety/report', { method: 'POST', body: JSON.stringify(body) }),

  getAlerts: (region?: string) =>
    request(`/api/v1/safety/alerts${region ? `?region=${encodeURIComponent(region)}` : ''}`),
};

// ─── Analytics Endpoints ──────────────────────────────────────────────────────
export const analyticsAPI = {
  trackEvent: (body: any) =>
    request('/api/v1/analytics/event', { method: 'POST', body: JSON.stringify(body) }),

  getDashboard: () =>
    request('/api/v1/analytics/dashboard'),

  getTrends: () =>
    request('/api/v1/analytics/trends'),
};

// ─── Payments Endpoints ───────────────────────────────────────────────────────
export const paymentsAPI = {
  createIntent: (body: any) =>
    request('/api/v1/payments/create-intent', { method: 'POST', body: JSON.stringify(body) }),

  getPlans: () =>
    request('/api/v1/payments/plans'),
};
