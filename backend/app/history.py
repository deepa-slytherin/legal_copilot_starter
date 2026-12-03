from __future__ import annotations

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import LegalQuestionHistory, User

router = APIRouter(prefix="/api/history", tags=["Private question history"])


class HistoryCreate(BaseModel):
    question: str = Field(min_length=5, max_length=1000)
    answer_summary: str | None = Field(default=None, max_length=4000)
    result_status: str = Field(min_length=2, max_length=40)

    @field_validator("question", mode="before")
    @classmethod
    def trim_question(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value

    @field_validator("answer_summary", mode="before")
    @classmethod
    def trim_answer_summary(cls, value: object) -> object:
        if isinstance(value, str):
            cleaned = value.strip()
            return cleaned or None
        return value

    @field_validator("result_status", mode="before")
    @classmethod
    def trim_result_status(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value


class HistoryItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    question: str
    answer_summary: str | None
    result_status: str
    created_at: datetime


@router.post("", response_model=HistoryItem, status_code=status.HTTP_201_CREATED)
def save_history(
    payload: HistoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    item = LegalQuestionHistory(
        user_id=current_user.id,
        question=payload.question.strip(),
        answer_summary=payload.answer_summary,
        result_status=payload.result_status,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.get("", response_model=list[HistoryItem])
def list_my_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.scalars(
        select(LegalQuestionHistory)
        .where(LegalQuestionHistory.user_id == current_user.id)
        .order_by(LegalQuestionHistory.created_at.desc())
        .limit(100)
    ).all()


@router.delete("/{history_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_my_history_item(
    history_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    item = db.scalar(
        select(LegalQuestionHistory).where(
            LegalQuestionHistory.id == history_id,
            LegalQuestionHistory.user_id == current_user.id,
        )
    )
    if item is None:
        # Do not reveal whether another user's private record exists.
        raise HTTPException(status_code=404, detail="History item not found.")
    db.delete(item)
    db.commit()
    return None


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def delete_all_my_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    items = db.scalars(
        select(LegalQuestionHistory).where(
            LegalQuestionHistory.user_id == current_user.id
        )
    ).all()
    for item in items:
        db.delete(item)
    db.commit()
    return None
