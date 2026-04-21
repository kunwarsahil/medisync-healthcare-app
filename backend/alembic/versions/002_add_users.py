"""Add users table, link doctors and appointments to users

Revision ID: 002_add_users
Revises: 001_initial
Create Date: 2026-04-11 12:00:00.000000
"""
from alembic import op
import sqlalchemy as sa

revision = "002_add_users"
down_revision = "001_initial"
branch_labels = None
depends_on = None


def upgrade():
    # ── 1. Create users table ────────────────────────────────────────────────
    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(), nullable=False),
        sa.Column("email", sa.String(), nullable=False),
        sa.Column("password", sa.String(), nullable=False),
        sa.Column("role", sa.String(), nullable=False, server_default="USER"),
        sa.UniqueConstraint("email", name="uq_users_email"),
    )
    op.create_index("ix_users_id", "users", ["id"])
    op.create_index("ix_users_email", "users", ["email"])

    # ── 2. Add user_id FK to doctors ─────────────────────────────────────────
    with op.batch_alter_table("doctors", schema=None) as batch_op:
        batch_op.add_column(sa.Column("user_id", sa.Integer(), nullable=True))
        batch_op.create_foreign_key(
            "fk_doctors_user_id", "users", ["user_id"], ["id"], ondelete="CASCADE"
        )

    # ── 3. Replace patient_name with patient_id in appointments ──────────────
    with op.batch_alter_table("appointments", schema=None) as batch_op:
        batch_op.add_column(sa.Column("patient_id", sa.Integer(), nullable=True))
        batch_op.create_foreign_key(
            "fk_appointments_patient_id", "users", ["patient_id"], ["id"], ondelete="CASCADE"
        )
        batch_op.drop_column("patient_name")


def downgrade():
    # ── Reverse appointments ─────────────────────────────────────────────────
    with op.batch_alter_table("appointments", schema=None) as batch_op:
        batch_op.add_column(sa.Column("patient_name", sa.String(), nullable=True))
        batch_op.drop_constraint("fk_appointments_patient_id", type_="foreignkey")
        batch_op.drop_column("patient_id")

    # ── Reverse doctors ──────────────────────────────────────────────────────
    with op.batch_alter_table("doctors", schema=None) as batch_op:
        batch_op.drop_constraint("fk_doctors_user_id", type_="foreignkey")
        batch_op.drop_column("user_id")

    # ── Drop users table ─────────────────────────────────────────────────────
    op.drop_index("ix_users_email", table_name="users")
    op.drop_index("ix_users_id", table_name="users")
    op.drop_table("users")
