import os
import uuid
from datetime import date

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.config import settings
from app.database import get_db
from app.models.meal import Meal, MealNutrient
from app.models.user import User
from app.routers.deps import get_current_user
from app.schemas.meal import MealCreate, MealOut, MealUpdate, NutrientEstimate
from app.services import ollama_service
from app.utils.nutrition_constants import NUTRIENT_UNITS

router = APIRouter(prefix="/meals", tags=["meals"])


@router.post("/parse/image", response_model=NutrientEstimate)
async def parse_image(
    file: UploadFile = File(...),
    context_file: UploadFile | None = File(None),
    current_user: User = Depends(get_current_user),
):
    content = await file.read()
    if len(content) > settings.max_image_size_mb * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image too large")
    context_content: bytes | None = None
    if context_file:
        context_content = await context_file.read()
    description, nutrients, uncertainty = await ollama_service.analyze_image(content, context_content)
    return NutrientEstimate(description=description, nutrients=nutrients, uncertainty_percent=uncertainty)


@router.post("/parse/text", response_model=NutrientEstimate)
async def parse_text(
    body: dict,
    current_user: User = Depends(get_current_user),
):
    text = body.get("text", "")
    if not text.strip():
        raise HTTPException(status_code=400, detail="text is required")
    description, nutrients, uncertainty = await ollama_service.analyze_text(text)
    return NutrientEstimate(description=description, nutrients=nutrients, uncertainty_percent=uncertainty)


@router.post("/parse/voice", response_model=NutrientEstimate)
async def parse_voice(
    body: dict,
    current_user: User = Depends(get_current_user),
):
    transcript = body.get("transcript", "")
    if not transcript.strip():
        raise HTTPException(status_code=400, detail="transcript is required")
    description, nutrients, uncertainty = await ollama_service.analyze_text(transcript)
    return NutrientEstimate(description=description, nutrients=nutrients, uncertainty_percent=uncertainty)


@router.post("", response_model=MealOut, status_code=201)
async def create_meal(
    body: MealCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    meal = Meal(
        id=uuid.uuid4(),
        user_id=current_user.id,
        meal_date=body.meal_date,
        name=body.name,
        input_type=body.input_type,
        raw_input=body.raw_input,
        image_url=body.image_url,
        ai_description=body.ai_description,
    )
    db.add(meal)
    await db.flush()

    for key, amount in body.nutrients.items():
        nutrient = MealNutrient(
            id=uuid.uuid4(),
            meal_id=meal.id,
            nutrient_key=key,
            amount=amount,
            unit=NUTRIENT_UNITS.get(key, ""),
        )
        db.add(nutrient)

    await db.flush()
    await db.refresh(meal, ["nutrients"])
    return MealOut.model_validate(meal)


@router.get("", response_model=list[MealOut])
async def list_meals(
    date: date | None = None,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    q = select(Meal).options(selectinload(Meal.nutrients)).where(Meal.user_id == current_user.id)
    if date:
        q = q.where(Meal.meal_date == date)
    result = await db.execute(q.order_by(Meal.logged_at))
    return [MealOut.model_validate(m) for m in result.scalars().all()]


@router.get("/{meal_id}", response_model=MealOut)
async def get_meal(
    meal_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    meal = await _get_owned_meal(meal_id, current_user.id, db)
    return MealOut.model_validate(meal)


@router.put("/{meal_id}", response_model=MealOut)
async def update_meal(
    meal_id: uuid.UUID,
    body: MealUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    meal = await _get_owned_meal(meal_id, current_user.id, db)

    if body.name is not None:
        meal.name = body.name

    if body.nutrients is not None:
        for n in meal.nutrients:
            await db.delete(n)
        await db.flush()
        for key, amount in body.nutrients.items():
            db.add(MealNutrient(
                id=uuid.uuid4(),
                meal_id=meal.id,
                nutrient_key=key,
                amount=amount,
                unit=NUTRIENT_UNITS.get(key, ""),
            ))

    await db.flush()
    await db.refresh(meal, ["nutrients"])
    return MealOut.model_validate(meal)


@router.delete("/{meal_id}")
async def delete_meal(
    meal_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    meal = await _get_owned_meal(meal_id, current_user.id, db)
    await db.delete(meal)
    return {"success": True}


async def _get_owned_meal(meal_id: uuid.UUID, user_id: uuid.UUID, db: AsyncSession) -> Meal:
    meal = await db.scalar(
        select(Meal).options(selectinload(Meal.nutrients))
        .where(Meal.id == meal_id, Meal.user_id == user_id)
    )
    if not meal:
        raise HTTPException(status_code=404, detail="Meal not found")
    return meal
