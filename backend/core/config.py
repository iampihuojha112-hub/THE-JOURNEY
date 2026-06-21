from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    ENVIRONMENT: str = "development"
    DEBUG: bool = True

    # Supabase
    SUPABASE_URL: str = ""
    SUPABASE_SERVICE_KEY: str = ""

    # AI
    GEMINI_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    GROQ_API_KEY: str = ""

    # Payments
    STRIPE_SECRET_KEY: str = ""
    RAZORPAY_KEY_ID: str = ""
    RAZORPAY_KEY_SECRET: str = ""

    # JWT
    JWT_SECRET: str = "voyagex-super-secret-jwt-key-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # CORS
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:3001",
        "https://voyagex.ai",
        "https://www.voyagex.ai",
    ]

    # Maps
    GOOGLE_MAPS_API_KEY: str = ""
    MAPBOX_TOKEN: str = ""

    # Weather
    OPENWEATHER_API_KEY: str = ""

    # Unsplash
    UNSPLASH_ACCESS_KEY: str = ""

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
