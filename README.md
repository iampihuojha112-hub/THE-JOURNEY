<<<<<<< HEAD
# 🌍 VoyageX AI — Next-Generation Intelligent Tourism Platform

> **The world's most advanced AI-powered travel ecosystem** — Airbnb × Google Travel × ChatGPT × Tesla UI combined into a billion-dollar startup experience.

![VoyageX Banner](https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1200&q=80)

---

## 🚀 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 15, React 18, TypeScript, Tailwind CSS |
| **3D / Animation** | Three.js, React Three Fiber, Framer Motion, GSAP |
| **State** | Zustand (persisted) |
| **Backend** | FastAPI (Python 3.11+) |
| **Database** | Supabase (PostgreSQL + Realtime + Auth + Storage) |
| **AI** | Google Gemini 2.0 Flash |
| **ML** | scikit-learn, pandas, numpy (Random Forest, KNN, Linear Regression) |
| **Charts** | Recharts, Chart.js |
| **Payments** | Stripe (test mode), Razorpay (sandbox) |
| **Maps** | Mapbox, Google Maps API |
| **Notifications** | Firebase FCM (concept), Supabase Realtime |

---

## 📁 Project Structure

```
voyagex/
├── frontend/                    # Next.js 15 App
│   ├── src/
│   │   ├── app/                 # App Router pages
│   │   │   ├── page.tsx         # Landing page (3D globe, AI search)
│   │   │   ├── auth/            # Login / Signup + OAuth callback
│   │   │   ├── dashboard/       # User mission control + analytics
│   │   │   ├── planner/         # AI Trip Planner (4-step wizard)
│   │   │   ├── explore/         # Destination discovery + hidden gems
│   │   │   ├── social/          # Travel community + AI blog/captions
│   │   │   ├── safety/          # SOS system + AI safety ratings
│   │   │   ├── admin/           # Admin analytics command center
│   │   │   └── profile/         # User profile + journal + badges
│   │   ├── components/
│   │   │   ├── 3d/              # GlobeScene (Three.js), ParticleField
│   │   │   ├── ai/              # AIChatWidget (ARIA), AISearchBar, ItineraryDisplay
│   │   │   ├── layout/          # Navbar, Providers
│   │   │   └── ui/              # DestinationCard, WeatherWidget, QRTicket, Skeletons, etc.
│   │   ├── hooks/               # useAuth, useRealtime, useVoice, useGeolocation, etc.
│   │   ├── lib/                 # gemini.ts, supabase.ts, api.ts
│   │   ├── store/               # Zustand global store
│   │   └── types/               # TypeScript types
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.ts
│   ├── tsconfig.json
│   └── next.config.js
│
├── backend/                     # FastAPI Python App
│   ├── main.py                  # Entry point
│   ├── core/
│   │   └── config.py            # Pydantic settings
│   ├── app/
│   │   ├── api/routes/          # ai, ml, trips, social, safety, analytics, payments
│   │   ├── models/schemas.py    # Pydantic request/response models
│   │   ├── services/            # gemini_service.py, supabase_service.py
│   │   └── ml/engine.py         # ML models (Budget RF, Crowd RF, Rec KNN)
│   ├── requirements.txt
│   └── .env.example
│
└── supabase/
    └── migrations/
        ├── 001_complete_schema.sql   # 35 tables + RLS + indexes + triggers + seeds
        └── 002_realtime_policies.sql # Realtime + storage + functions
=======
# THE JOURNEY 🌍✈️

AI-Powered Travel Planning, Community & Safety Platform

## Overview

THE JOURNEY is an intelligent travel platform that helps users plan trips, discover destinations, interact with fellow travelers, manage travel memories, and stay safe while exploring the world.

The platform combines AI-powered itinerary generation, travel assistance, community engagement, safety reporting, and trip management into a single unified experience.

---

## Features

### 🤖 AI Travel Planner

* Personalized itinerary generation
* Destination-based trip planning
* Budget-aware recommendations
* Multi-day travel schedules
* Hotel and transport selection
* Trip review and booking workflow

### 🧠 ARIA AI Assistant

* Travel recommendations
* Destination guidance
* Travel Q&A
* Smart travel support

### 🌎 Explore Destinations

* Hidden Gems Discovery
* Mood-Based Destinations
* AI recommendations

### 👥 Community

* Share travel experiences
* Upload travel photos
* Community feed
* Follow travelers
* Comments, likes and bookmarks

### 📖 Travel Journal

* Personal travel memories
* Journal entries
* Trip reflections

### 🛡️ Safety Module

* Safety reporting
* Travel incident submission
* Safety insights

### 📊 Dashboard

* Trip overview
* Travel statistics
* Saved trips
* Activity tracking

### 🎨 Themes

* Dark Mode
* Light Mode
* Theme persistence

---

## Tech Stack

### Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS
* Framer Motion

### Backend

* FastAPI
* Python

### Database & Auth

* Supabase
* PostgreSQL
* Supabase Authentication
* Supabase Storage

### AI

* Google Gemini API

---

## Project Structure

```text
frontend/
backend/
supabase/
README.md

