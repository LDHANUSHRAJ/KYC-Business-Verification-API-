import re
import httpx
from typing import Optional
from app.config import get_settings

# PAN format: 5 alpha + 4 numeric + 1 alpha  (e.g. ABCDE1234F)
PAN_REGEX = re.compile(r"^[A-Z]{5}[0-9]{4}[A-Z]$")

TAXPAYER_TYPES = {
    "P": "Individual",
    "C": "Company",
    "H": "Hindu Undivided Family (HUF)",
    "F": "Firm",
    "A": "Association of Persons (AOP)",
    "T": "Trust",
    "B": "Body of Individuals (BOI)",
    "L": "Limited Liability Partnership (LLP)",
    "J": "Artificial Juridical Person (AJP)",
    "G": "Government",
}


def extract_pan_from_ocr(ocr: dict) -> Optional[str]:
    """Search OCR raw lines for a PAN-format string."""
    all_text = " ".join(ocr.get("raw_lines", []))
    # Find PAN-like tokens
    tokens = re.findall(r"\b[A-Z]{5}[0-9]{4}[A-Z]\b", all_text)
    return tokens[0] if tokens else None


def extract_name_from_ocr(ocr: dict) -> Optional[str]:
    """Heuristic: name usually appears after 'Name' key or before DOB line."""
    kv = ocr.get("kv_pairs", {})
    for key in ["name", "taxpayer name", "full name"]:
        if key in kv and kv[key]:
            return kv[key].upper()

    lines = ocr.get("raw_lines", [])
    for i, line in enumerate(lines):
        if "income tax" in line.lower() or "permanent account" in line.lower():
            if i + 2 < len(lines):
                return lines[i + 2].upper()
    return None


def validate_pan_format(pan: str) -> dict:
    pan = pan.upper().strip()
    valid = bool(PAN_REGEX.match(pan))
    taxpayer_type = TAXPAYER_TYPES.get(pan[3], "Unknown") if valid else None
    return {
        "pan_number": pan,
        "format_valid": valid,
        "taxpayer_type": taxpayer_type,
    }


async def verify_pan_with_govt(pan: str, name: Optional[str] = None) -> dict:
    """
    Calls the Income Tax e-filing PAN verification API.
    Falls back to format-only if API key is not configured.
    """
    settings = get_settings()

    if not settings.pan_api_key:
        return {
            "govt_verified": False,
            "govt_verification_skipped": True,
            "reason": "Government PAN API key not configured — format validation only.",
        }

    pan = pan.upper().strip()
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.post(
                settings.pan_api_url,
                json={"pan": pan, "name": name},
                headers={"Authorization": f"Bearer {settings.pan_api_key}"},
            )
            if response.status_code == 200:
                data = response.json()
                return {
                    "govt_verified": data.get("status") == "VALID",
                    "govt_name": data.get("name"),
                    "govt_status": data.get("status"),
                    "govt_verification_skipped": False,
                }
    except httpx.RequestError:
        pass

    return {
        "govt_verified": False,
        "govt_verification_skipped": True,
        "reason": "Government API unreachable.",
    }
