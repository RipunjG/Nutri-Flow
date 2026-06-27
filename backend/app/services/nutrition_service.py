from datetime import date

from app.get_daily_nutrition import get_daily_nutrition
from app.models.feedback_override import FeedbackOverride
from app.utils.date_helpers import age_from_birthday
from app.utils.nutrition_constants import NUTRIENT_UNITS, SODIUM_KEY, SODIUM_LIMIT


def get_targets_for_user(
    birthday: date,
    gender: str,
    weight_kg: float,
    height_cm: float,
    activity_level: str,
    muscle_goal: str,
    weight_goal: str,
    is_pregnant: bool,
    is_lactating: bool,
) -> dict[str, float]:
    age = age_from_birthday(birthday)
    raw = get_daily_nutrition(
        age=age,
        gender=gender,
        weight_kg=weight_kg,
        height_cm=height_cm,
        activity_level=activity_level,
        muscle_goal=muscle_goal,
        weight_goal=weight_goal,
        is_pregnant=is_pregnant,
        is_lactating=is_lactating,
    )
    return _normalize(raw)


def apply_overrides(
    targets: dict[str, float],
    overrides: list[FeedbackOverride],
    for_date: date,
) -> dict[str, float]:
    adjusted = dict(targets)
    for ov in overrides:
        if not ov.is_active:
            continue
        if ov.end_date and ov.end_date < for_date:
            continue
        if ov.start_date > for_date:
            continue
        key = ov.nutrient_key
        if key in adjusted:
            adjusted[key] = (adjusted[key] * ov.multiplier) + ov.offset_value
    return adjusted


def build_target_response(
    base_targets: dict[str, float],
    adjusted_targets: dict[str, float],
) -> dict[str, dict]:
    result = {}
    for key, val in adjusted_targets.items():
        result[key] = {
            "value": round(val, 4),
            "unit": NUTRIENT_UNITS.get(key, ""),
            "adjusted": val != base_targets.get(key),
        }
    return result


def _normalize(raw: dict) -> dict[str, float]:
    out: dict[str, float] = {}
    for k, v in raw.items():
        if k == SODIUM_KEY and isinstance(v, str):
            out[k] = SODIUM_LIMIT
        else:
            try:
                out[k] = float(v)
            except (TypeError, ValueError):
                out[k] = 0.0
    return out
