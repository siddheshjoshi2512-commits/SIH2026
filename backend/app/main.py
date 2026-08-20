from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.database import engine
from app.models import domain

from app.api.endpoints import auth, intake, officers, citizens, ai_features

# Create tables (In a real app, use Alembic for migrations instead)
domain.Base.metadata.create_all(bind=engine)

# Temporary migration
from sqlalchemy import text
with engine.connect() as conn:
    try:
        conn.execute(text("ALTER TABLE documents ADD COLUMN IF NOT EXISTS service_type VARCHAR;"))
        conn.execute(text("ALTER TABLE documents ADD COLUMN IF NOT EXISTS remarks VARCHAR;"))
        conn.execute(text("ALTER TABLE documents ADD COLUMN IF NOT EXISTS citizen_id INTEGER REFERENCES users(id);"))
        conn.execute(text("ALTER TABLE documents ADD COLUMN IF NOT EXISTS department VARCHAR;"))
        conn.execute(text("ALTER TABLE documents ADD COLUMN IF NOT EXISTS is_flagged_duplicate BOOLEAN DEFAULT FALSE;"))
        conn.commit()
    except Exception as e:
        print("Migration note:", e)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Backend API for GovFlow - AI Government-File Copilot",
    version="0.1.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Update for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(intake.router, prefix="/api/intake", tags=["intake"])
app.include_router(officers.router, prefix="/api/officers", tags=["officers"])
app.include_router(citizens.router, prefix="/api/citizens", tags=["citizens"])
app.include_router(ai_features.router, prefix="/api/ai", tags=["ai"])

@app.get("/")
def root():
    return {"message": "Welcome to GovFlow API. Visit /docs for Swagger documentation."}

@app.post("/api/dev/reset-db", tags=["dev"])
def reset_database():
    """DEV ONLY: Drop all tables and recreate. Wipes all users, documents, audit logs."""
    domain.Base.metadata.drop_all(bind=engine)
    domain.Base.metadata.create_all(bind=engine)
    return {"message": "Database wiped and recreated successfully."}
