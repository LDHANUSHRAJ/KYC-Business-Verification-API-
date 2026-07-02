from fastapi import APIRouter, Depends, UploadFile, File, Form, Request, HTTPException
from typing import Optional
import time

from app.dependencies import verify_api_key
from app.services.textract import extract_text_from_image
from app.services.pan_validator import (
    extract_pan_from_ocr,
    extract_name_from_ocr,
    validate_pan_format,
    verify_pan_with_govt,
)
from app.services.gst_validator import (
    extract_gst_from_ocr,
    extract_business_name_from_ocr,
    validate_gst_format,
    verify_gst_with_govt,
)
from app.services.scorer import (
    compute_pan_verdict,
    compute_gst_verdict,
    compute_business_verdict,
)
from app.database.supabase_client import log_verification

router = APIRouter(prefix="/verify", tags=["Verification"])


@router.post("/pan")
async def verify_pan(
    request: Request,
    image: Optional[UploadFile] = File(None),
    pan_number: Optional[str] = Form(None),
    name: Optional[str] = Form(None),
    client: dict = Depends(verify_api_key),
):
    """
    Verify a PAN card.
    - Upload an image for OCR extraction, OR
    - Pass pan_number directly for format + government validation.
    """
    start = time.time()

    extracted_name = None
    format_result = {}

    if image:
        image_bytes = await image.read()
        if len(image_bytes) > 10 * 1024 * 1024:
            raise HTTPException(status_code=413, detail="Image too large. Max 10MB.")
        ocr = extract_text_from_image(image_bytes)
        pan_number = pan_number or extract_pan_from_ocr(ocr)
        extracted_name = extract_name_from_ocr(ocr)

    if not pan_number:
        raise HTTPException(
            status_code=422, detail="Provide either an image or pan_number."
        )

    format_result = validate_pan_format(pan_number)

    if not format_result["format_valid"]:
        result = {
            "verdict": "INVALID",
            "confidence_score": 0.0,
            "pan_number": pan_number.upper(),
            "format": format_result,
            "govt": {},
            "factors": ["format_invalid"],
            "latency_ms": round((time.time() - start) * 1000),
        }
        await log_verification(
            client["id"], "PAN", pan_number.upper(), result,
            request.client.host if request.client else None,
        )
        return result

    govt_result = await verify_pan_with_govt(pan_number, name or extracted_name)
    verdict = compute_pan_verdict(format_result, govt_result, extracted_name, name)

    result = {
        "verdict": verdict["verdict"],
        "confidence_score": verdict["confidence_score"],
        "pan_number": pan_number.upper(),
        "taxpayer_type": format_result.get("taxpayer_type"),
        "name_extracted": extracted_name,
        "name_provided": name,
        "name_match": verdict.get("name_match"),
        "govt_verified": govt_result.get("govt_verified", False),
        "govt_name": govt_result.get("govt_name"),
        "govt_status": govt_result.get("govt_status"),
        "govt_verification_skipped": govt_result.get("govt_verification_skipped", False),
        "factors": verdict["factors"],
        "latency_ms": round((time.time() - start) * 1000),
    }

    await log_verification(
        client["id"], "PAN", pan_number.upper(), result,
        request.client.host if request.client else None,
    )
    return result


