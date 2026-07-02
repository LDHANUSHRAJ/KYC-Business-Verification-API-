from supabase import create_client, Client
from functools import lru_cache
from app.config import get_settings


@lru_cache()
def get_db() -> Client:
    settings = get_settings()
    return create_client(settings.supabase_url, settings.supabase_service_key)


async def log_verification(
    api_key_id: str,
    verification_type: str,
    document_number: str,
    result: dict,
    ip_address: str = None,
) -> None:
    db = get_db()
    db.table("verification_logs").insert({
        "api_key_id": api_key_id,
        "type": verification_type,
        "document_number": document_number,
        "verdict": result.get("verdict"),
        "confidence_score": result.get("confidence_score"),
        "response_payload": result,
        "ip_address": ip_address,
    }).execute()

    # Increment usage counter
    db.rpc("increment_calls_used", {"key_id": api_key_id}).execute()
