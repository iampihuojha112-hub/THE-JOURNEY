import os
import sys

from core.config import settings
from supabase import create_client

def check_parent_id():
    sb = create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_KEY)
    try:
        res = sb.table("comments").select("parent_id").limit(1).execute()
        print("PARENT_ID_EXISTS")
    except Exception as e:
        print("PARENT_ID_MISSING:", e)

if __name__ == "__main__":
    check_parent_id()