@router.post("/gst")
async def verify_gst(
    request: Request,
    image: Optional[UploadFile] = File(None),
    gstin: Optional[str] = Form(None),
    business_name: Optional[str] = Form(None),
    client: dict = Depends(verify_api_key),
):
    """
    Verify a GST certificate or GSTIN number.
    - Upload an image for OCR extraction, OR
    - Pass gstin directly for format + GSTN API validation.
    """
    start = time.time()
    extracted_name = None

    if image:
        image_bytes = await image.read()
        if len(image_bytes) > 10 * 1024 * 1024:
            raise HTTPException(status_code=413, detail="Image too large. Max 10MB.")
        ocr = extract_text_from_image(image_bytes)
        gstin = gstin or extract_gst_from_ocr(ocr)
        extracted_name = extract_business_name_from_ocr(ocr)

    if not gstin:
        raise HTTPException(
            status_code=422, detail="Provide either an image or gstin."
        )

    format_result = validate_gst_format(gstin)

    if not format_result["format_valid"]:
        result = {
            "verdict": "INVALID",
            "confidence_score": 0.0,
            "gstin": gstin.upper(),
            "format": format_result,
            "govt": {},
            "factors": ["format_invalid"],
            "latency_ms": round((time.time() - start) * 1000),
        }
        await log_verification(
            client["id"], "GST", gstin.upper(), result,
            request.client.host if request.client else None,
        )
        return result

    govt_result = await verify_gst_with_govt(gstin)
    verdict = compute_gst_verdict(
        format_result, govt_result, extracted_name, business_name
    )

    result = {
        "verdict": verdict["verdict"],
        "confidence_score": verdict["confidence_score"],
        "gstin": gstin.upper(),
        "state": format_result.get("state"),
        "state_code": format_result.get("state_code"),
        "embedded_pan": format_result.get("embedded_pan"),
        "business_name_extracted": extracted_name,
        "business_name_provided": business_name,
        "name_match": verdict.get("name_match"),
        "govt_active": govt_result.get("govt_verified", False),
        "govt_status": govt_result.get("govt_status"),
        "legal_name": govt_result.get("legal_name"),
        "trade_name": govt_result.get("trade_name"),
        "registration_date": govt_result.get("registration_date"),
        "taxpayer_type": govt_result.get("taxpayer_type"),
        "govt_verification_skipped": govt_result.get("govt_verification_skipped", False),
        "factors": verdict["factors"],
        "latency_ms": round((time.time() - start) * 1000),
    }

    await log_verification(
        client["id"], "GST", gstin.upper(), result,
        request.client.host if request.client else None,
    )
    return result


@router.post("/business")
async def verify_business(
    request: Request,
    pan_image: Optional[UploadFile] = File(None),
    gst_image: Optional[UploadFile] = File(None),
    pan_number: Optional[str] = Form(None),
    gstin: Optional[str] = Form(None),
    business_name: Optional[str] = Form(None),
    client: dict = Depends(verify_api_key),
):
    """
    Combined business identity verification — PAN + GST cross-matched.
    Accepts images and/or raw numbers.
    """
    start = time.time()

    # --- PAN ---
    pan_extracted_name = None
    if pan_image:
        pan_bytes = await pan_image.read()
        pan_ocr = extract_text_from_image(pan_bytes)
        pan_number = pan_number or extract_pan_from_ocr(pan_ocr)
        pan_extracted_name = extract_name_from_ocr(pan_ocr)

    if not pan_number:
        raise HTTPException(status_code=422, detail="PAN number or PAN image required.")

    pan_format = validate_pan_format(pan_number)
    pan_govt = await verify_pan_with_govt(pan_number, business_name or pan_extracted_name)
    pan_verdict = compute_pan_verdict(pan_format, pan_govt, pan_extracted_name, business_name)

    pan_result = {
        "pan_number": pan_number.upper(),
        "taxpayer_type": pan_format.get("taxpayer_type"),
        **pan_verdict,
    }

    # --- GST ---
    gst_extracted_name = None
    if gst_image:
        gst_bytes = await gst_image.read()
        gst_ocr = extract_text_from_image(gst_bytes)
        gstin = gstin or extract_gst_from_ocr(gst_ocr)
        gst_extracted_name = extract_business_name_from_ocr(gst_ocr)

    if not gstin:
        raise HTTPException(status_code=422, detail="GSTIN or GST image required.")

    gst_format = validate_gst_format(gstin)
    gst_govt = await verify_gst_with_govt(gstin)
    gst_verdict = compute_gst_verdict(
        gst_format, gst_govt, gst_extracted_name, business_name
    )

    gst_result = {
        "gstin": gstin.upper(),
        "state": gst_format.get("state"),
        "embedded_pan": gst_format.get("embedded_pan"),
        "legal_name": gst_govt.get("legal_name"),
        "trade_name": gst_govt.get("trade_name"),
        **gst_verdict,
        "format": gst_format,
    }

    # --- Combined ---
    combined = compute_business_verdict(pan_result, gst_result)

    result = {
        "verdict": combined["verdict"],
        "confidence_score": combined["confidence_score"],
        "pan_gst_cross_match": combined["pan_gst_cross_match"],
        "pan": pan_result,
        "gst": gst_result,
        "latency_ms": round((time.time() - start) * 1000),
    }

    await log_verification(
        client["id"], "BUSINESS",
        f"{pan_number.upper()}|{gstin.upper()}", result,
        request.client.host if request.client else None,
    )
    return result
