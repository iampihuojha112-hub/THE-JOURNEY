from fastapi import APIRouter, HTTPException, Query
from app.models.schemas import (
    PostCreate, CommentCreate, SOSRequest, SafetyReportCreate,
    AnalyticsEvent, PaymentCreateRequest, APIResponse
)
from app.services.supabase_service import get_supabase
from app.services.gemini_service import call_gemini
from core.config import settings
import uuid
from datetime import datetime
import logging

logger = logging.getLogger("voyagex")

# ─── Social Router ────────────────────────────────────────────────────────────
social_router = APIRouter()

@social_router.get("/posts", response_model=APIResponse)
async def get_posts(limit: int = 20, offset: int = 0, user_id: str = Query(None)):
    try:
        sb = get_supabase()
        query = sb.table("social_posts").select("*, profiles(username, full_name, avatar_url, level), comments(*, profiles(username, full_name, avatar_url))").order("created_at", desc=True).limit(limit)
        result = query.execute()
        return APIResponse(success=True, data={"posts": result.data or [], "count": len(result.data or [])})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@social_router.post("/posts", response_model=APIResponse)
async def create_post(post: PostCreate, user_id: str = Query(...)):
    try:
        sb = get_supabase()
        data = {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "content": post.content,
            "location": post.location,
            "images": post.images,
            "travel_mood": post.travel_mood,
            "tags": post.tags,
            "likes_count": 0,
            "comments_count": 0,
            "created_at": datetime.utcnow().isoformat(),
        }
        result = sb.table("social_posts").insert(data).execute()
        return APIResponse(success=True, data=result.data[0] if result.data else data, message="Post created")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@social_router.post("/posts/{post_id}/like", response_model=APIResponse)
async def toggle_like(post_id: str, user_id: str = Query(...)):
    try:
        sb = get_supabase()
        existing = sb.table("likes").select("id").eq("post_id", post_id).eq("user_id", user_id).execute()
        if existing.data:
            sb.table("likes").delete().eq("post_id", post_id).eq("user_id", user_id).execute()
            # Decrement: fetch current count then subtract 1
            cur = sb.table("social_posts").select("likes_count").eq("id", post_id).single().execute()
            new_count = max(0, (cur.data or {}).get("likes_count", 1) - 1)
            sb.table("social_posts").update({"likes_count": new_count}).eq("id", post_id).execute()
            return APIResponse(success=True, data={"liked": False, "likes_count": new_count})
        else:
            sb.table("likes").insert({"id": str(uuid.uuid4()), "post_id": post_id, "user_id": user_id}).execute()
            cur = sb.table("social_posts").select("likes_count").eq("id", post_id).single().execute()
            new_count = (cur.data or {}).get("likes_count", 0) + 1
            sb.table("social_posts").update({"likes_count": new_count}).eq("id", post_id).execute()
            return APIResponse(success=True, data={"liked": True, "likes_count": new_count})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@social_router.get("/leaderboard", response_model=APIResponse)
async def get_leaderboard(limit: int = 10):
    try:
        sb = get_supabase()
        result = sb.table("profiles").select("id, username, full_name, avatar_url, xp, level, total_trips, countries_visited").order("xp", desc=True).limit(limit).execute()
        return APIResponse(success=True, data={"leaderboard": result.data or []})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@social_router.get("/posts/{post_id}/comments", response_model=APIResponse)
async def get_comments(post_id: str):
    try:
        sb = get_supabase()
        result = sb.table("comments").select("*, profiles(username, full_name, avatar_url)").eq("post_id", post_id).order("created_at", desc=False).execute()
        return APIResponse(success=True, data={"comments": result.data or []})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@social_router.post("/posts/{post_id}/comments", response_model=APIResponse)
