"""
Ollama integration — CalorieMate-inspired structure.

Image flow  : llava (single-stage /api/chat) → food items → USDA lookup → nutrients
Text/voice  : llama3.2 (/api/chat) → food items → USDA lookup → nutrients
Fallback    : if USDA returns nothing, llama3.2 estimates nutrients directly (LLM-only path)
"""

import base64
import json

import httpx

from app.config import settings
from app.utils.nutrition_constants import NUTRIENT_KEYS

# ---------------------------------------------------------------------------
# Shared constants
# ---------------------------------------------------------------------------

_NUTRIENT_TEMPLATE_JSON = json.dumps({k: 0 for k in NUTRIENT_KEYS}, indent=2)

_SYSTEM_ANALYST = (
    "You are a registered dietitian and food analyst. "
    "You always respond with valid JSON only — no markdown, no extra text."
)

# ---------------------------------------------------------------------------
# Prompt builders
# ---------------------------------------------------------------------------

_IMAGE_PROMPT = f"""Analyze this meal image carefully.

STEP 1 — Visual assessment: Identify every food item you see, noting:
- Cooking method (fried, grilled, baked, raw, boiled…)
- Portion size using visual references (plate diameter ~25 cm, palm ~100 g protein)
- Visible ingredients, sauces, toppings, beverages

STEP 2 — Nutrition estimation: Using USDA database values, estimate all 33 nutrients.

UNIT RULES — return values in the unit shown in each key name:
- (g) = grams | (mg) = milligrams | (mcg) = micrograms
- (kcal) = kilocalories | (Liters) = liters NOT milliliters (500 ml = 0.5)

IMPORTANT: Replace every 0 with a realistic estimate. Never leave macros at 0 for real food.
"Sodium (mg)" = actual mg consumed, NOT a daily limit.

Return ONLY this JSON:
{{
  "description": "one-sentence meal description",
  "items": [{{"name": "food name", "portion_g": 0}}],
  "nutrients": {_NUTRIENT_TEMPLATE_JSON},
  "uncertainty_percent": 30
}}

Set uncertainty_percent to 10–20 if you can clearly see portion sizes,
30–40 if portions are estimated, 40–50 if the image is unclear."""


def _build_text_prompt(transcript: str) -> str:
    return f"""The user ate: "{transcript}"

As a registered dietitian, identify each food item with its portion size, then estimate all 33 nutrients using USDA values.

UNIT RULES: (g)=grams, (mg)=milligrams, (mcg)=micrograms, (kcal)=kilocalories, (Liters)=liters not ml
IMPORTANT: Replace every 0 with a realistic estimate. "Sodium (mg)" = actual mg consumed.

Return ONLY this JSON:
{{
  "description": "one-sentence meal description",
  "items": [{{"name": "food name", "portion_g": 0}}],
  "nutrients": {_NUTRIENT_TEMPLATE_JSON},
  "uncertainty_percent": 20
}}

Set uncertainty_percent to 5–15 if user specified exact quantities, 20–35 if portions are typical estimates."""


def _build_nutrient_fallback_prompt(food_items: list[dict]) -> str:
    items_str = ", ".join(f"{i['name']} ({i['portion_g']}g)" for i in food_items)
    return f"""Meal items: {items_str}

Estimate all 33 nutrients for this meal using USDA database values.

UNIT RULES: (g)=grams, (mg)=milligrams, (mcg)=micrograms, (kcal)=kilocalories, (Liters)=liters not ml
IMPORTANT: Replace every 0 with a realistic estimate. Never leave macros at 0 for real food.
"Sodium (mg)" = actual mg consumed. "Water (Liters)" = water in food (cooked ~0.1–0.4 L).

Return ONLY this JSON:
{{
  "description": "one-sentence meal description",
  "nutrients": {_NUTRIENT_TEMPLATE_JSON}
}}"""


def _build_suggestion_prompt(gaps: dict, dietary_filter: str | None) -> str:
    gaps_text = "\n".join(
        f"- {key}: need {val['remaining']:.1f} {val['unit']} more"
        for key, val in gaps.items()
        if val["remaining"] > 0
    )
    diet_clause = f"The user follows a {dietary_filter} diet. " if dietary_filter else ""
    return f"""A person needs these nutrients to complete their daily goals:
{gaps_text}
{diet_clause}
Suggest 5-8 specific foods with realistic portions.
Return ONLY this JSON:
{{
  "suggestions": [
    {{
      "food": "Salmon fillet, 150g",
      "nutrients_addressed": ["Vitamin D (mcg)", "B12 (mcg)"],
      "notes": "Rich in omega-3s, provides ~80% of Vitamin D goal"
    }}
  ]
}}"""


