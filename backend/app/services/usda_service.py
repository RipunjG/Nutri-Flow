"""
USDA FoodData Central API client.
Looks up measured nutritional values for a food item by name and scales them
to the given portion size. Free — no API key required for ~1000 req/day.
"""

import httpx

from app.config import settings
from app.utils.nutrition_constants import NUTRIENT_KEYS

_BASE = "https://api.nal.usda.gov/fdc/v1"

# USDA nutrient ID → our NUTRIENT_KEYS string
# Sources: USDA FDC nutrient list (https://fdc.nal.usda.gov/portal-data/external/dataDictionary)
_USDA_ID_MAP: dict[int, str] = {
    1008: "Target Calories (kcal)",
    1003: "Protein (g)",
    1004: "Fats (g)",
    1005: "Carbohydrates (g)",
    1079: "Fiber (g)",
    1051: "Water (Liters)",      # USDA stores water in grams → divide by 1000
    1106: "Vitamin A (mcg)",
    1162: "Vitamin C (mg)",
    1114: "Vitamin D (mcg)",
    1109: "Vitamin E (mg)",
    1185: "Vitamin K (mcg)",
    1165: "B1 Thiamin (mg)",
    1166: "B2 Riboflavin (mg)",
    1167: "B3 Niacin (mg)",
    1170: "B5 Pantothenic Acid (mg)",
    1175: "B6 (mg)",
    1176: "B7 Biotin (mcg)",
    1177: "B9 Folate (mcg)",
    1178: "B12 (mcg)",
    1087: "Calcium (mg)",
    1089: "Iron (mg)",
    1090: "Magnesium (mg)",
    1091: "Phosphorus (mg)",
    1092: "Potassium (mg)",
    1093: "Sodium (mg)",
    1095: "Zinc (mg)",
    1098: "Copper (mcg)",        # USDA stores copper in mg → multiply by 1000
    1101: "Manganese (mg)",
    1103: "Selenium (mcg)",
    1100: "Iodine (mcg)",
    1099: "Fluoride (mg)",       # USDA stores fluoride in mcg → divide by 1000
    1096: "Chromium (mcg)",
    1102: "Molybdenum (mcg)",
}

# Keys that need unit conversion from USDA's stored unit
_DIVIDE_BY_1000 = {"Water (Liters)", "Fluoride (mg)"}
_MULTIPLY_BY_1000 = {"Copper (mcg)"}


async def lookup_nutrients(food_name: str, portion_g: float) -> dict[str, float] | None:
    """
    Search USDA FDC for food_name, take the best match, and return all 33
    nutrients scaled to portion_g. Returns None if no match found.
    """
    params: dict = {"query": food_name, "pageSize": 5, "dataType": "SR Legacy,Foundation,Branded"}
    if settings.usda_api_key:
        params["api_key"] = settings.usda_api_key

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(f"{_BASE}/foods/search", params=params)
            resp.raise_for_status()
            data = resp.json()
    except Exception:
        return None

    foods = data.get("foods", [])
    if not foods:
        return None

    # Prefer SR Legacy / Foundation over Branded for raw nutrient accuracy
    best = foods[0]
    for f in foods:
        if f.get("dataType") in ("SR Legacy", "Foundation"):
            best = f
            break

    return _extract_and_scale(best, portion_g)


def _extract_and_scale(food: dict, portion_g: float) -> dict[str, float]:
    """
    FDC reports nutrients per 100 g. Scale to portion_g and map to our keys.
    """
    scale = portion_g / 100.0
    raw: dict[int, float] = {}
    for n in food.get("foodNutrients", []):
        nid = n.get("nutrientId") or n.get("nutrientNumber")
        val = n.get("value") or n.get("amount") or 0.0
        if nid:
            raw[int(nid)] = float(val)

    result: dict[str, float] = {k: 0.0 for k in NUTRIENT_KEYS}
    for usda_id, our_key in _USDA_ID_MAP.items():
        val = raw.get(usda_id, 0.0) * scale
        if our_key in _DIVIDE_BY_1000:
            val /= 1000.0
        elif our_key in _MULTIPLY_BY_1000:
            val *= 1000.0
        result[our_key] = round(val, 4)

    return result
