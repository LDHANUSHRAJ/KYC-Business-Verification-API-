import boto3
import base64
from typing import Optional
from app.config import get_settings


def get_textract_client():
    settings = get_settings()
    return boto3.client(
        "textract",
        aws_access_key_id=settings.aws_access_key_id,
        aws_secret_access_key=settings.aws_secret_access_key,
        region_name=settings.aws_region,
    )


def extract_text_from_image(image_bytes: bytes) -> dict:
    """
    Calls AWS Textract AnalyzeDocument with FORMS feature to extract
    key-value pairs from ID document images.
    Returns raw blocks for downstream parsing.
    """
    client = get_textract_client()
    response = client.analyze_document(
        Document={"Bytes": image_bytes},
        FeatureTypes=["FORMS", "TABLES"],
    )
    return _parse_blocks(response["Blocks"])


def _parse_blocks(blocks: list) -> dict:
    """Convert Textract blocks into a flat key-value dict + raw lines."""
    key_map = {}
    value_map = {}
    block_map = {}

    for block in blocks:
        block_id = block["Id"]
        block_map[block_id] = block

        if block["BlockType"] == "KEY_VALUE_SET":
            if "KEY" in block.get("EntityTypes", []):
                key_map[block_id] = block
            else:
                value_map[block_id] = block

    extracted_kv: dict[str, str] = {}
    for key_block in key_map.values():
        key_text = _get_text(key_block, block_map)
        value_text = ""
        for rel in key_block.get("Relationships", []):
            if rel["Type"] == "VALUE":
                for value_id in rel["Ids"]:
                    if value_id in value_map:
                        value_text = _get_text(value_map[value_id], block_map)
        if key_text:
            extracted_kv[key_text.strip().lower()] = value_text.strip()

    raw_lines = [
        b["Text"]
        for b in blocks
        if b["BlockType"] == "LINE" and "Text" in b
    ]

    return {"kv_pairs": extracted_kv, "raw_lines": raw_lines}


def _get_text(block: dict, block_map: dict) -> str:
    text = ""
    for rel in block.get("Relationships", []):
        if rel["Type"] == "CHILD":
            for child_id in rel["Ids"]:
                child = block_map.get(child_id, {})
                if child.get("BlockType") == "WORD":
                    text += child.get("Text", "") + " "
    return text.strip()
