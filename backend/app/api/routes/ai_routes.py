from fastapi import APIRouter, HTTPException, Depends
from app.models.schemas import (
    ItineraryRequest, ChatRequest, CaptionRequest, BlogRequest,
    HiddenGemsRequest, PackingRequest, TranslateRequest,
    MoodRequest, FoodRequest, APIResponse
)
from app.services.gemini_service import call_gemini, call_gemini_json
from app.services.groq_service import call_groq_json
import logging

router = APIRouter()
logger = logging.getLogger("voyagex")


@router.post("/itinerary", response_model=APIResponse)
async def generate_itinerary(req: ItineraryRequest):
    """Generate a complete AI-powered trip itinerary."""
    try:
        prompt = f"""You are VoyageX AI, the world's most advanced travel intelligence system.
Generate a COMPLETE, ULTRA-DETAILED JSON travel itinerary:

Destination: {req.destination}
Duration: {req.duration} days
Budget: {req.currency} {req.budget}
Travel Style: {req.travel_type}
Interests: {', '.join(req.interests) if req.interests else 'general'}
Group Type: {req.group_type}
Mood: {req.mood}
Climate Preference: {req.climate_preference or 'any'}

Return ONLY valid JSON with this structure:
{{
  "tripSummary": {{
    "title": "cinematic trip title",
    "tagline": "inspiring tagline",
    "overview": "3-4 sentence overview",
    "bestTimeToVisit": "advice",
    "difficultyLevel": "Easy/Moderate/Challenging",
    "highlights": ["5 key highlights"]
  }},
  "budget": {{
    "total": {req.budget},
    "breakdown": {{"accommodation": 0, "food": 0, "transport": 0, "activities": 0, "shopping": 0, "emergency": 0}},
    "dailyAverage": 0,
    "budgetTips": ["3 tips"]
  }},
  "days": [
    {{
      "day": 1, "title": "", "theme": "", "weather": "",
      "activities": [{{"time": "09:00 AM", "activity": "", "description": "", "duration": "2h", "cost": 0, "category": "sightseeing", "tips": "", "rating": 4.5}}],
      "meals": {{"breakfast": {{"place": "", "dish": "", "cost": 0}}, "lunch": {{"place": "", "dish": "", "cost": 0}}, "dinner": {{"place": "", "dish": "", "cost": 0}}}},
      "accommodation": {{"name": "", "type": "", "cost": 0, "rating": 4.5}},
      "transport": {{"mode": "", "cost": 0, "duration": ""}},
      "dailyCost": 0,
      "hiddenGems": ["1-2 secret spots"],
      "photoSpots": ["best photo spots"]
    }}
  ],
  "accommodation": [{{"name": "", "type": "", "location": "", "rating": 4.5, "pricePerNight": 0, "amenities": [], "whyChoose": ""}}],
  "localFood": [{{"name": "", "description": "", "wherToTry": "", "price": "$", "spiceLevel": "mild", "vegetarian": false, "mustTry": true, "localTip": ""}}],
  "packingList": {{"essentials": [], "clothing": [], "electronics": [], "documents": [], "healthSafety": []}},
  "safetyTips": ["5 tips"],
  "emergencyNumbers": {{"police": "", "ambulance": "", "tourist helpline": ""}},
  "sustainabilityTips": ["3 eco tips"],
  "aiInsights": "personalized AI recommendation paragraph"
}}"""

        result = await call_groq_json(prompt)
        return APIResponse(success=True, data=result)
    except Exception as e:
        logger.error(f"Itinerary generation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/chat", response_model=APIResponse)
async def chat_with_aria(req: ChatRequest):
    """Chat with ARIA — VoyageX AI travel assistant."""
    try:
        system = """You are ARIA (Advanced Realtime Intelligence Assistant), VoyageX AI's elite travel companion.
You are warm, enthusiastic, knowledgeable about every destination on Earth.
Provide specific local tips, hidden gems, safety advice, cultural insights.
Format responses with emojis. Be concise yet insightful.
Always end with a proactive follow-up question or suggestion."""

        history_text = "\n".join([
            f"{'User' if m.role == 'user' else 'ARIA'}: {m.content}"
            for m in req.messages[-8:]
        ])
        full_prompt = f"{history_text}\nUser: {req.user_message}" if history_text else req.user_message

        response = await call_gemini(full_prompt, system)
        return APIResponse(success=True, data={"response": response, "role": "assistant"})
    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/caption", response_model=APIResponse)
async def generate_caption(req: CaptionRequest):
    try:
        prompt = f"""Generate 5 creative, Instagram-worthy travel captions for {req.location} with a {req.mood} mood.
Each caption should:
- Be unique and poetic with 3-5 relevant emojis
- Mix inspirational and witty styles
- Include location-specific references
- Be highly shareable and engaging
Format as numbered list 1. 2. 3. 4. 5."""
        response = await call_gemini(prompt)
        return APIResponse(success=True, data={"captions": response})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/blog", response_model=APIResponse)
