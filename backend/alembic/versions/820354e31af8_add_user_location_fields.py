"""add user location fields

Revision ID: 820354e31af8
Revises: 005_add_product_likes
Create Date: 2026-01-25 05:37:47.529748

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '820354e31af8'
down_revision: Union[str, None] = '005_add_product_likes'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('users', sa.Column('location_lat', sa.Float(), nullable=True))
    op.add_column('users', sa.Column('location_lon', sa.Float(), nullable=True))


def downgrade() -> None:
    op.drop_column('users', 'location_lon')
    op.drop_column('users', 'location_lat')
