"""add user location address

Revision ID: bf80ed087323
Revises: 820354e31af8
Create Date: 2026-01-25 06:07:06.250153

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'bf80ed087323'
down_revision: Union[str, None] = '820354e31af8'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('users', sa.Column('location_address', sa.String(length=500), nullable=True))


def downgrade() -> None:
    op.drop_column('users', 'location_address')