# ---------------------------------------------------------------------------
# Public API
# ---------------------------------------------------------------------------

async def analyze_image(
    image_bytes: bytes,
    context_bytes: bytes | None = None,
) -> tuple[str, dict[str, float], int]:
    """
    Single-stage image analysis via /api/chat (CalorieMate pattern).
    Returns (description, nutrients, uncertainty_percent).
    context_bytes: optional second image (nutrition label, packaging).
    """
    images = [base64.b64encode(image_bytes).decode()]
    if context_bytes:
        images.append(base64.b64encode(context_bytes).decode())

    payload = {
        "model": "llava",
        "messages": [{"role": "user", "content": _IMAGE_PROMPT, "images": images}],
        "format": "json",
        "stream": False,
    }
    raw = await _call_ollama_chat(payload)
    return await _parse_and_enrich(raw)


async def analyze_text(transcript: str) -> tuple[str, dict[str, float], int]:
    """Returns (description, nutrients, uncertainty_percent)."""
    payload = {
        "model": "llama3.2",
        "messages": [
            {"role": "system", "content": _SYSTEM_ANALYST},
            {"role": "user", "content": _build_text_prompt(transcript)},
        ],
        "format": "json",
        "stream": False,
    }
    raw = await _call_ollama_chat(payload)
    return await _parse_and_enrich(raw)


async def get_suggestions(gaps: dict, dietary_filter: str | None = None) -> list[dict]:
    payload = {
        "model": "llama3.2",
        "messages": [
            {"role": "system", "content": _SYSTEM_ANALYST},
            {"role": "user", "content": _build_suggestion_prompt(gaps, dietary_filter)},
        ],
        "format": "json",
        "stream": False,
    }
    raw = await _call_ollama_chat(payload)
    from app.utils.nutrition_parser import parse_ollama_suggestion_response
    return parse_ollama_suggestion_response(raw)


# ---------------------------------------------------------------------------
# Internal helpers
# ---------------------------------------------------------------------------

async def _call_ollama_chat(payload: dict) -> str:
    async with httpx.AsyncClient(timeout=300.0) as client:
        resp = await client.post(f"{settings.ollama_base_url}/api/chat", json=payload)
        resp.raise_for_status()
        return resp.json()["message"]["content"]


async def _parse_and_enrich(raw: str) -> tuple[str, dict[str, float], int]:
    """
    Parse LLM response → extract food items → USDA lookup → sum nutrients.
    Falls back to LLM's own nutrient estimates if USDA finds nothing.
    """
    import re
    from app.utils.nutrition_parser import parse_ollama_nutrient_response
    from app.services import usda_service

    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", raw, re.DOTALL)
        data = json.loads(match.group()) if match else {}

    description: str = data.get("description", "")
    items: list[dict] = data.get("items", [])
    uncertainty: int = int(data.get("uncertainty_percent", 30))

    # --- USDA path ---
    if items:
        usda_totals: dict[str, float] = {k: 0.0 for k in NUTRIENT_KEYS}
        any_hit = False

        for item in items:
            name = item.get("name", "")
            portion_g = float(item.get("portion_g") or 100)
            if not name:
                continue
            result = await usda_service.lookup_nutrients(name, portion_g)
            if result:
                any_hit = True
                for key in NUTRIENT_KEYS:
                    usda_totals[key] = round(usda_totals[key] + result.get(key, 0.0), 4)

        if any_hit:
            # USDA data is measured — uncertainty is minimal
            usda_uncertainty = max(5, uncertainty // 3)
            return description, usda_totals, usda_uncertainty

    # --- LLM fallback: use nutrients the model estimated directly ---
    llm_nutrients = parse_ollama_nutrient_response(raw)

    # If LLM gave us items but USDA failed, ask llama3.2 to estimate from items
    if items and not any_hit:
        try:
            fallback_payload = {
                "model": "llama3.2",
                "messages": [
                    {"role": "system", "content": _SYSTEM_ANALYST},
                    {"role": "user", "content": _build_nutrient_fallback_prompt(items)},
                ],
                "format": "json",
                "stream": False,
            }
            fallback_raw = await _call_ollama_chat(fallback_payload)
            llm_nutrients = parse_ollama_nutrient_response(fallback_raw)
        except Exception:
            pass  # keep original LLM nutrients

    return description, llm_nutrients, uncertainty
