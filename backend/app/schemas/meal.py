import uuid
from datetime import date, datetime

from pydantic import BaseModel


class NutrientItem(BaseModel):
    nutrient_key: str
    amount: float
    unit: str


class NutrientEstimate(BaseModel):
    description: str
    nutrients: dict[str, float]
    uncertainty_percent: int = 0  # 0–100; 0 means USDA data (no uncertainty)


class MealCreate(BaseModel):
    input_type: str
    meal_date: date
    name: str | None = None
    raw_input: str | None = None
    ai_description: str | None = None
    image_url: str | None = None
    nutrients: dict[str, float]


class MealUpdate(BaseModel):
    name: str | None = None
    nutrients: dict[str, float] | None = None


class MealNutrientOut(BaseModel):
    nutrient_key: str
    amount: float
    unit: str

    model_config = {"from_attributes": True}


class MealOut(BaseModel):
    id: uuid.UUID
    meal_date: date
    logged_at: datetime
    name: str | None
    input_type: str
    ai_description: str | None
    image_url: str | None
    nutrients: list[MealNutrientOut]

    model_config = {"from_attributes": True}
