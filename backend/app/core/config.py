from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "GovFlow API"
    
    # Neon PostgreSQL database URL
    DATABASE_URL: str = "postgresql://user:password@localhost/dbname"
    
    # JWT Settings
    SECRET_KEY: str = "supersecretkey"  # Override via .env
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
