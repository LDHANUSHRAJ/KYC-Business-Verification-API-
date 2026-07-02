from fastapi import Header, HTTPException, status
from app.database.supabase_client import get_db


async def verify_api_key(x_api_key: str = Header(..., alias="X-API-Key")) -> dict:
    """Validates the API key and returns the client record."""
    db = get_db()
    result = (
        db.table("api_keys")
        .select("id, client_name, is_active, calls_used, calls_limit")
        .eq("key", x_api_key)
        .single()
        .execute()
    )

    if not result.data:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid API key.",
        )

    client = result.data

    if not client["is_active"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="API key is inactive. Contact support.",
        )

    if client["calls_limit"] and client["calls_used"] >= client["calls_limit"]:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Monthly call limit reached. Upgrade your plan.",
        )

    return client
