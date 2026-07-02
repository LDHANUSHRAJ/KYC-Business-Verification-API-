from typing import Optional


def compute_pan_verdict(
    format_result: dict,
    govt_result: dict,
    extracted_name: Optional[str],
    provided_name: Optional[str],
) -> dict:
    score = 0.0
    factors = []

    if format_result["format_valid"]:
        score += 0.30
        factors.append("format_valid")
    else:
        return {
            "verdict": "INVALID",
            "confidence_score": 0.0,
            "reason": "PAN format is invalid.",
            "factors": factors,
        }

    if not govt_result.get("govt_verification_skipped"):
        if govt_result.get("govt_verified"):
            score += 0.50
            factors.append("govt_verified")
        else:
            score += 0.0
            factors.append("govt_rejected")
    else:
        score += 0.20
        factors.append("govt_skipped")

    name_match = None
    if provided_name and govt_result.get("govt_name"):
        name_match = _fuzzy_name_match(provided_name, govt_result["govt_name"])
        if name_match:
            score += 0.20
            factors.append("name_match")
        else:
            score -= 0.10
            factors.append("name_mismatch")
    elif extracted_name:
        score += 0.10
        factors.append("name_extracted")

    score = round(min(max(score, 0.0), 1.0), 4)

    if score >= 0.75:
        verdict = "VALID"
    elif score >= 0.45:
        verdict = "PROBABLE"
    else:
        verdict = "INVALID"

    return {
        "verdict": verdict,
        "confidence_score": score,
        "name_match": name_match,
        "factors": factors,
    }


def compute_gst_verdict(
    format_result: dict,
    govt_result: dict,
    extracted_name: Optional[str],
    provided_name: Optional[str],
) -> dict:
    score = 0.0
    factors = []

    if format_result["format_valid"]:
        score += 0.25
        factors.append("format_valid")
    else:
        return {
            "verdict": "INVALID",
            "confidence_score": 0.0,
            "reason": "GSTIN format is invalid.",
            "factors": factors,
        }

    if not govt_result.get("govt_verification_skipped"):
        if govt_result.get("govt_verified"):
            score += 0.55
            factors.append("govt_active")
        elif govt_result.get("govt_status") in ("CANCELLED", "SUSPENDED"):
            score += 0.0
            factors.append(f"govt_{govt_result['govt_status'].lower()}")
        else:
            score += 0.0
            factors.append("govt_rejected")
    else:
        score += 0.20
        factors.append("govt_skipped")

    name_match = None
    if provided_name:
        govt_name = govt_result.get("legal_name") or govt_result.get("trade_name")
        if govt_name:
            name_match = _fuzzy_name_match(provided_name, govt_name)
            if name_match:
                score += 0.20
                factors.append("name_match")
            else:
                factors.append("name_mismatch")
    elif extracted_name:
        score += 0.10
        factors.append("name_extracted")

    score = round(min(max(score, 0.0), 1.0), 4)

    if score >= 0.75:
        verdict = "VALID"
    elif score >= 0.45:
        verdict = "PROBABLE"
    else:
        verdict = "INVALID"

    return {
        "verdict": verdict,
        "confidence_score": score,
        "name_match": name_match,
        "factors": factors,
    }


def compute_business_verdict(pan_result: dict, gst_result: dict) -> dict:
    """Combined PAN + GST verdict for business identity verification."""
    pan_score = pan_result.get("confidence_score", 0.0)
    gst_score = gst_result.get("confidence_score", 0.0)
    combined_score = round((pan_score * 0.45) + (gst_score * 0.55), 4)

    pan_embedded = gst_result.get("format", {}).get("embedded_pan")
    pan_number = pan_result.get("pan_number")
    pan_cross_match = (
        pan_embedded and pan_number and pan_embedded == pan_number
    )

    if pan_cross_match:
        combined_score = min(combined_score + 0.05, 1.0)

    if combined_score >= 0.75:
        verdict = "VERIFIED"
    elif combined_score >= 0.45:
        verdict = "PARTIAL"
    else:
        verdict = "UNVERIFIED"

    return {
        "verdict": verdict,
        "confidence_score": round(combined_score, 4),
        "pan_gst_cross_match": pan_cross_match,
    }


def _fuzzy_name_match(name_a: str, name_b: str) -> bool:
    """Simple token overlap match — covers name reordering and initials."""
    def tokenize(n: str) -> set:
        return {t for t in re.sub(r"[^a-z ]", "", n.lower()).split() if len(t) > 1}

    import re
    tokens_a = tokenize(name_a)
    tokens_b = tokenize(name_b)
    if not tokens_a or not tokens_b:
        return False
    overlap = tokens_a & tokens_b
    similarity = len(overlap) / max(len(tokens_a), len(tokens_b))
    return similarity >= 0.6
