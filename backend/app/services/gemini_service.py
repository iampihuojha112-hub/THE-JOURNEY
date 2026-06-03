import httpx
import json
import logging
from core.config import settings

logger = logging.getLogger("voyagex")

GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"


async def call_gemini(prompt: str, system: str = "", temperature: float = 0.8) -> str:
    if not settings.GEMINI_API_KEY:
        return "AI service not configured. Please set GEMINI_API_KEY in environment."

    body = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": temperature,
            "maxOutputTokens": 2048,
            "topP": 0.95,
        },
    }
    if system:
        body["systemInstruction"] = {"parts": [{"text": system}]}

    async with httpx.AsyncClient(timeout=60.0) as client:
        resp = await client.post(
            f"{GEMINI_URL}?key={settings.GEMINI_API_KEY}",
            json=body,
            headers={"Content-Type": "application/json"},
        )
        resp.raise_for_status()
        data = resp.json()
        return data["candidates"][0]["content"]["parts"][0]["text"]


async def call_gemini_json(prompt: str, system: str = "") -> dict:
    raw = await call_gemini(prompt, system, temperature=0.7)
    # Strip markdown fences if present
    clean = raw.strip()
    if clean.startswith("```"):
        clean = clean.split("```")[1]
        if clean.startswith("json"):
            clean = clean[4:]
    clean = clean.strip().rstrip("```")
    try:
        return json.loads(clean)
    except json.JSONDecodeError:
        # Try extracting first JSON object
        import re
        m = re.search(r'\{[\s\S]*\}', clean)
        if m:
            try:
                return json.loads(m.group())
            except Exception:
                pass
        logger.error(f"JSON parse failed. Raw: {raw[:300]}")
        return {"error": "Failed to parse AI response", "raw": raw[:500]}
