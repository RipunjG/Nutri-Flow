import uuid
from datetime import date, datetime

from pydantic import BaseModel


class OverrideCreate(BaseModel):
    nutrient_key: str
    source: str
    multiplier: float = 1.0
    offset_value: float = 0.0
    start_date: date
    end_date: date | None = None


class OverrideUpdate(BaseModel):
    source: str | None = None
    multiplier: float | None = None
    offset_value: float | None = None
    start_date: date | None = None
    end_date: date | None = None
    is_active: bool | None = None


class OverrideOut(BaseModel):
    id: uuid.UUID
    nutrient_key: str
    source: str
    multiplier: float
    offset_value: float
    start_date: date
    end_date: date | None
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}