## ⚡ Quick Start

### 1. Clone & Setup

```bash
git clone https://github.com/yourorg/voyagex-ai.git
cd voyagex-ai
```

### 2. Supabase Setup

1. Create project at [supabase.com](https://supabase.com)
2. Run migrations in SQL Editor:
   - `supabase/migrations/001_complete_schema.sql`
   - `supabase/migrations/002_realtime_policies.sql`
3. Enable Google OAuth in Authentication → Providers
4. Create storage buckets: `avatars`, `trip-covers`, `social-media`

### 3. Frontend Setup

```bash
cd frontend
cp .env.example .env.local
# Fill in your keys in .env.local
=======
## Installation

### Clone Repository

```bash
git clone <repository-url>
cd the-journey
```

### Frontend

```bash
cd frontend
>>>>>>> e6ab69de7eac847f474259958a9cee736686dd12
npm install
npm run dev
```

<<<<<<< HEAD
Open [http://localhost:3000](http://localhost:3000)

### 4. Backend Setup

```bash
cd backend
cp .env.example .env
# Fill in your keys in .env
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API docs at [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 🔑 Required Environment Variables

### Frontend (`.env.local`)

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_GEMINI_API_KEY=your-gemini-key
NEXT_PUBLIC_MAPBOX_TOKEN=pk.your-mapbox-token  (optional)
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Backend (`.env`)

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
GEMINI_API_KEY=your-gemini-key
STRIPE_SECRET_KEY=sk_test_...  (optional)
=======
### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

---

## Environment Variables

### Frontend

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_GEMINI_API_KEY=
```

### Backend

```env
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
GEMINI_API_KEY=
>>>>>>> e6ab69de7eac847f474259958a9cee736686dd12
```

---

<<<<<<< HEAD
## 🧠 AI Features

| Feature | Implementation |
|---------|---------------|
| Trip Itinerary Generator | Gemini 2.0 Flash → structured JSON |
| ARIA Chat Assistant | Multi-turn Gemini conversation |
| Caption Generator | 5 Instagram captions per request |
| Travel Blog Writer | 600-800 word magazine-quality posts |
| Hidden Gems Discovery | 8 secret spots per destination |
| Packing List AI | Smart categorized packing with priorities |
| Mood-Based Recommendations | 6 AI-matched destinations per mood |
| Food Intelligence | 8 must-try dishes with local tips |
| Safety Analysis | Destination risk scores + scam alerts |
| Travel Summary | Cinematic memoir-style trip summaries |
| Translation | Real-time text translation via Gemini |

---

## 📊 ML Features

| Model | Algorithm | Purpose |
|-------|-----------|---------|
| Budget Predictor | Random Forest (1000 samples) | Trip cost estimation with confidence intervals |
| Crowd Predictor | Random Forest (800 samples) | Destination crowd level by date/time |
| Destination Recommender | KNN (30 destinations) | Interest-based matching |

All models use **synthetic training data** and train on startup — no GPU required.

---

## 🗺️ Pages Overview

| Route | Description |
|-------|-------------|
| `/` | Cinematic landing with interactive 3D globe |
| `/auth` | Email + Google OAuth login/signup + Demo mode |
| `/dashboard` | Mission control with XP, analytics, AI picks |
| `/planner` | 4-step AI trip wizard → full itinerary |
| `/explore` | Destination grid + mood AI + hidden gems |
| `/social` | Travel feed, AI blog/caption generator, leaderboard |
| `/safety` | SOS system, safety ratings, AI safety chat |
| `/admin` | Platform analytics dashboard |
| `/profile` | Travel history, badges, journal, DNA stats |

---

## 🔐 Role-Based Access

| Role | Access |
|------|--------|
| `tourist` | Full app access |
| `guide` | + Guide management tools |
| `hotel_owner` | + Hotel listing management |
| `admin` | + Admin dashboard + user management |
| `super_admin` | Full system access |

---

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd frontend
npx vercel --prod
```

### Backend (Railway / Render)
```bash
# Set environment variables in your hosting platform
# Start command:
uvicorn main:app --host 0.0.0.0 --port $PORT
```

---

## 📄 License

MIT © 2025 VoyageX AI Team

---

*Built with ❤️ for the future of intelligent travel*
=======
## Key Modules

* AI Planner
* ARIA Assistant
* Community Feed
* Safety Reports
* Travel Journal
* AI Memory
* Dashboard
* Admin Dashboard

---

## Future Enhancements

* Real-time notifications
* Live trip collaboration
* AI budget forecasting
* Smart travel alerts
* Multi-language support

---

## License

This project was developed as an AI-powered travel platform prototype and academic/hackathon project.

---

## Authors

Developed by Team The Brofessional
>>>>>>> e6ab69de7eac847f474259958a9cee736686dd12
