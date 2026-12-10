from datetime import date, datetime, time, timedelta
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel
import asyncpg
import bcrypt
import jwt

app = FastAPI()

# Permite que o frontend React (Vite) acesse a API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=[""],
    allow_headers=[""],
)

CHAVE_SECRETA = "minha-chave-do-quadrafacil-troque-depois"
oauth2 = OAuth2PasswordBearer(tokenUrl="/login")


async def get_db_connection():
    return await asyncpg.connect(
        user="postgres",
        password="admin",
        database="sistema-de-aluguel-de-quadras-esportivas",
        host="localhost"
    )


# Lê o token e devolve o id do usuário logado (usado nas rotas protegidas)
def usuario_logado(token: str = Depends(oauth2)):
    try:
        dados = jwt.decode(token, CHAVE_SECRETA, algorithms=["HS256"])
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Token inválido ou expirado")
    return int(dados["sub"])


# ---------------- MODELOS ----------------

class Usuario(BaseModel):
    name: str
    email: str
    password: str
    telefone: str
    tipo_usuario: str 

class Estabelecimento(BaseModel):
    nome: str
    descricao: str
    endereco: str
    telefone: str
    status: str = "ativo"

class Quadra(BaseModel):
    estabelecimento_id: int
    nome: str
    modalidade: str
    descricao: str
    capacidade: int
    preco_base: float
    status: str = "ativa"

class RegraHorario(BaseModel):
    dia_semana: int  
    hora_inicio: time
    hora_fim: time  
    duracao_minutos: int
    intervalo_minutos: int = 0
    valor: float

class Reserva(BaseModel):
    horario_id: int


@app.get("/status")
def root():
    return {"message": "API Funcionando!"}


# ---------------- USUÁRIOS E LOGIN ----------------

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

@app.post("/login")
async def login(form: OAuth2PasswordRequestForm = Depends()):
    conn = await get_db_connection()
    usuario = await conn.fetchrow("SELECT * FROM usuario WHERE email = $1", form.username)
    await conn.close()

    if usuario is None or not bcrypt.checkpw(form.password.encode(), usuario["senha_hash"].encode()):
        raise HTTPException(status_code=401, detail="E-mail ou senha incorretos")

    token = jwt.encode(
        {"sub": str(usuario["id"]), "exp": datetime.utcnow() + timedelta(hours=8)},
        CHAVE_SECRETA, algorithm="HS256"
    )
    return {"access_token": token, "token_type": "bearer", "tipo_usuario": usuario["tipo_usuario"]}

@app.get("/usuarios/me")
async def meu_perfil(usuario_id: int = Depends(usuario_logado)):
    conn = await get_db_connection()
    usuario = await conn.fetchrow(
        "SELECT id, nome, email, telefone, tipo_usuario FROM usuario WHERE id = $1", usuario_id
    )
    await conn.close()
    return dict(usuario)


# ---------------- ESTABELECIMENTOS ----------------

@app.get("/estabelecimentos")
async def listar_estabelecimentos():
    conn = await get_db_connection()
    estabelecimentos = await conn.fetch("SELECT * FROM estabelecimento ORDER BY nome")
    await conn.close()
    return [dict(e) for e in estabelecimentos]

@app.get("/estabelecimentos/{id}")
async def buscar_estabelecimento(id: int):
    conn = await get_db_connection()
    estabelecimento = await conn.fetchrow("SELECT * FROM estabelecimento WHERE id = $1", id)
    await conn.close()
    if estabelecimento is None:
        raise HTTPException(status_code=404, detail="Estabelecimento não encontrado")
    return dict(estabelecimento)

@app.post("/estabelecimentos")
async def criar_estabelecimento(estab: Estabelecimento, usuario_id: int = Depends(usuario_logado)):
    conn = await get_db_connection()
    await conn.execute(
        "INSERT INTO estabelecimento (proprietario_id, nome, descricao, endereco, telefone, status) VALUES ($1, $2, $3, $4, $5, $6)",
        usuario_id, estab.nome, estab.descricao, estab.endereco, estab.telefone, estab.status
    )
    await conn.close()
    return {"message": "Estabelecimento criado com sucesso!"}

