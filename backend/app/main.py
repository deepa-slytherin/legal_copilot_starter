from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

# Import models before create_all so every table is registered on Base.metadata.
from app import models as _models
from app.auth import router as auth_router
from app.database import Base, SessionLocal, engine
from app.history import router as history_router
from app.lawyer_directory import router as lawyer_router, seed_demo_lawyers
from app.retrieval import load_sources, retrieve_passages


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    # Seed fictional demo profiles only. No real lawyer identity or credential is implied.
    with SessionLocal() as db:
        seed_demo_lawyers(db)
    yield


app = FastAPI(
    title="Legal Copilot API",
    description="Bangladesh-focused legal information and document assistance academic prototype.",
    version="0.5.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(lawyer_router)
app.include_router(history_router)


DISCLAIMER = (
    "This is general legal information for learning, not legal advice. "
    "The source text and its current applicability should be checked with a qualified legal professional."
)


class LegalQuestionRequest(BaseModel):
    question: str = Field(
        min_length=5,
        max_length=1000,
        description="Legal question in English",
    )

    @field_validator("question", mode="before")
    @classmethod
    def trim_question(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value


@app.get("/")
async def root():
    return {
        "message": "Legal Copilot backend is running.",
        "version": "0.5.0",
    }


@app.get("/api/health")
async def health_check():
    return {
        "status": "ok",
        "project": "Legal Copilot",
        "message": "Backend connection successful.",
        "knowledge_base_chunks": len(load_sources()),
    }


@app.get("/api/sources")
async def list_sources():
    """List source metadata currently loaded in the demo corpus."""
    chunks = load_sources()

    return {
        "count": len(chunks),
        "sources": [
            {
                "chunk_id": item["chunk_id"],
                "title": item["act_title"],
                "act_number": item["act_number"],
                "section": item["section"],
                "section_title": item["section_title"],
                "source_url": item["source_url"],
                "source_status": item["source_status"],
            }
            for item in chunks
        ],
    }


@app.post("/api/questions/ask")
async def ask_legal_question(request: LegalQuestionRequest):
    passages = retrieve_passages(request.question, top_k=4)

    if not passages:
        return {
            "status": "insufficient_source",
            "question": request.question,
            "answer": None,
            "answer_type": None,
            "message": (
                "The current demo knowledge base does not contain a sufficiently relevant source for this question. "
                "No legal answer was generated. Try a question about leases, rental agreements, lease registration, "
                "lease duration or lessor/lessee responsibilities."
            ),
            "retrieval": {
                "method": "keyword_overlap",
                "matched_chunks": 0,
            },
            "sources": [],
            "disclaimer": DISCLAIMER,
            "limitations": [
                "The knowledge base is a small demonstration corpus, not a complete Bangladesh legal database.",
                "The system uses keyword retrieval, not embedding/vector search.",
                "No LLM-generated answer is used in this prototype.",
            ],
        }

    answer = "\\n\\n".join(
        f"{item['section']} — {item['plain_language_note']}"
        for item in passages
    )

    sources = [
        {
            "chunk_id": item["chunk_id"],
            "title": item["act_title"],
            "act_number": item["act_number"],
            "section": item["section"],
            "section_title": item["section_title"],
            "excerpt": item["excerpt"],
            "source_url": item["source_url"],
            "source_publisher": item["source_publisher"],
            "relevance_score": item["relevance_score"],
            "matched_terms": item["matched_terms"],
            "source_status": item["source_status"],
            "accessed_on": item["accessed_on"],
        }
        for item in passages
    ]

    return {
        "status": "grounded_prototype",
        "question": request.question,
        "answer": answer,
        "answer_type": "curated_source_summary_not_ai_generated",
        "retrieval": {
            "method": "keyword_overlap",
            "matched_chunks": len(passages),
        },
        "sources": sources,
        "disclaimer": DISCLAIMER,
        "limitations": [
            "This demonstration uses simple keyword retrieval, not embedding/vector search.",
            "The answer consists of curated plain-language notes attached to retrieved passages; an LLM answer-generation component is not integrated.",
            "The knowledge base covers selected lease provisions only, not all Bangladesh laws or all tenancy issues.",
        ],
    }
