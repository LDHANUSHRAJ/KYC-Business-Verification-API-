from fastapi import APIRouter, Header, HTTPException, Query
from app.database.supabase_client import get_db
from app.config import get_settings

router = APIRouter(prefix="/logs", tags=["Audit Logs"])


def _get_admin_secret():
    return getattr(get_settings(), "admin_secret", "")


@router.get("/", summary="Fetch audit logs (admin)")
async def get_logs(
    x_admin_secret: str = Header(..., alias="X-Admin-Secret"),
    type: str = Query(None, description="Filter by type: PAN, GST, BUSINESS"),
    verdict: str = Query(None, description="Filter by verdict: VALID, INVALID, PROBABLE"),
    limit: int = Query(50, le=200),
    offset: int = Query(0),
):
    if x_admin_secret != _get_admin_secret():
        raise HTTPException(status_code=403, detail="Admin access required.")

    db = get_db()
    query = db.table("verification_logs").select(
        "id, type, document_number, verdict, confidence_score, ip_address, created_at, "
        "api_keys(client_name)"
    ).order("created_at", desc=True).range(offset, offset + limit - 1)

    if type:
        query = query.eq("type", type.upper())
    if verdict:
        query = query.eq("verdict", verdict.upper())

    result = query.execute()
    return {"logs": result.data, "count": len(result.data)}


@router.get("/stats", summary="Usage statistics (admin)")
async def get_stats(
    x_admin_secret: str = Header(..., alias="X-Admin-Secret"),
):
    if x_admin_secret != _get_admin_secret():
        raise HTTPException(status_code=403, detail="Admin access required.")

    db = get_db()

    total = db.table("verification_logs").select("id", count="exact").execute()
    by_type = db.rpc("stats_by_type", {}).execute()
    by_verdict = db.rpc("stats_by_verdict", {}).execute()
    today = db.rpc("stats_today", {}).execute()

    return {
        "total_verifications": total.count,
        "today": today.data[0] if today.data else {},
        "by_type": by_type.data,
        "by_verdict": by_verdict.data,
    }