@app.put("/estabelecimentos/{id}")
async def editar_estabelecimento(id: int, estab: Estabelecimento, usuario_id: int = Depends(usuario_logado)):
    conn = await get_db_connection()
    resultado = await conn.execute(
        "UPDATE estabelecimento SET nome = $1, descricao = $2, endereco = $3, telefone = $4, status = $5 WHERE id = $6 AND proprietario_id = $7",
        estab.nome, estab.descricao, estab.endereco, estab.telefone, estab.status, id, usuario_id
    )
    await conn.close()
    if resultado == "UPDATE 0":
        raise HTTPException(status_code=404, detail="Estabelecimento não encontrado ou não é seu")
    return {"message": "Estabelecimento atualizado com sucesso!"}

@app.delete("/estabelecimentos/{id}")
async def excluir_estabelecimento(id: int, usuario_id: int = Depends(usuario_logado)):
    conn = await get_db_connection()
    resultado = await conn.execute(
        "DELETE FROM estabelecimento WHERE id = $1 AND proprietario_id = $2", id, usuario_id
    )
    await conn.close()
    if resultado == "DELETE 0":
        raise HTTPException(status_code=404, detail="Estabelecimento não encontrado ou não é seu")
    return {"message": "Estabelecimento excluído com sucesso!"}


# ---------------- QUADRAS ----------------

@app.get("/quadras")
async def listar_quadras(modalidade: str = ""):
    conn = await get_db_connection()
    quadras = await conn.fetch(
        "SELECT * FROM quadra WHERE status = 'ativa' AND modalidade ILIKE $1 ORDER BY preco_base",
        f"%{modalidade}%"
    )
    await conn.close()
    return [dict(q) for q in quadras]

@app.get("/quadras/{id}")
async def buscar_quadra(id: int):
    conn = await get_db_connection()
    quadra = await conn.fetchrow("SELECT * FROM quadra WHERE id = $1", id)
    await conn.close()
    if quadra is None:
        raise HTTPException(status_code=404, detail="Quadra não encontrada")
    return dict(quadra)

@app.post("/quadras")
async def criar_quadra(quadra: Quadra, usuario_id: int = Depends(usuario_logado)):
    conn = await get_db_connection()
    await conn.execute(
        "INSERT INTO quadra (estabelecimento_id, nome, modalidade, descricao, capacidade, preco_base, status) VALUES ($1, $2, $3, $4, $5, $6, $7)",
        quadra.estabelecimento_id, quadra.nome, quadra.modalidade, quadra.descricao,
        quadra.capacidade, quadra.preco_base, quadra.status
    )
    await conn.close()
    return {"message": "Quadra criada com sucesso!"}

@app.put("/quadras/{id}")
async def editar_quadra(id: int, quadra: Quadra, usuario_id: int = Depends(usuario_logado)):
    conn = await get_db_connection()
    resultado = await conn.execute(
        "UPDATE quadra SET nome = $1, modalidade = $2, descricao = $3, capacidade = $4, preco_base = $5, status = $6 WHERE id = $7",
        quadra.nome, quadra.modalidade, quadra.descricao, quadra.capacidade,
        quadra.preco_base, quadra.status, id
    )
    await conn.close()
    if resultado == "UPDATE 0":
        raise HTTPException(status_code=404, detail="Quadra não encontrada")
    return {"message": "Quadra atualizada com sucesso!"}

@app.delete("/quadras/{id}")
async def excluir_quadra(id: int, usuario_id: int = Depends(usuario_logado)):
    conn = await get_db_connection()
    resultado = await conn.execute("DELETE FROM quadra WHERE id = $1", id)
    await conn.close()
    if resultado == "DELETE 0":
        raise HTTPException(status_code=404, detail="Quadra não encontrada")
    return {"message": "Quadra excluída com sucesso!"}


# ---------------- AGENDA E HORÁRIOS ----------------

@app.post("/quadras/{id}/regras-horario")
async def criar_regra(id: int, regra: RegraHorario, usuario_id: int = Depends(usuario_logado)):
    conn = await get_db_connection()
    await conn.execute(
        "INSERT INTO regrahorario (quadra_id, dia_semana, hora_inicio, hora_fim, duracao_minutos, intervalo_minutos, valor) VALUES ($1, $2, $3, $4, $5, $6, $7)",
        id, regra.dia_semana, regra.hora_inicio, regra.hora_fim,
        regra.duracao_minutos, regra.intervalo_minutos, regra.valor
    )

    criados = 0
    for i in range(31):
        dia = date.today() + timedelta(days=i)
        if dia.weekday() != regra.dia_semana: 
            continue

        inicio = datetime.combine(dia, regra.hora_inicio)
        fim_do_dia = datetime.combine(dia, regra.hora_fim)
        if fim_do_dia <= inicio: 
            fim_do_dia += timedelta(days=1)

        while inicio + timedelta(minutes=regra.duracao_minutos) <= fim_do_dia:
            fim = inicio + timedelta(minutes=regra.duracao_minutos)
            if inicio > datetime.now(): 
                await conn.execute(
                    "INSERT INTO horario (quadra_id, data, hora_inicio, hora_fim, valor, status) VALUES ($1, $2, $3, $4, $5, 'disponivel')",
                    id, inicio.date(), inicio.time(), fim.time(), regra.valor
                )
                criados += 1
            inicio = fim + timedelta(minutes=regra.intervalo_minutos)

    await conn.close()
    return {"message": f"Regra criada e {criados} horários gerados!"}

