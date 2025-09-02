"""Initial migration - Create users table

Revision ID: 001
Revises: 
Create Date: 2024-09-02 12:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from datetime import datetime

# revision identifiers, used by Alembic.
revision = '001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Créer la table users
    op.create_table(
        'users',
        sa.Column('id', sa.Integer(), primary_key=True, index=True),
        sa.Column('email', sa.String(), unique=True, index=True, nullable=False),
        sa.Column('hashed_password', sa.String(), nullable=False),
        sa.Column('nom_complet', sa.String(), nullable=True),
        sa.Column('role', sa.String(), default='utilisateur', nullable=False),
        sa.Column('is_active', sa.Boolean(), default=True),
        sa.Column('date_creation', sa.DateTime(), default=datetime.utcnow),
        sa.Column('derniere_connexion', sa.DateTime(), nullable=True),
    )


def downgrade() -> None:
    # Supprimer la table users
    op.drop_table('users')