import uuid
from datetime import date, datetime

from pydantic import BaseModel, EmailStr


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    birthday: date
    gender: str
    weight_kg: float
    height_cm: float
    activity_level: str = "moderate"
    muscle_goal: str = "maintain"
    weight_goal: str = "maintain"
    is_pregnant: bool = False
    is_lactating: bool = False


class UserUpdate(BaseModel):
    name: str | None = None
    birthday: date | None = None
    gender: str | None = None
    weight_kg: float | None = None
    height_cm: float | None = None
    activity_level: str | None = None
    muscle_goal: str | None = None
    weight_goal: str | None = None
    is_pregnant: bool | None = None
    is_lactating: bool | None = None


class UserOut(BaseModel):
    id: uuid.UUID
    email: str
    name: str
    birthday: date
    gender: str
    weight_kg: float
    height_cm: float
    activity_level: str
    muscle_goal: str
    weight_goal: str
    is_pregnant: bool
    is_lactating: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
