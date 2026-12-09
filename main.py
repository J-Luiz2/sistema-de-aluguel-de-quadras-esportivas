from fastapi import FastAPI
from pydantic import BaseModel, Field
import asyncpg
from fastapi import FastAPI
from pydantic import BaseModel
import asyncpg
import bcrypt

app = FastAPI()

async def get_db_connection():
    return await asyncpg.connect(
    user="postgres",
    password="admin",
    database="sistema-de-aluguel-de-quadras-esportivas",
    host="localhost"
    )

class Usuario(BaseModel):
    name: str
    email: str
    password: str
    telefone: str
    tipo_usuario: str


@app.get("/status")
def root():
    return {"message": "API Funcionando!"}

@app.post("/usuarios")
async def create_usuario(usuario: Usuario):
    senha_hash = bcrypt.hashpw(usuario.password.encode(), bcrypt.gensalt()).decode()
    conn = await get_db_connection()
    await conn.execute(
        "INSERT INTO usuario (nome, email, senha_hash, telefone, tipo_usuario) VALUES ($1, $2, $3, $4, $5)",
        usuario.name, usuario.email, senha_hash, usuario.telefone, usuario.tipo_usuario
    )

    await conn.close()
    return {"message": "Usuário criado com sucesso!"}