async def generate_blog(req: BlogRequest):
    try:
        highlights_text = ", ".join(req.highlights) if req.highlights else "local culture, food, and scenery"
        prompt = f"""Write a breathtaking, cinematic travel blog post about {req.destination}.
Highlights to cover: {highlights_text}.
Style: {req.style}.

Requirements:
- 600-800 words, first-person immersive style
- Include sensory details (sights, sounds, smells, tastes)
- Mention specific local experiences and hidden gems
- Include practical tips woven naturally into the narrative
- Use markdown formatting with ## headers and **emphasis**
- Feel like a luxury travel magazine piece
- End with an inspiring call-to-action"""
        response = await call_gemini(prompt)
        return APIResponse(success=True, data={"blog": response})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/hidden-gems", response_model=APIResponse)
async def discover_hidden_gems(req: HiddenGemsRequest):
    try:
        cat_filter = f"Focus on {req.category} gems." if req.category else ""
        prompt = f"""Discover 8 extraordinary hidden gems and secret spots in {req.destination} that most tourists never find.
{cat_filter}
Return ONLY valid JSON:
{{
  "gems": [
    {{
      "name": "", "type": "cafe/viewpoint/market/beach/neighborhood",
      "description": "vivid 2-3 sentence description",
      "whySecret": "why undiscovered",
      "bestTime": "when to visit",
      "howToGet": "directions",
      "insiderTip": "local secret",
      "rating": 4.8,
      "category": "nature/food/culture/adventure"
    }}
  ]
}}"""
        result = await call_gemini_json(prompt)
        return APIResponse(success=True, data=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/packing", response_model=APIResponse)
async def generate_packing_list(req: PackingRequest):
    try:
        prompt = f"""Generate a comprehensive AI-optimized packing list:
Destination: {req.destination}
Duration: {req.duration} days
Activities: {', '.join(req.activities) if req.activities else 'general tourism'}
Travel Type: {req.travel_type}

Return ONLY valid JSON:
{{
  "packingScore": 95,
  "categories": [
    {{
      "name": "category",
      "icon": "emoji",
      "items": [{{"item": "", "quantity": 1, "priority": "essential/recommended/optional", "tip": ""}}]
    }}
  ],
  "weightEstimate": "8-12 kg",
  "bagRecommendation": "bag type",
  "smartTips": ["3 optimization tips"]
}}"""
        result = await call_gemini_json(prompt)
        return APIResponse(success=True, data=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/translate", response_model=APIResponse)
async def translate_text(req: TranslateRequest):
    try:
        prompt = f"Translate the following text to {req.target_language}. Return ONLY the translated text:\n\n{req.text}"
        response = await call_gemini(prompt, temperature=0.3)
        return APIResponse(success=True, data={"translated": response, "target_language": req.target_language})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/mood-destinations", response_model=APIResponse)
async def mood_destinations(req: MoodRequest):
    try:
        interests_text = ", ".join(req.user_interests) if req.user_interests else "general travel"
        prompt = f"""Recommend 6 perfect travel destinations for someone feeling {req.mood}.
Budget: {req.budget}, Duration: {req.duration}, Interests: {interests_text}

Return ONLY valid JSON:
{{
  "destinations": [
    {{
      "name": "", "country": "", "tagline": "",
      "matchScore": 95,
      "whyPerfect": "why this matches the mood",
      "bestFor": ["experiences"],
      "estimatedCost": "$1500-2500",
      "bestSeason": "spring",
      "vibeKeywords": ["keyword1", "keyword2", "keyword3"],
      "travelType": "adventure/luxury/cultural"
    }}
  ]
}}"""
        result = await call_gemini_json(prompt)
        return APIResponse(success=True, data=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/food", response_model=APIResponse)
async def food_recommendations(req: FoodRequest):
    try:
        prefs = ", ".join(req.preferences) if req.preferences else "local cuisine"
        prompt = f"""Recommend top 8 must-try food experiences in {req.destination} for someone who likes: {prefs}.
Dietary note: {req.dietary or 'none'}.

Return ONLY valid JSON:
{{
  "foods": [
    {{
      "name": "", "type": "street food/restaurant/market",
      "description": "vivid description",
      "ingredients": ["key ingredients"],
      "price": "$",
      "spiceLevel": "mild/medium/hot",
      "vegetarian": false,
      "bestPlace": "where to find it",
      "mustTry": true,
      "localTip": "insider advice"
    }}
  ]
}}"""
        result = await call_gemini_json(prompt)
        return APIResponse(success=True, data=result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/travel-summary", response_model=APIResponse)
async def travel_summary(trip_data: dict):
    try:
        prompt = f"""Generate a beautiful, cinematic AI travel memory summary for this trip:
{trip_data}

Write a 200-word poetic summary capturing the essence of the journey.
Include emotional highlights, key memories, and an inspiring closing thought.
Feel like a professional travel memoir excerpt."""
        response = await call_gemini(prompt)
        return APIResponse(success=True, data={"summary": response})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
