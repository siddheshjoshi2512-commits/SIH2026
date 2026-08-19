from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.core.config import settings

# For PostgreSQL on Neon, using psycopg2 driver
SQLALCHEMY_DATABASE_URL = settings.DATABASE_URL

# For SQLite fallback during development, connect_args={'check_same_thread': False} is needed,
# but for Neon PostgreSQL, we don't need connect_args. We handle it conditionally.
if SQLALCHEMY_DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
    )
else:
    # Ensure SSL for Neon
    engine = create_engine(SQLALCHEMY_DATABASE_URL, pool_pre_ping=True)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
