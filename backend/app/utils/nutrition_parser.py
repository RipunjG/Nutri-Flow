import json
import re

from app.utils.nutrition_constants import NUTRIENT_KEYS, NUTRIENT_UNITS


def parse_ollama_nutrient_response(raw: str) -> dict:
    """
    Extracts nutrient dict from Ollama's JSON response string.
    Handles missing keys (defaults to 0.0) and type coercion.
    Returns: { nutrient_key: float, ... } for all 33 NUTRIENT_KEYS
    """
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        json_match = re.search(r"\{.*\}", raw, re.DOTALL)
        if not json_match:
            return _empty_nutrients()
        try:
            data = json.loads(json_match.group())
        except json.JSONDecodeError:
            return _empty_nutrients()

    raw_nutrients = data.get("nutrients", data)

    result: dict[str, float] = {}
    for key in NUTRIENT_KEYS:
        val = raw_nutrients.get(key, 0.0)
        try:
            result[key] = float(val)
        except (TypeError, ValueError):
            result[key] = 0.0

    return result


def parse_ollama_suggestion_response(raw: str) -> list[dict]:
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        json_match = re.search(r"\{.*\}", raw, re.DOTALL)
        if not json_match:
            return []
        try:
            data = json.loads(json_match.group())
        except json.JSONDecodeError:
            return []

    return data.get("suggestions", [])


def get_unit(nutrient_key: str) -> str:
    return NUTRIENT_UNITS.get(nutrient_key, "")


def _empty_nutrients() -> dict[str, float]:
    return {key: 0.0 for key in NUTRIENT_KEYS}
