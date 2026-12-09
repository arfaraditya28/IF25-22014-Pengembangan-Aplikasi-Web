"""buat tabel matkul

Revision ID: 64416af33cfc
Revises: 
Create Date: 2026-12-09 15:39:34.753669

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '64416af33cfc'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "matkul",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("kode", sa.String(12), unique=True, nullable=False),
        sa.Column("nama", sa.Text, nullable=False),
        sa.Column("sks", sa.Integer, nullable=False),
    )


def downgrade() -> None:
    op.drop_table("matkul")