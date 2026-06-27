import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.feedback_override import FeedbackOverride
from app.models.user import User
from app.routers.deps import get_current_user
from app.schemas.override import OverrideCreate, OverrideOut, OverrideUpdate

router = APIRouter(prefix="/overrides", tags=["overrides"])


@router.get("", response_model=list[OverrideOut])
async def list_overrides(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(FeedbackOverride)
        .where(FeedbackOverride.user_id == current_user.id)
        .order_by(FeedbackOverride.created_at.desc())
    )
    return [OverrideOut.model_validate(o) for o in result.scalars().all()]


@router.post("", response_model=OverrideOut, status_code=201)
async def create_override(
    body: OverrideCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    override = FeedbackOverride(
        id=uuid.uuid4(),
        user_id=current_user.id,
        **body.model_dump(),
    )
    db.add(override)
    await db.flush()
    return OverrideOut.model_validate(override)


@router.put("/{override_id}", response_model=OverrideOut)
async def update_override(
    override_id: uuid.UUID,
    body: OverrideUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    override = await _get_owned(override_id, current_user.id, db)
    for field, value in body.model_dump(exclude_none=True).items():
        setattr(override, field, value)
    await db.flush()
    return OverrideOut.model_validate(override)


@router.delete("/{override_id}")
async def delete_override(
    override_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    override = await _get_owned(override_id, current_user.id, db)
    await db.delete(override)
    return {"success": True}


async def _get_owned(override_id: uuid.UUID, user_id: uuid.UUID, db: AsyncSession) -> FeedbackOverride:
    override = await db.scalar(
        select(FeedbackOverride).where(
            FeedbackOverride.id == override_id,
            FeedbackOverride.user_id == user_id,
        )
    )
    if not override:
        raise HTTPException(status_code=404, detail="Override not found")
    return override
