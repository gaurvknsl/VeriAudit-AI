"""Shared ORM metadata, independent of the configured runtime database."""

from sqlalchemy.orm import declarative_base

Base = declarative_base()
