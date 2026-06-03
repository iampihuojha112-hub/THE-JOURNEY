from fastapi import APIRouter, HTTPException
from app.models.schemas import BudgetPredictRequest, CrowdPredictRequest, RecommendRequest, APIResponse
from app.ml.engine import get_ml_engine
import logging

router = APIRouter()
logger = logging.getLogger("voyagex")


@router.post("/predict-budget", response_model=APIResponse)
async def predict_budget(req: BudgetPredictRequest):
    """ML-powered budget prediction using Random Forest."""
    try:
        engine = get_ml_engine()
        result = engine.predict_budget(
            destination=req.destination,
            duration=req.duration,
            travel_type=req.travel_type,
            group_size=req.group_size,
            season=req.season or "summer",
        )
        return APIResponse(success=True, data=result)
    except Exception as e:
        logger.error(f"Budget prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/predict-crowd", response_model=APIResponse)
async def predict_crowd(req: CrowdPredictRequest):
    """ML-powered crowd level prediction for destination + date."""
    try:
        engine = get_ml_engine()
        result = engine.predict_crowd(
            destination=req.destination,
            date=req.date,
            time_of_day=req.time_of_day or "morning",
        )
        return APIResponse(success=True, data=result)
    except Exception as e:
        logger.error(f"Crowd prediction error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/recommend", response_model=APIResponse)
async def recommend_destinations(req: RecommendRequest):
    """KNN-based destination recommendation scoring."""
    try:
        engine = get_ml_engine()
        results = engine.recommend_destinations(
            interests=req.user_interests,
            budget_range=req.budget_range,
            travel_type=req.travel_type,
            exclude=req.exclude,
        )
        return APIResponse(success=True, data={"recommendations": results, "count": len(results)})
    except Exception as e:
        logger.error(f"Recommendation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/model-status", response_model=APIResponse)
async def model_status():
    """Check ML model health."""
    engine = get_ml_engine()
    return APIResponse(success=True, data={
        "trained": engine._trained,
        "models": {
            "budget": "RandomForest (1000 samples)",
            "crowd": "RandomForest (800 samples)",
            "recommendations": "KNN (30 destinations)",
        },
        "features": ["travel_type", "region", "duration", "group_size", "month", "day", "time_of_day"],
    })
