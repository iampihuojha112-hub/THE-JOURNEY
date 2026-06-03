from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from enum import Enum
from datetime import datetime


# ─── Enums ───────────────────────────────────────────────────────────────────

class UserRole(str, Enum):
    tourist = "tourist"
    guide = "guide"
    hotel_owner = "hotel_owner"
    admin = "admin"
    super_admin = "super_admin"

class TripStatus(str, Enum):
    draft = "draft"
    pending_payment = "pending_payment"
    confirmed = "confirmed"
    completed = "completed"
    cancelled = "cancelled"
    planned = "planned"
    active = "active"

class TravelType(str, Enum):
    luxury = "luxury"
    adventure = "adventure"
    family = "family"
    solo = "solo"
    romantic = "romantic"
    eco = "eco"
    cultural = "cultural"
    backpacker = "backpacker"

class AlertSeverity(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"
    critical = "critical"


# ─── AI Request Models ────────────────────────────────────────────────────────

class ItineraryRequest(BaseModel):
    destination: str = Field(..., min_length=2, max_length=200)
    duration: int = Field(..., ge=1, le=90)
    budget: float = Field(..., ge=0)
    currency: str = Field(default="USD", max_length=5)
    travel_type: TravelType = TravelType.adventure
    interests: List[str] = Field(default=[], max_length=20)
    group_type: str = Field(default="couple")
    mood: str = Field(default="excited")
    climate_preference: Optional[str] = None

class ChatMessage(BaseModel):
    role: str  # "user" | "assistant"
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    user_message: str
    language: Optional[str] = "en"

class CaptionRequest(BaseModel):
    location: str
    mood: str = "adventurous"
    style: Optional[str] = "instagram"

class BlogRequest(BaseModel):
    destination: str
    highlights: List[str] = []
    style: Optional[str] = "luxury_magazine"

class HiddenGemsRequest(BaseModel):
    destination: str
    category: Optional[str] = None

class PackingRequest(BaseModel):
    destination: str
    duration: int
    activities: List[str] = []
    travel_type: Optional[str] = "adventure"

class TranslateRequest(BaseModel):
    text: str
    target_language: str
    source_language: Optional[str] = "en"

class MoodRequest(BaseModel):
    mood: str
    budget: str = "moderate"
    duration: str = "1 week"
    user_interests: Optional[List[str]] = None

class FoodRequest(BaseModel):
    destination: str
    preferences: List[str] = []
    dietary: Optional[str] = None


# ─── Trip Models ──────────────────────────────────────────────────────────────

class TripCreate(BaseModel):
    title: str
    destination: str
    start_date: str
    end_date: str
    budget: float
    currency: str = "USD"
    travel_type: str = "adventure"
    cover_image: Optional[str] = None
    ai_generated: bool = False
    itinerary: Optional[Dict[str, Any]] = None
    hotel: Optional[Dict[str, Any]] = None
    transport: Optional[Dict[str, Any]] = None
    payment_status: Optional[str] = "pending"
    booking_status: Optional[str] = "draft"

class TripUpdate(BaseModel):
    title: Optional[str] = None
    status: Optional[str] = None
    cover_image: Optional[str] = None
    notes: Optional[str] = None
    itinerary: Optional[Dict[str, Any]] = None
    hotel: Optional[Dict[str, Any]] = None
    transport: Optional[Dict[str, Any]] = None
    payment_status: Optional[str] = None
    booking_status: Optional[str] = None
    start_date: Optional[str] = None
    end_date: Optional[str] = None

class TripResponse(BaseModel):
    id: str
    user_id: str
    title: str
    destination: str
    start_date: str
    end_date: str
    budget: float
    currency: str
    travel_type: str
    status: str
    ai_generated: bool
    itinerary: Optional[Dict[str, Any]] = None
    hotel: Optional[Dict[str, Any]] = None
    transport: Optional[Dict[str, Any]] = None
    payment_status: Optional[str] = None
    booking_status: Optional[str] = None
    created_at: str


# ─── Social Models ────────────────────────────────────────────────────────────

class PostCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=2000)
    location: Optional[str] = None
    images: List[str] = []
    travel_mood: Optional[str] = None
    tags: Optional[List[str]] = []

class CommentCreate(BaseModel):
    post_id: str
    content: str = Field(..., min_length=1, max_length=500)


# ─── Safety Models ───────────────────────────────────────────────────────────

class SOSRequest(BaseModel):
    user_id: str
    latitude: float
    longitude: float
    message: Optional[str] = None
    emergency_contacts: List[str] = []

class SafetyReportCreate(BaseModel):
    destination: str
    incident_type: str
    description: str
    severity: AlertSeverity
    latitude: Optional[float] = None
    longitude: Optional[float] = None


# ─── ML Models ───────────────────────────────────────────────────────────────

class BudgetPredictRequest(BaseModel):
    destination: str
    duration: int
    travel_type: str
    group_size: int = 1
    season: Optional[str] = None

class CrowdPredictRequest(BaseModel):
    destination: str
    date: str  # YYYY-MM-DD
    time_of_day: Optional[str] = "morning"

class RecommendRequest(BaseModel):
    user_interests: List[str]
    past_destinations: List[str] = []
    budget_range: str = "moderate"
    travel_type: str = "adventure"
    exclude: List[str] = []


# ─── Analytics Models ─────────────────────────────────────────────────────────

class AnalyticsEvent(BaseModel):
    event_type: str
    user_id: Optional[str] = None
    properties: Dict[str, Any] = {}
    timestamp: Optional[str] = None


# ─── Payment Models ──────────────────────────────────────────────────────────

class PaymentCreateRequest(BaseModel):
    amount: int  # in cents
    currency: str = "usd"
    description: str
    user_id: str
    plan: Optional[str] = None

class SubscriptionRequest(BaseModel):
    user_id: str
    plan: str  # "pro" | "elite" | "business"
    payment_method_id: str


# ─── Generic Response ─────────────────────────────────────────────────────────

class APIResponse(BaseModel):
    success: bool
    data: Optional[Any] = None
    error: Optional[str] = None
    message: Optional[str] = None
