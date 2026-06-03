from supabase import create_client, Client
from core.config import settings
import logging

logger = logging.getLogger("voyagex")

_client: Client | None = None

def get_supabase() -> Client:
    global _client
    if _client is None:
        if not settings.SUPABASE_URL or not settings.SUPABASE_SERVICE_KEY:
            logger.warning("Supabase credentials not configured — using mock mode")
            # Return a dummy object for demo/dev without Supabase
            class MockSupabase:
                def table(self, name): return self
                def select(self, *a, **kw): return self
                def insert(self, *a, **kw): return self
                def update(self, *a, **kw): return self
                def delete(self): return self
                def eq(self, *a, **kw): return self
                def single(self): return self
                def limit(self, n): return self
                def order(self, *a, **kw): return self
                def execute(self): return type("R", (), {"data": [], "error": None})()
            return MockSupabase()
        _client = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_KEY)
    return _client
