from datetime import date, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.feedback_override import FeedbackOverride
from app.models.meal import Meal
from app.models.user import User
from app.routers.deps import get_current_user
from app.schemas.daily import DailyDetailOut, DayScore, TargetDetail
from app.schemas.meal import MealOut
from app.schemas.override import OverrideOut
from app.services.nutrition_service import apply_overrides, build_target_response, get_targets_for_user
from app.services.scoring_service import compute_daily_score

router = APIRouter(prefix="/daily", tags=["daily"])


@router.get("/history", response_model=list[DayScore])
async def get_history(
    start: date = Query(...),
    end: date = Query(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    base_targets = get_targets_for_user(
        current_user.birthday, current_user.gender,
        current_user.weight_kg, current_user.height_cm,
        current_user.activity_level, current_user.muscle_goal,
        current_user.weight_goal, current_user.is_pregnant, current_user.is_lactating,
    )

    meals_result = await db.execute(
        select(Meal).options(selectinload(Meal.nutrients))
        .where(Meal.user_id == current_user.id, Meal.meal_date >= start, Meal.meal_date <= end)
    )
    meals_by_date: dict[date, list[Meal]] = {}
    for meal in meals_result.scalars().all():
        meals_by_date.setdefault(meal.meal_date, []).append(meal)

    overrides_result = await db.execute(
        select(FeedbackOverride).where(
            FeedbackOverride.user_id == current_user.id,
            FeedbackOverride.is_active == True,  # noqa: E712
        )
    )
    all_overrides = overrides_result.scalars().all()

    history: list[DayScore] = []
    current = start
    while current <= end:
        day_meals = meals_by_date.get(current, [])
        totals = _aggregate(day_meals)
        adjusted = apply_overrides(base_targets, all_overrides, current)
        score, _ = compute_daily_score(adjusted, totals)
        history.append(DayScore(date=current, score=score))
        current += timedelta(days=1)

    return history


@router.get("/{day}", response_model=DailyDetailOut)
async def get_daily(
    day: date,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    base_targets = get_targets_for_user(
        current_user.birthday, current_user.gender,
        current_user.weight_kg, current_user.height_cm,
        current_user.activity_level, current_user.muscle_goal,
        current_user.weight_goal, current_user.is_pregnant, current_user.is_lactating,
    )

    overrides_result = await db.execute(
        select(FeedbackOverride).where(
            FeedbackOverride.user_id == current_user.id,
            FeedbackOverride.is_active == True,  # noqa: E712
        )
    )
    overrides = overrides_result.scalars().all()
    adjusted_targets = apply_overrides(base_targets, overrides, day)

    meals_result = await db.execute(
        select(Meal).options(selectinload(Meal.nutrients))
        .where(Meal.user_id == current_user.id, Meal.meal_date == day)
        .order_by(Meal.logged_at)
    )
    meals = meals_result.scalars().all()
    totals = _aggregate(meals)

    score, percentages = compute_daily_score(adjusted_targets, totals)
    target_details = {
        k: TargetDetail(value=round(v, 4), unit=_unit(k), adjusted=(v != base_targets.get(k)))
        for k, v in adjusted_targets.items()
    }

    return DailyDetailOut(
        date=day,
        score=score,
        targets=target_details,
        totals={k: round(v, 4) for k, v in totals.items()},
        percentages=percentages,
        meals=[MealOut.model_validate(m) for m in meals],
        active_overrides=[OverrideOut.model_validate(o) for o in overrides],
    )


def _aggregate(meals: list[Meal]) -> dict[str, float]:
    totals: dict[str, float] = {}
    for meal in meals:
        for n in meal.nutrients:
            totals[n.nutrient_key] = totals.get(n.nutrient_key, 0.0) + n.amount
    return totals


def _unit(key: str) -> str:
    from app.utils.nutrition_constants import NUTRIENT_UNITS
    return NUTRIENT_UNITS.get(key, "")