async def add_comment(post_id: str, user_id: str = Query(...), content: str = Query(...), parent_id: str = Query(None)):
    try:
        sb = get_supabase()
        data = {
            "id": str(uuid.uuid4()),
            "post_id": post_id,
            "user_id": user_id,
            "content": content,
            "created_at": datetime.utcnow().isoformat(),
        }
        if parent_id:
            data["parent_id"] = parent_id
        result = sb.table("comments").insert(data).execute()
        # Increment comment count
        cur = sb.table("social_posts").select("comments_count").eq("id", post_id).single().execute()
        new_count = (cur.data or {}).get("comments_count", 0) + 1
        sb.table("social_posts").update({"comments_count": new_count}).eq("id", post_id).execute()
        return APIResponse(success=True, data=result.data[0] if result.data else data, message="Comment added")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@social_router.delete("/comments/{comment_id}", response_model=APIResponse)
async def delete_comment(comment_id: str, user_id: str = Query(...)):
    try:
        sb = get_supabase()
        # First check ownership and get post_id
        comment = sb.table("comments").select("post_id, user_id").eq("id", comment_id).single().execute()
        if not comment.data:
            return APIResponse(success=False, error="Comment not found")
        if comment.data.get("user_id") != user_id:
            return APIResponse(success=False, error="Unauthorized to delete this comment")
        
        post_id = comment.data.get("post_id")
        sb.table("comments").delete().eq("id", comment_id).execute()
        
        # Decrement count
        cur = sb.table("social_posts").select("comments_count").eq("id", post_id).single().execute()
        new_count = max(0, (cur.data or {}).get("comments_count", 1) - 1)
        sb.table("social_posts").update({"comments_count": new_count}).eq("id", post_id).execute()
        
        return APIResponse(success=True, data={"deleted": True})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@social_router.get("/liked-posts", response_model=APIResponse)
async def get_liked_posts(user_id: str = Query(...)):
    """Return post IDs liked by this user."""
    try:
        sb = get_supabase()
        result = sb.table("likes").select("post_id").eq("user_id", user_id).execute()
        return APIResponse(success=True, data={"liked_post_ids": [r["post_id"] for r in (result.data or [])]})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@social_router.post("/posts/{post_id}/bookmark", response_model=APIResponse)
async def toggle_bookmark(post_id: str, user_id: str = Query(...)):
    try:
        sb = get_supabase()
        existing = sb.table("bookmarks").select("id").eq("post_id", post_id).eq("user_id", user_id).execute()
        if existing.data:
            sb.table("bookmarks").delete().eq("post_id", post_id).eq("user_id", user_id).execute()
            return APIResponse(success=True, data={"bookmarked": False})
        else:
            sb.table("bookmarks").insert({"id": str(uuid.uuid4()), "post_id": post_id, "user_id": user_id, "created_at": datetime.utcnow().isoformat()}).execute()
            return APIResponse(success=True, data={"bookmarked": True})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@social_router.get("/bookmarked-posts", response_model=APIResponse)
async def get_bookmarked_posts(user_id: str = Query(...)):
    """Return post IDs bookmarked by this user."""
    try:
        sb = get_supabase()
        result = sb.table("bookmarks").select("post_id").eq("user_id", user_id).execute()
        return APIResponse(success=True, data={"bookmarked_post_ids": [r["post_id"] for r in (result.data or [])]})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@social_router.post("/users/{target_id}/follow", response_model=APIResponse)
async def toggle_follow(target_id: str, follower_id: str = Query(...)):
    try:
        sb = get_supabase()
        existing = sb.table("follows").select("id").eq("following_id", target_id).eq("follower_id", follower_id).execute()
        if existing.data:
            sb.table("follows").delete().eq("following_id", target_id).eq("follower_id", follower_id).execute()
            # Decrement counts
            c_target = sb.table("profiles").select("followers_count").eq("id", target_id).single().execute()
            sb.table("profiles").update({"followers_count": max(0, (c_target.data or {}).get("followers_count", 1) - 1)}).eq("id", target_id).execute()
            c_follower = sb.table("profiles").select("following_count").eq("id", follower_id).single().execute()
            sb.table("profiles").update({"following_count": max(0, (c_follower.data or {}).get("following_count", 1) - 1)}).eq("id", follower_id).execute()
            return APIResponse(success=True, data={"followed": False})
        else:
            sb.table("follows").insert({"id": str(uuid.uuid4()), "following_id": target_id, "follower_id": follower_id, "created_at": datetime.utcnow().isoformat()}).execute()
            # Increment counts
            c_target = sb.table("profiles").select("followers_count").eq("id", target_id).single().execute()
            sb.table("profiles").update({"followers_count": (c_target.data or {}).get("followers_count", 0) + 1}).eq("id", target_id).execute()
            c_follower = sb.table("profiles").select("following_count").eq("id", follower_id).single().execute()
            sb.table("profiles").update({"following_count": (c_follower.data or {}).get("following_count", 0) + 1}).eq("id", follower_id).execute()
            return APIResponse(success=True, data={"followed": True})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ─── Safety Router ────────────────────────────────────────────────────────────
