from datetime import date

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.feedback_override import FeedbackOverride
from app.models.meal import Meal
from app.models.user import User
from app.routers.daily import _aggregate
from app.routers.deps import get_current_user
from app.services.nutrition_service import apply_overrides, get_targets_for_user
from app.services.suggestion_service import get_suggestions

router = APIRouter(prefix="/suggestions", tags=["suggestions"])


@router.get("/{day}")
async def suggestions_for_day(
    day: date,
    dietary_filter: str | None = Query(default=None),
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
    )
    meals = meals_result.scalars().all()
    totals = _aggregate(meals)

    result = await get_suggestions(adjusted_targets, totals, dietary_filter)
    result["date"] = day
    return result
