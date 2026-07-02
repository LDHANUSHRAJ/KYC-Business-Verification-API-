import secrets
import string
from fastapi import APIRouter, HTTPException, Header
from pydantic import BaseModel
from app.database.supabase_client import get_db
from app.config import get_settings

router = APIRouter(prefix="/keys", tags=["API Keys"])

ADMIN_SECRET_HEADER = "X-Admin-Secret"


def _require_admin(x_admin_secret: str = Header(..., alias="X-Admin-Secret")):
    settings = get_settings()
    if x_admin_secret != getattr(settings, "admin_secret", ""):
        raise HTTPException(status_code=403, detail="Admin access required.")


def _generate_key() -> str:
    alphabet = string.ascii_letters + string.digits
    token = "".join(secrets.choice(alphabet) for _ in range(40))
    return f"kyc_{token}"


class CreateKeyRequest(BaseModel):
    client_name: str
    calls_limit: int = 10000
    notes: str = ""


@router.post("/", summary="Create a new API key (admin)")
async def create_key(
    body: CreateKeyRequest,
    x_admin_secret: str = Header(..., alias="X-Admin-Secret"),
):
    _require_admin(x_admin_secret)
    db = get_db()
    settings = get_settings()
    admin_secret = getattr(settings, "admin_secret", "")
    if x_admin_secret != admin_secret:
        raise HTTPException(status_code=403, detail="Admin access required.")

    key = _generate_key()
    result = db.table("api_keys").insert({
        "key": key,
        "client_name": body.client_name,
        "calls_limit": body.calls_limit,
        "calls_used": 0,
        "is_active": True,
        "notes": body.notes,
    }).execute()

    return {"api_key": key, "client_name": body.client_name, "calls_limit": body.calls_limit}


@router.get("/", summary="List all API keys (admin)")
async def list_keys(
    x_admin_secret: str = Header(..., alias="X-Admin-Secret"),
):
    _require_admin(x_admin_secret)
    db = get_db()
    settings = get_settings()
    if x_admin_secret != getattr(settings, "admin_secret", ""):
        raise HTTPException(status_code=403, detail="Admin access required.")

    result = db.table("api_keys").select(
        "id, client_name, calls_used, calls_limit, is_active, created_at, notes"
    ).order("created_at", desc=True).execute()

    return {"keys": result.data}


@router.patch("/{key_id}/deactivate", summary="Deactivate an API key (admin)")
async def deactivate_key(
    key_id: str,
    x_admin_secret: str = Header(..., alias="X-Admin-Secret"),
):
    _require_admin(x_admin_secret)
    db = get_db()
    settings = get_settings()
    if x_admin_secret != getattr(settings, "admin_secret", ""):
        raise HTTPException(status_code=403, detail="Admin access required.")

    db.table("api_keys").update({"is_active": False}).eq("id", key_id).execute()
    return {"message": "Key deactivated."}