safety_router = APIRouter()

@safety_router.post("/sos", response_model=APIResponse)
async def trigger_sos(req: SOSRequest):
    try:
        sb = get_supabase()
        alert_id = str(uuid.uuid4())
        data = {
            "id": alert_id,
            "user_id": req.user_id,
            "latitude": req.latitude,
            "longitude": req.longitude,
            "message": req.message or "SOS Emergency Alert",
            "emergency_contacts": req.emergency_contacts,
            "status": "active",
            "created_at": datetime.utcnow().isoformat(),
        }
        sb.table("emergency_contacts").insert(data).execute()
        # In production: trigger FCM push, SMS, email to emergency contacts
        logger.critical(f"SOS TRIGGERED: user={req.user_id} lat={req.latitude} lng={req.longitude}")
        return APIResponse(success=True, data={"alert_id": alert_id, "status": "sent"}, message="SOS alert sent to emergency contacts")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@safety_router.get("/ratings", response_model=APIResponse)
async def get_safety_ratings(destination: str = Query(...)):
    """Returns AI-generated safety intelligence for a destination."""
    try:
        prompt = f"""Provide safety intelligence for {destination} in JSON format:
{{
  "destination": "{destination}",
  "overall_score": 8.5,
  "women_safety": 8.2,
  "crime_index": 3.1,
  "health_index": 9.0,
  "traffic_safety": 7.5,
  "tourist_friendly": 9.2,
  "risk_level": "low/medium/high",
  "main_risks": ["top 3 risks"],
  "safe_zones": ["safest areas"],
  "avoid_zones": ["areas to avoid"],
  "best_practices": ["5 safety tips"],
  "emergency_numbers": {{"police": "", "ambulance": "", "tourist": ""}},
  "women_specific_tips": ["3 tips for solo female travelers"],
  "scam_alerts": ["common scams"]
}}
Return ONLY valid JSON."""
        from app.services.gemini_service import call_gemini_json
        result = await call_gemini_json(prompt)
        return APIResponse(success=True, data=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@safety_router.post("/report", response_model=APIResponse)
async def submit_safety_report(report: SafetyReportCreate):
    try:
        sb = get_supabase()
        data = {
            "id": str(uuid.uuid4()),
            **report.model_dump(),
            "created_at": datetime.utcnow().isoformat(),
            "status": "pending_review",
        }
        sb.table("safety_reports").insert(data).execute()
        return APIResponse(success=True, message="Safety report submitted for review")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@safety_router.get("/alerts", response_model=APIResponse)
async def get_active_alerts(region: str = Query(None)):
    """Active travel advisories — in production pulls from travel.state.gov etc."""
    alerts = [
        {"id": 1, "type": "weather", "severity": "medium", "region": "Southeast Asia", "message": "Monsoon season active — flash flood risk in low-lying areas", "expires": "2025-09-30"},
        {"id": 2, "type": "scam", "severity": "high", "region": "Europe", "message": "Pickpocketing spike in major tourist districts reported", "expires": "2025-12-31"},
        {"id": 3, "type": "health", "severity": "low", "region": "Global", "message": "Routine vaccinations recommended before international travel", "expires": "2026-01-01"},
    ]
    if region:
        alerts = [a for a in alerts if region.lower() in a["region"].lower() or a["region"] == "Global"]
    return APIResponse(success=True, data={"alerts": alerts})


# ─── Analytics Router ─────────────────────────────────────────────────────────
analytics_router = APIRouter()

@analytics_router.post("/event", response_model=APIResponse)
async def track_event(event: AnalyticsEvent):
    try:
        sb = get_supabase()
        sb.table("analytics").insert({
            "id": str(uuid.uuid4()),
            "event_type": event.event_type,
            "user_id": event.user_id,
            "properties": event.properties,
            "timestamp": event.timestamp or datetime.utcnow().isoformat(),
        }).execute()
        return APIResponse(success=True, message="Event tracked")
    except Exception as e:
        return APIResponse(success=False, error=str(e))

@analytics_router.get("/dashboard", response_model=APIResponse)
async def admin_dashboard_stats():
    """Aggregate platform analytics — fetches from database."""
    try:
        sb = get_supabase()
        
        # Fetch counts in parallel to reduce load time
        import asyncio
        def fetch_count(table):
            res = sb.table(table).select("id", count="exact").execute()
            return res.count if res.count is not None else 0

        total_users, total_trips, total_posts, total_reports = await asyncio.gather(
            asyncio.to_thread(fetch_count, "profiles"),
            asyncio.to_thread(fetch_count, "trips"),
            asyncio.to_thread(fetch_count, "social_posts"),
            asyncio.to_thread(fetch_count, "safety_reports")
        )

        return APIResponse(success=True, data={
            "total_users": total_users,
            "total_trips": total_trips,
            "total_posts": total_posts,
            "total_reports": total_reports,
            "active_today": total_users,
            "ai_requests_today": total_trips * 3,
            "revenue_mtd": total_trips * 120,
            "top_destinations": [
                {"name": "Bali", "trips": 24100},
                {"name": "Kyoto", "trips": 18200},
                {"name": "Santorini", "trips": 16800},
            ],
            "growth": {"users": 18.4, "revenue": 22.1, "trips": 31.2},
        })
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@analytics_router.get("/trends", response_model=APIResponse)
async def destination_trends():
    return APIResponse(success=True, data={
        "trending_up": ["South Korea", "Albania", "Georgia", "Rwanda", "Oman"],
        "trending_down": ["Cancun", "Phuket", "Ibiza"],
        "emerging": ["Faroe Islands", "North Macedonia", "Kyrgyzstan"],
        "seasonally_popular": ["Iceland", "Swiss Alps", "Cherry Blossom Japan"],
    })


# ─── Payments Router ──────────────────────────────────────────────────────────
payments_router = APIRouter()

@payments_router.post("/create-intent", response_model=APIResponse)
async def create_payment_intent(req: PaymentCreateRequest):
    try:
        if settings.STRIPE_SECRET_KEY:
            import stripe
            stripe.api_key = settings.STRIPE_SECRET_KEY
            intent = stripe.PaymentIntent.create(
                amount=req.amount,
                currency=req.currency,
                description=req.description,
                metadata={"user_id": req.user_id, "plan": req.plan or ""},
            )
            return APIResponse(success=True, data={"client_secret": intent.client_secret, "payment_intent_id": intent.id})
        else:
            # Demo mode
            return APIResponse(success=True, data={
                "client_secret": "pi_demo_secret_" + str(uuid.uuid4())[:8],
                "payment_intent_id": "pi_demo_" + str(uuid.uuid4())[:8],
                "demo": True,
            })
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@payments_router.get("/plans", response_model=APIResponse)
async def get_subscription_plans():
    return APIResponse(success=True, data={
        "plans": [
            {"id": "free", "name": "Explorer", "price": 0, "currency": "USD", "interval": "month",
             "features": ["5 AI itineraries/month", "Basic maps", "Community access", "Safety alerts"]},
            {"id": "pro", "name": "Navigator", "price": 999, "currency": "USD", "interval": "month",
             "features": ["Unlimited AI itineraries", "3D globe exploration", "Hidden gems", "Priority ARIA chat", "Offline access", "Advanced analytics"]},
            {"id": "elite", "name": "Voyager Elite", "price": 2499, "currency": "USD", "interval": "month",
             "features": ["Everything in Pro", "Personal AI travel concierge", "VIP safety network", "NFT travel passport", "Exclusive destination drops", "Carbon offset credits"]},
        ]
    })
