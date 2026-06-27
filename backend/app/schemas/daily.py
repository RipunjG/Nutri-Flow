from datetime import date

from pydantic import BaseModel

from app.schemas.meal import MealOut
from app.schemas.override import OverrideOut


class TargetDetail(BaseModel):
    value: float
    unit: str
    adjusted: bool


class DailyDetailOut(BaseModel):
    date: date
    score: float
    targets: dict[str, TargetDetail]
    totals: dict[str, float]
    percentages: dict[str, float]
    meals: list[MealOut]
    active_overrides: list[OverrideOut]


class DayScore(BaseModel):
    date: date
    score: float
