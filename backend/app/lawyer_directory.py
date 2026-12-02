from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import LawyerProfile

router = APIRouter(prefix="/api/lawyers", tags=["Lawyer directory"])


class LawyerOut(BaseModel):
    id: int
    display_name: str
    headline: str
    bio: str
    expertise: list[str]
    experience_years: int
    district: str
    court: str
    languages: list[str]
    consultation_modes: list[str]
    fee_amount: int
    fee_currency: str
    fee_unit: str
    fee_note: str
    verification_status: str
    is_demo: bool


def serialize_lawyer(lawyer: LawyerProfile) -> LawyerOut:
    return LawyerOut(
        id=lawyer.id,
        display_name=lawyer.display_name,
        headline=lawyer.headline,
        bio=lawyer.bio,
        expertise=[item.strip() for item in lawyer.expertise.split(",") if item.strip()],
        experience_years=lawyer.experience_years,
        district=lawyer.district,
        court=lawyer.court,
        languages=[item.strip() for item in lawyer.languages.split(",") if item.strip()],
        consultation_modes=[item.strip() for item in lawyer.consultation_modes.split(",") if item.strip()],
        fee_amount=lawyer.fee_amount,
        fee_currency=lawyer.fee_currency,
        fee_unit=lawyer.fee_unit,
        fee_note=lawyer.fee_note,
        verification_status=lawyer.verification_status,
        is_demo=lawyer.is_demo,
    )


@router.get("", response_model=list[LawyerOut])
def list_lawyers(
    q: str | None = Query(default=None, max_length=100),
    expertise: str | None = Query(default=None, max_length=80),
    district: str | None = Query(default=None, max_length=80),
    mode: str | None = Query(default=None, max_length=30),
    max_fee: int | None = Query(default=None, ge=0, le=1000000),
    db: Session = Depends(get_db),
):
    """Search the public demo directory. Fee values are sample figures, not offers."""
    statement = select(LawyerProfile).where(LawyerProfile.is_active.is_(True))

    if q and q.strip():
        term = f"%{q.strip()}%"
        statement = statement.where(
            or_(
                LawyerProfile.display_name.ilike(term),
                LawyerProfile.headline.ilike(term),
                LawyerProfile.bio.ilike(term),
                LawyerProfile.expertise.ilike(term),
            )
        )
    if expertise and expertise.strip():
        statement = statement.where(LawyerProfile.expertise.ilike(f"%{expertise.strip()}%"))
    if district and district.strip():
        statement = statement.where(LawyerProfile.district.ilike(district.strip()))
    if mode and mode.strip():
        statement = statement.where(LawyerProfile.consultation_modes.ilike(f"%{mode.strip()}%"))
    if max_fee is not None:
        statement = statement.where(LawyerProfile.fee_amount <= max_fee)

    lawyers = db.scalars(
        statement.order_by(LawyerProfile.fee_amount.asc(), LawyerProfile.experience_years.desc())
    ).all()
    return [serialize_lawyer(item) for item in lawyers]


@router.get("/{lawyer_id}", response_model=LawyerOut)
def get_lawyer(lawyer_id: int, db: Session = Depends(get_db)):
    lawyer = db.scalar(
        select(LawyerProfile).where(
            LawyerProfile.id == lawyer_id,
            LawyerProfile.is_active.is_(True),
        )
    )
    if lawyer is None:
        raise HTTPException(status_code=404, detail="Lawyer profile not found.")
    return serialize_lawyer(lawyer)


def seed_demo_lawyers(db: Session) -> None:
    """Seed clearly fictional examples so no real lawyer is misrepresented."""
    if db.scalar(select(LawyerProfile.id).limit(1)) is not None:
        return

    samples = [
        {
            "display_name": "Demo Lawyer 01",
            "headline": "Sample profile · Family and personal matters",
            "bio": "Fictional demonstration profile for testing directory filters and profile layouts. Not a real lawyer.",
            "expertise": "Family Law, Mediation, Personal Matters",
            "experience_years": 8,
            "district": "Dhaka",
            "court": "Sample court information",
            "languages": "Bangla, English",
            "consultation_modes": "Online, In-person",
            "fee_amount": 800,
            "fee_note": "Illustrative prototype fee only; not a real quote.",
        },
        {
            "display_name": "Demo Lawyer 02",
            "headline": "Sample profile · Land and property matters",
            "bio": "Fictional demonstration profile for testing property-law search. Not a real lawyer.",
            "expertise": "Property Law, Land Disputes, Tenancy",
            "experience_years": 11,
            "district": "Dhaka",
            "court": "Sample court information",
            "languages": "Bangla",
            "consultation_modes": "Online",
            "fee_amount": 1200,
            "fee_note": "Illustrative prototype fee only; not a real quote.",
        },
        {
            "display_name": "Demo Lawyer 03",
            "headline": "Sample profile · Business and contracts",
            "bio": "Fictional demonstration profile for testing business-law filters. Not a real lawyer.",
            "expertise": "Company Law, Contracts, Commercial Disputes",
            "experience_years": 6,
            "district": "Chattogram",
            "court": "Sample court information",
            "languages": "Bangla, English",
            "consultation_modes": "Online, In-person",
            "fee_amount": 1000,
            "fee_note": "Illustrative prototype fee only; not a real quote.",
        },
        {
            "display_name": "Demo Lawyer 04",
            "headline": "Sample profile · Criminal-law matters",
            "bio": "Fictional demonstration profile for testing criminal-law filters. Not a real lawyer.",
            "expertise": "Criminal Law, Bail, Legal Procedure",
            "experience_years": 13,
            "district": "Rajshahi",
            "court": "Sample court information",
            "languages": "Bangla",
            "consultation_modes": "In-person",
            "fee_amount": 1500,
            "fee_note": "Illustrative prototype fee only; not a real quote.",
        },
        {
            "display_name": "Demo Lawyer 05",
            "headline": "Sample profile · Employment matters",
            "bio": "Fictional demonstration profile for testing employment-law filters. Not a real lawyer.",
            "expertise": "Employment Law, Labour Disputes, Contracts",
            "experience_years": 9,
            "district": "Sylhet",
            "court": "Sample court information",
            "languages": "Bangla, English",
            "consultation_modes": "Online",
            "fee_amount": 900,
            "fee_note": "Illustrative prototype fee only; not a real quote.",
        },
        {
            "display_name": "Demo Lawyer 06",
            "headline": "Sample profile · Consumer and civil matters",
            "bio": "Fictional demonstration profile for testing civil-law filters. Not a real lawyer.",
            "expertise": "Consumer Rights, Civil Litigation, Mediation",
            "experience_years": 5,
            "district": "Khulna",
            "court": "Sample court information",
            "languages": "Bangla",
            "consultation_modes": "Online, In-person",
            "fee_amount": 700,
            "fee_note": "Illustrative prototype fee only; not a real quote.",
        },
    ]

    db.add_all(
        [
            LawyerProfile(
                **sample,
                fee_currency="BDT",
                fee_unit="per 30-minute session",
                verification_status="demo_unverified",
                is_demo=True,
                is_active=True,
            )
            for sample in samples
        ]
    )
    db.commit()
