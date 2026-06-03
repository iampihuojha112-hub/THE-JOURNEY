from app.api.routes.ai_routes import router as ai_router
from app.api.routes.ml_routes import router as ml_router
from app.api.routes.trips_routes import router as trips_router
from app.api.routes.other_routes import (
    social_router,
    safety_router,
    analytics_router,
    payments_router,
)

__all__ = [
    "ai_router", "ml_router", "trips_router",
    "social_router", "safety_router", "analytics_router", "payments_router",
]
