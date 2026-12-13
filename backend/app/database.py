import os
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

load_dotenv(".env")
url = os.getenv("DATABASE_URL", "sqlite:///./treelock.db")
engine = create_engine(
    url,
    connect_args=(
        {"check_same_thread": False, "timeout": 20} if url.startswith("sqlite") else {}
    ),
)
SessionLocal = sessionmaker(bind=engine, expire_on_commit=False)
Base = declarative_base()


def db():
    with SessionLocal() as s:
        yield s
