"""initial schema

Revision ID: 0001
Revises:
Create Date: 2026-06-22

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("email", sa.String(255), nullable=False, unique=True),
        sa.Column("hashed_password", sa.String(255), nullable=False),
        sa.Column("name", sa.String(255), nullable=False),
        sa.Column("birthday", sa.Date, nullable=False),
        sa.Column("gender", sa.String(1), nullable=False),
        sa.Column("weight_kg", sa.Float, nullable=False),
        sa.Column("height_cm", sa.Float, nullable=False),
        sa.Column("activity_level", sa.String(20), nullable=False, server_default="moderate"),
        sa.Column("muscle_goal", sa.String(20), nullable=False, server_default="maintain"),
        sa.Column("weight_goal", sa.String(20), nullable=False, server_default="maintain"),
        sa.Column("is_pregnant", sa.Boolean, nullable=False, server_default="false"),
        sa.Column("is_lactating", sa.Boolean, nullable=False, server_default="false"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )

    op.create_table(
        "meals",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("meal_date", sa.Date, nullable=False),
        sa.Column("logged_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("name", sa.String(255), nullable=True),
        sa.Column("input_type", sa.String(20), nullable=False),
        sa.Column("raw_input", sa.Text, nullable=True),
        sa.Column("image_url", sa.Text, nullable=True),
        sa.Column("ai_description", sa.Text, nullable=True),
    )
    op.create_index("ix_meals_user_date", "meals", ["user_id", "meal_date"])

    op.create_table(
        "meal_nutrients",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("meal_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("meals.id", ondelete="CASCADE"), nullable=False),
        sa.Column("nutrient_key", sa.String(80), nullable=False),
        sa.Column("amount", sa.Float, nullable=False),
        sa.Column("unit", sa.String(20), nullable=False),
        sa.UniqueConstraint("meal_id", "nutrient_key", name="uq_meal_nutrient"),
    )

    op.create_table(
        "feedback_overrides",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("nutrient_key", sa.String(80), nullable=False),
        sa.Column("source", sa.Text, nullable=False),
        sa.Column("multiplier", sa.Float, nullable=False, server_default="1.0"),
        sa.Column("offset_value", sa.Float, nullable=False, server_default="0.0"),
        sa.Column("start_date", sa.Date, nullable=False),
        sa.Column("end_date", sa.Date, nullable=True),
        sa.Column("is_active", sa.Boolean, nullable=False, server_default="true"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_overrides_user_active", "feedback_overrides", ["user_id", "is_active"])


def downgrade() -> None:
    op.drop_table("feedback_overrides")
    op.drop_table("meal_nutrients")
    op.drop_table("meals")
    op.drop_table("users")
