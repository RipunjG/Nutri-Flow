from app.services import ollama_service
from app.utils.nutrition_constants import NUTRIENT_UNITS, SODIUM_KEY, SODIUM_LIMIT


def build_gaps(targets: dict[str, float], totals: dict[str, float]) -> dict:
    gaps = {}
    for key, target in targets.items():
        actual = totals.get(key, 0.0)
        if key == SODIUM_KEY:
            remaining = max(0.0, SODIUM_LIMIT - actual)
        else:
            remaining = max(0.0, target - actual)
        if remaining > 0:
            gaps[key] = {"remaining": round(remaining, 2), "unit": NUTRIENT_UNITS.get(key, "")}
    return gaps


async def get_suggestions(
    targets: dict[str, float],
    totals: dict[str, float],
    dietary_filter: str | None = None,
) -> dict:
    gaps = build_gaps(targets, totals)
    suggestions = await ollama_service.get_suggestions(gaps, dietary_filter)
    return {"gaps": gaps, "suggestions": suggestions}
