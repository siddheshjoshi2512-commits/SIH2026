from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.db.database import engine
from app.models import domain

from app.api.endpoints import auth, intake, officers, citizens

# Create tables (In a real app, use Alembic for migrations instead)
domain.Base.metadata.create_all(bind=engine)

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

@app.get("/")
def root():
    return {"message": "Welcome to GovFlow API. Visit /docs for Swagger documentation."}
