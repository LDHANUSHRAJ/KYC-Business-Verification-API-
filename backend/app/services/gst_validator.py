import re
import httpx
from typing import Optional
from app.config import get_settings

# GSTIN format: 2-digit state + 10-char PAN + entity no + Z + check digit
GST_REGEX = re.compile(
    r"^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$"
)

STATE_CODES = {
    "01": "Jammu & Kashmir", "02": "Himachal Pradesh", "03": "Punjab",
    "04": "Chandigarh", "05": "Uttarakhand", "06": "Haryana",
    "07": "Delhi", "08": "Rajasthan", "09": "Uttar Pradesh",
    "10": "Bihar", "11": "Sikkim", "12": "Arunachal Pradesh",
    "13": "Nagaland", "14": "Manipur", "15": "Mizoram",
    "16": "Tripura", "17": "Meghalaya", "18": "Assam",
    "19": "West Bengal", "20": "Jharkhand", "21": "Odisha",
    "22": "Chhattisgarh", "23": "Madhya Pradesh", "24": "Gujarat",
    "25": "Daman & Diu", "26": "Dadra & Nagar Haveli", "27": "Maharashtra",
    "28": "Andhra Pradesh", "29": "Karnataka", "30": "Goa",
    "31": "Lakshadweep", "32": "Kerala", "33": "Tamil Nadu",
    "34": "Puducherry", "35": "Andaman & Nicobar Islands", "36": "Telangana",
    "37": "Andhra Pradesh (New)",
}


def extract_gst_from_ocr(ocr: dict) -> Optional[str]:
    all_text = " ".join(ocr.get("raw_lines", []))
    tokens = re.findall(r"\b[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b", all_text)
    return tokens[0] if tokens else None


def extract_business_name_from_ocr(ocr: dict) -> Optional[str]:
    kv = ocr.get("kv_pairs", {})
    for key in ["legal name", "trade name", "business name", "company name", "name"]:
        if key in kv and kv[key]:
            return kv[key].upper()

    lines = ocr.get("raw_lines", [])
    for i, line in enumerate(lines):
        if "gstin" in line.lower() or "goods and services" in line.lower():
            if i + 1 < len(lines):
                return lines[i + 1].upper()
    return None


def validate_gst_format(gstin: str) -> dict:
    gstin = gstin.upper().strip()
    valid = bool(GST_REGEX.match(gstin))
    state_code = gstin[:2] if valid else None
    state = STATE_CODES.get(state_code, "Unknown") if state_code else None
    embedded_pan = gstin[2:12] if valid else None

    return {
        "gstin": gstin,
        "format_valid": valid,
        "state": state,
        "state_code": state_code,
        "embedded_pan": embedded_pan,
    }


async def verify_gst_with_govt(gstin: str) -> dict:
    """
    Calls the GSTN public search API to verify active status and fetch legal name.
    GSTN public API: https://services.gst.gov.in/services/api/search
    """
    gstin = gstin.upper().strip()
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            response = await client.get(
                "https://services.gst.gov.in/services/api/search",
                params={"action": "TP", "gstin": gstin},
                headers={
                    "Accept": "application/json",
                    "User-Agent": "KYCVerifyAPI/1.0",
                },
            )
            if response.status_code == 200:
                data = response.json()
                taxpayer = data.get("taxpayerInfo", {})
                status = taxpayer.get("sts", "").upper()
                return {
                    "govt_verified": status == "ACTIVE",
                    "govt_status": status,
                    "legal_name": taxpayer.get("lgnm"),
                    "trade_name": taxpayer.get("tradeNam"),
                    "registration_date": taxpayer.get("rgdt"),
                    "taxpayer_type": taxpayer.get("dty"),
                    "govt_verification_skipped": False,
                }
    except httpx.RequestError:
        pass

    return {
        "govt_verified": False,
        "govt_verification_skipped": True,
        "reason": "GSTN API unreachable.",
    }
