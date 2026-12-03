from __future__ import annotations

import json
import logging
import os
from datetime import date
from urllib.parse import urlsplit

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import AdminLegalSource, User
from app.security import hash_password

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/admin", tags=["Admin source management"])


def require_admin(current_user: User = Depends(get_current_user)) -> User:
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Administrator access required.")
    return current_user


class SourcePayload(BaseModel):
    act_title: str = Field(min_length=3, max_length=180)
    act_number: str = Field(default="", max_length=100)
    section: str = Field(min_length=1, max_length=100)
    section_title: str = Field(min_length=2, max_length=220)
    excerpt: str = Field(min_length=20, max_length=12000)
    plain_language_note: str = Field(min_length=20, max_length=3000)
    plain_language_note_bn: str = Field(default="", max_length=3000)
    keywords: list[str] = Field(default_factory=list, max_length=40)
    source_url: str = Field(min_length=8, max_length=500)
    source_publisher: str = Field(min_length=2, max_length=220)
    accessed_on: str = Field(default_factory=lambda: date.today().isoformat(), max_length=10)

    @field_validator("source_url")
    @classmethod
    def validate_http_url(cls, value: str) -> str:
        parsed = urlsplit(value.strip())
        if parsed.scheme not in {"http", "https"} or not parsed.netloc:
            raise ValueError("Source URL must be an http or https URL.")
        return value.strip()

    @field_validator("accessed_on")
    @classmethod
    def validate_accessed_on(cls, value: str) -> str:
        try:
            parsed = date.fromisoformat(value)
        except (TypeError, ValueError):
            raise ValueError("Accessed on must be a valid YYYY-MM-DD date.")
        if parsed.isoformat() != value:
            raise ValueError("Accessed on must use YYYY-MM-DD format.")
        return value

    @field_validator("keywords")
    @classmethod
    def clean_keywords(cls, values: list[str]) -> list[str]:
        return [item.strip()[:60] for item in values if item.strip()][:40]


def serialize_source(item: AdminLegalSource) -> dict:
    try:
        keywords = json.loads(item.keywords_json)
    except (TypeError, json.JSONDecodeError):
        keywords = []
    return {
        "id": item.id,
        "act_title": item.act_title,
        "act_number": item.act_number,
        "section": item.section,
        "section_title": item.section_title,
        "excerpt": item.excerpt,
        "plain_language_note": item.plain_language_note,
        "plain_language_note_bn": item.plain_language_note_bn,
        "keywords": keywords,
        "source_url": item.source_url,
        "source_publisher": item.source_publisher,
        "source_status": item.source_status,
        "accessed_on": item.accessed_on,
        "is_active": item.is_active,
    }


def ensure_environment_admin(db: Session) -> None:
    """Create the first admin only when explicit credentials are supplied in backend/.env."""
    email = os.getenv("ADMIN_EMAIL", "").strip().lower()
    password = os.getenv("ADMIN_PASSWORD", "")
    full_name = os.getenv("ADMIN_FULL_NAME", "Legal Copilot Admin").strip() or "Legal Copilot Admin"

    if not email and not password:
        return
    if not email or len(password) < 12:
        logger.warning("Admin bootstrap skipped: set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters.")
        return

    existing = db.scalar(select(User).where(User.email == email))
    if existing is not None:
        if existing.role != "admin":
            logger.warning("Admin bootstrap email already belongs to a non-admin account; choose a separate ADMIN_EMAIL.")
        return

    db.add(User(
        full_name=full_name[:100],
        email=email,
        password_hash=hash_password(password),
        role="admin",
        is_active=True,
    ))
    db.commit()
    logger.info("Environment-configured Legal Copilot admin account created.")


def _create_model(payload: SourcePayload) -> AdminLegalSource:
    data = payload.model_dump()
    keywords = data.pop("keywords")
    data["keywords_json"] = json.dumps(keywords, ensure_ascii=False)
    return AdminLegalSource(**data)


@router.get("/sources")
def list_admin_sources(
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    rows = db.scalars(
        select(AdminLegalSource).where(AdminLegalSource.is_active.is_(True)).order_by(AdminLegalSource.id.desc())
    ).all()
    return [serialize_source(item) for item in rows]


@router.post("/sources", status_code=status.HTTP_201_CREATED)
def create_admin_source(
    payload: SourcePayload,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    item = _create_model(payload)
    db.add(item)
    db.commit()
    db.refresh(item)
    return serialize_source(item)


@router.put("/sources/{source_id}")
def update_admin_source(
    source_id: int,
    payload: SourcePayload,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    item = db.get(AdminLegalSource, source_id)
    if item is None or not item.is_active:
        raise HTTPException(status_code=404, detail="Managed source not found.")
    data = payload.model_dump()
    data["keywords_json"] = json.dumps(data.pop("keywords"), ensure_ascii=False)
    for key, value in data.items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return serialize_source(item)


@router.delete("/sources/{source_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_admin_source(
    source_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    item = db.get(AdminLegalSource, source_id)
    if item is None or not item.is_active:
        raise HTTPException(status_code=404, detail="Managed source not found.")
    item.is_active = False
    db.commit()
    return None
