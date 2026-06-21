import httpx
import json
import logging
from core.config import settings

logger = logging.getLogger("voyagex")

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

async def call_groq_json(prompt: str) -> dict:
    if not settings.GROQ_API_KEY:
        logger.error("GROQ_API_KEY is not set.")
        return {"error": "AI service not configured. Please set GROQ_API_KEY in environment."}

    headers = {
        "Authorization": f"Bearer {settings.GROQ_API_KEY}",
        "Content-Type": "application/json"
    }
    
    # We use a Groq supported model, llama-3.3-70b-versatile is excellent for JSON generation
    body = {
        "model": "llama-3.3-70b-versatile",
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "response_format": {"type": "json_object"},
        "temperature": 0.7,
        "max_tokens": 4000
    }

    async with httpx.AsyncClient(timeout=60.0) as client:
        try:
            resp = await client.post(GROQ_URL, json=body, headers=headers)
            resp.raise_for_status()
            data = resp.json()
            content = data["choices"][0]["message"]["content"]
            return json.loads(content)
        except httpx.HTTPStatusError as e:
            logger.error(f"Groq API HTTP error: {e.response.text}")
            return {"error": "Failed to generate itinerary via Groq API", "details": str(e)}
        except json.JSONDecodeError:
            logger.error(f"Groq API returned invalid JSON: {content[:300]}")
            return {"error": "Failed to parse Groq AI response as JSON"}
        except Exception as e:
            logger.error(f"Groq API error: {e}")
            return {"error": str(e)}
