# Conexão com o banco de dados (PostgreSQL) usando SQLAlchemy (ORM)
import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

# Lê o arquivo .env (só existe na sua máquina; no servidor as variáveis vêm do painel)
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError(
        "A variável de ambiente DATABASE_URL não foi configurada. "
        "Copie o arquivo .env.example para .env e preencha."
    )

# Alguns serviços (Render, Heroku) entregam a URL começando com "postgres://",
# mas o SQLAlchemy só aceita "postgresql://"
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

# pool_pre_ping testa a conexão antes de usar (bancos na nuvem derrubam conexões paradas)
engine = create_engine(DATABASE_URL, pool_pre_ping=True)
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
