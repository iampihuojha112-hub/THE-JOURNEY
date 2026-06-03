from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from contextlib import asynccontextmanager
import logging

from app.api.routes import ai_router, trips_router, ml_router, social_router, safety_router, analytics_router, payments_router
from core.config import settings

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("voyagex")

limiter = Limiter(key_func=get_remote_address)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("🚀 VoyageX AI Backend starting...")
    logger.info(f"   Environment: {settings.ENVIRONMENT}")
    logger.info(f"   AI: {'Gemini' if settings.GEMINI_API_KEY else 'NOT CONFIGURED'}")
    yield
    logger.info("VoyageX Backend shutting down...")

app = FastAPI(
    title="VoyageX AI — Backend Intelligence Engine",
    description="Next-generation AI-powered tourism platform API",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(ai_router, prefix="/api/v1/ai", tags=["AI"])
app.include_router(trips_router, prefix="/api/v1/trips", tags=["Trips"])
app.include_router(ml_router, prefix="/api/v1/ml", tags=["ML"])
app.include_router(social_router, prefix="/api/v1/social", tags=["Social"])
app.include_router(safety_router, prefix="/api/v1/safety", tags=["Safety"])
app.include_router(analytics_router, prefix="/api/v1/analytics", tags=["Analytics"])
app.include_router(payments_router, prefix="/api/v1/payments", tags=["Payments"])

@app.get("/")
async def root():
    return {
        "service": "VoyageX AI Backend",
        "version": "2.0.0",
        "status": "operational",
        "ai": "Gemini 2.0 Flash",
        "ml": "scikit-learn",
        "docs": "/docs",
    }

@app.get("/health")
async def health():
    return {"status": "healthy", "service": "voyagex-api"}
