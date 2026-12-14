# Conexão com o banco de dados (PostgreSQL) usando SQLAlchemy (ORM)
import os

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

# Se quiser trocar usuário/senha/banco, mude aqui (ou crie a variável de ambiente DATABASE_URL)
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError(
        "A variável de ambiente DATABASE_URL não foi configurada."
    )
    
engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine, autoflush=False)


# Todas as tabelas (models) herdam dessa classe
class Base(DeclarativeBase):
    pass


# Entrega uma sessão para cada requisição e fecha no final
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
