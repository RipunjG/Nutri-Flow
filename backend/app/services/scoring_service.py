from app.utils.nutrition_constants import (
    NUTRIENT_UPPER_LIMITS,
    SODIUM_KEY,
    SODIUM_LIMIT,
    TARGET_IS_UPPER_BOUND,
)


def compute_daily_score(
    targets: dict[str, float],
    totals: dict[str, float],
) -> tuple[float, dict[str, float]]:
    """
    Returns (overall_score_0_to_100, per_nutrient_percentage_dict).

    Scoring rules per nutrient:
      - Default:                  min(actual / target × 100, 100)  — more is better up to target
      - Sodium:                   100 if ≤ 2300 mg; drops linearly above that
      - TARGET_IS_UPPER_BOUND:    rises to 100 at target, drops symmetrically above target
      - NUTRIENT_UPPER_LIMITS:    rises to 100 at target, stays 100 up to UL, drops above UL
    """
    percentages: dict[str, float] = {}

    for key, target in targets.items():
        if target <= 0:
            percentages[key] = 100.0
            continue

        actual = totals.get(key, 0.0)

        if key == SODIUM_KEY:
            if actual <= SODIUM_LIMIT:
                percentages[key] = 100.0
            else:
                overage = (actual - SODIUM_LIMIT) / SODIUM_LIMIT
                percentages[key] = max(0.0, 100.0 - overage * 100.0)

        elif key in TARGET_IS_UPPER_BOUND:
            if actual <= target:
                percentages[key] = (actual / target) * 100.0
            else:
                overage = (actual - target) / target
                percentages[key] = max(0.0, 100.0 - overage * 100.0)

        elif key in NUTRIENT_UPPER_LIMITS:
            ul = NUTRIENT_UPPER_LIMITS[key]
            if actual <= target:
                percentages[key] = (actual / target) * 100.0
            elif actual <= ul:
                percentages[key] = 100.0  # between RDA and safe UL — full credit
            else:
                overage = (actual - ul) / ul
                percentages[key] = max(0.0, 100.0 - overage * 100.0)

        else:
            percentages[key] = min(100.0, (actual / target) * 100.0)

    if not percentages:
        return 0.0, {}

    overall = sum(percentages.values()) / len(percentages)
    return round(overall, 1), {k: round(v, 1) for k, v in percentages.items()}
