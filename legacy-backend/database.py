import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.pool import StaticPool

# PostgreSQL connection string from docker-compose
# Format: postgresql://user:password@host:port/dbname
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://codex_user:codex_password@localhost:5432/codex_d20")

try:
    # Tenta criar a conexão principal (com timeout curto de 3s para evitar travamento prolongado)
    engine = create_engine(DATABASE_URL, connect_args={"connect_timeout": 3})
    # Testa a conexão abrindo-a rapidamente
    with engine.connect() as conn:
        pass
except Exception as e:
    print("[AVISO] Falha ao conectar ao PostgreSQL. Usando SQLite temporario em memoria para fallback offline.")
    DATABASE_URL = "sqlite:///:memory:"
    # StaticPool garante que a mesma instância em memória persista entre conexões do SQLAlchemy
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