@app.get("/quadras/{id}/regras-horario")
async def listar_regras(id: int):
    conn = await get_db_connection()
    regras = await conn.fetch("SELECT * FROM regrahorario WHERE quadra_id = $1 ORDER BY dia_semana", id)
    await conn.close()
    return [dict(r) for r in regras]

@app.get("/quadras/{id}/horarios")
async def consultar_horarios(id: int):
    conn = await get_db_connection()
    horarios = await conn.fetch(
        "SELECT * FROM horario WHERE quadra_id = $1 AND data >= CURRENT_DATE ORDER BY data, hora_inicio", id
    )
    await conn.close()
    return [dict(h) for h in horarios]

@app.patch("/horarios/{id}/bloquear")
async def bloquear_horario(id: int, usuario_id: int = Depends(usuario_logado)):
    conn = await get_db_connection()
    resultado = await conn.execute(
        "UPDATE horario SET status = 'bloqueado' WHERE id = $1 AND status = 'disponivel'", id
    )
    await conn.close()
    if resultado == "UPDATE 0":
        raise HTTPException(status_code=400, detail="Horário não encontrado ou não está disponível")
    return {"message": "Horário bloqueado!"}


# ---------------- RESERVAS ----------------

@app.post("/reservas")
async def criar_reserva(reserva: Reserva, usuario_id: int = Depends(usuario_logado)):
    conn = await get_db_connection()
    valor = await conn.fetchval(
        "UPDATE horario SET status = 'reservado' WHERE id = $1 AND status = 'disponivel' AND (data + hora_inicio) > NOW() RETURNING valor",
        reserva.horario_id
    )

    if valor is None:
        await conn.close()
        raise HTTPException(status_code=400, detail="Horário indisponível")

    await conn.execute(
        "INSERT INTO reserva (usuario_id, horario_id, valor, status) VALUES ($1, $2, $3, 'confirmada')",
        usuario_id, reserva.horario_id, valor
    )

    await conn.close()
    return {"message": "Reserva confirmada!", "valor": valor}

@app.get("/reservas/minhas")
async def minhas_reservas(usuario_id: int = Depends(usuario_logado)):
    conn = await get_db_connection()
    reservas = await conn.fetch(
        """SELECT reserva.*, horario.data, horario.hora_inicio, horario.hora_fim
           FROM reserva JOIN horario ON horario.id = reserva.horario_id
           WHERE reserva.usuario_id = $1
           ORDER BY horario.data DESC""",
        usuario_id
    )
    await conn.close()
    return [dict(r) for r in reservas]

@app.patch("/reservas/{id}/cancelar")
async def cancelar_reserva(id: int, usuario_id: int = Depends(usuario_logado)):
    conn = await get_db_connection()
    reserva = await conn.fetchrow(
        """SELECT reserva.*, horario.data, horario.hora_inicio
           FROM reserva JOIN horario ON horario.id = reserva.horario_id
           WHERE reserva.id = $1 AND reserva.usuario_id = $2 AND reserva.status = 'confirmada'""",
        id, usuario_id
    )
    if reserva is None:
        await conn.close()
        raise HTTPException(status_code=404, detail="Reserva não encontrada")

    inicio = datetime.combine(reserva["data"], reserva["hora_inicio"])
    if datetime.now() > inicio - timedelta(hours=2):
        await conn.close()
        raise HTTPException(status_code=400, detail="Cancelamento permitido só até 2 horas antes")

    await conn.execute(
        "UPDATE reserva SET status = 'cancelada', data_cancelamento = NOW() WHERE id = $1", id
    )
    await conn.execute(
        "UPDATE horario SET status = 'disponivel' WHERE id = $1", reserva["horario_id"]
    )
    await conn.close()
    return {"message": "Reserva cancelada com sucesso!"}