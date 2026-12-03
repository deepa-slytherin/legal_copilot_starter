from __future__ import annotations

import os

# The application validates SECRET_KEY during import. CI uses this test-only key;
# a local backend/.env, when present, remains the source for a developer run.
os.environ.setdefault(
    "SECRET_KEY",
    "legal-copilot-automated-tests-only-secret-key-2026",
)

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.lawyer_directory import seed_demo_lawyers
from app.main import app


@pytest.fixture
def db_session() -> Session:
    """Create a fresh in-memory database for every test."""
    engine = create_engine(
        "sqlite+pysqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(bind=engine)
    testing_session = sessionmaker(
        bind=engine,
        autoflush=False,
        autocommit=False,
    )
    session = testing_session()
    seed_demo_lawyers(session)

    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)
        engine.dispose()


@pytest.fixture
def client(db_session: Session):
    """Use the isolated database without running the production app lifespan."""
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    test_client = TestClient(app)
    try:
        yield test_client
    finally:
        test_client.close()
        app.dependency_overrides.clear()
