from fastapi import APIRouter, HTTPException, Query
from app.models.schemas import TripCreate, TripUpdate, APIResponse
from app.services.supabase_service import get_supabase
import uuid
from datetime import datetime
import logging

router = APIRouter()
logger = logging.getLogger("voyagex")


@router.get("/", response_model=APIResponse)
async def get_trips(user_id: str = Query(...), limit: int = 20, offset: int = 0):
    try:
        sb = get_supabase()
        result = (sb.table("trips")
                  .select("*")
                  .eq("user_id", user_id)
                  .order("created_at", desc=True)
                  .limit(limit)
                  .execute())
        return APIResponse(success=True, data={"trips": result.data or [], "count": len(result.data or [])})
    except Exception as e:
        logger.error(f"Get trips error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/", response_model=APIResponse)
async def create_trip(trip: TripCreate, user_id: str = Query(...)):
    try:
        sb = get_supabase()
        data = {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "title": trip.title,
            "destination": trip.destination,
            "start_date": trip.start_date,
            "end_date": trip.end_date,
            "budget": trip.budget,
            "currency": trip.currency,
            "travel_type": trip.travel_type,
            "status": trip.booking_status if trip.booking_status else "draft",
            "cover_image": trip.cover_image,
            "ai_generated": trip.ai_generated,
            "itinerary": trip.itinerary,
            "hotel": trip.hotel,
            "transport": trip.transport,
            "payment_status": trip.payment_status if trip.payment_status else "pending",
            "booking_status": trip.booking_status if trip.booking_status else "draft",
            "created_at": datetime.utcnow().isoformat(),
        }
        result = sb.table("trips").insert(data).execute()
        return APIResponse(success=True, data=result.data[0] if result.data else data, message="Trip created")
    except Exception as e:
        logger.error(f"Create trip error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{trip_id}", response_model=APIResponse)
async def get_trip(trip_id: str):
    try:
        sb = get_supabase()
        result = sb.table("trips").select("*").eq("id", trip_id).single().execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Trip not found")
        return APIResponse(success=True, data=result.data)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/{trip_id}", response_model=APIResponse)
async def update_trip(trip_id: str, update: TripUpdate):
    try:
        sb = get_supabase()
        payload = {k: v for k, v in update.model_dump().items() if v is not None}
        if not payload:
            raise HTTPException(status_code=400, detail="No fields to update")
        result = sb.table("trips").update(payload).eq("id", trip_id).execute()
        return APIResponse(success=True, data=result.data[0] if result.data else {}, message="Trip updated")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{trip_id}", response_model=APIResponse)
async def delete_trip(trip_id: str):
    try:
        sb = get_supabase()
        sb.table("trips").delete().eq("id", trip_id).execute()
        return APIResponse(success=True, message="Trip deleted")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{trip_id}/duplicate", response_model=APIResponse)
async def duplicate_trip(trip_id: str):
    try:
        sb = get_supabase()
        result = sb.table("trips").select("*").eq("id", trip_id).single().execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Trip not found")
        new_trip = result.data.copy()
        new_trip.pop("id", None)
        new_trip.pop("created_at", None)
        new_trip["id"] = str(uuid.uuid4())
        new_trip["title"] = f"Copy of {new_trip.get('title', 'Trip')}"
        new_trip["created_at"] = datetime.utcnow().isoformat()
        insert_res = sb.table("trips").insert(new_trip).execute()
        return APIResponse(success=True, data=insert_res.data[0] if insert_res.data else new_trip, message="Trip duplicated")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/stats/{user_id}", response_model=APIResponse)
async def get_trip_stats(user_id: str):
    """Aggregate trip stats for dashboard."""
    try:
        sb = get_supabase()
        result = sb.table("trips").select("*").eq("user_id", user_id).execute()
        trips = result.data or []

        total = len(trips)
        completed = sum(1 for t in trips if t.get("status") == "completed")
        upcoming = sum(1 for t in trips if t.get("status") in ["planned", "active"])
        total_spent = sum(t.get("budget", 0) for t in trips if t.get("status") == "completed")
        destinations = list({t.get("destination", "") for t in trips})

        return APIResponse(success=True, data={
            "total_trips": total,
            "completed": completed,
            "upcoming": upcoming,
            "total_spent": round(total_spent, 2),
            "destinations_count": len(destinations),
            "destinations": destinations[:10],
        })
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
