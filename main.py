import os
from datetime import date, datetime, timedelta, timezone

import bcrypt
import jwt
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from database import Base, engine, get_db
from models import Estabelecimento, Horario, Quadra, RegraHorario, Reserva, Usuario
from schemas import (
    EstabelecimentoEntrada, EstabelecimentoSaida,
    HorarioSaida,
    QuadraEntrada, QuadraSaida,
    RegraEntrada, RegraSaida,
    ReservaEntrada, ReservaSaida,
    UsuarioEntrada, UsuarioSaida,
)

# Cria as tabelas no banco (se ainda não existirem) a partir dos models
Base.metadata.create_all(bind=engine)

app = FastAPI()

# Endereços do front-end que podem acessar a API.
# Em produção, defina FRONTEND_URL com o endereço do site (pode separar vários por vírgula).
origens = ["http://localhost:5173", "http://127.0.0.1:5173"]
for endereco in os.getenv("FRONTEND_URL", "").split(","):
    endereco = endereco.strip().rstrip("/")
    if endereco:
        origens.append(endereco)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origens,
    allow_methods=["*"],
    allow_headers=["*"],
)

CHAVE_SECRETA = os.getenv("CHAVE_SECRETA")
if not CHAVE_SECRETA:
    raise RuntimeError("A variável de ambiente CHAVE_SECRETA não foi configurada (veja o .env.example).")
oauth2 = OAuth2PasswordBearer(tokenUrl="/login")


# ---------------- FUNÇÕES DE AJUDA ----------------

# Servidores na nuvem funcionam em UTC. Como os horários das quadras são no horário
# de Brasília (UTC-3, sem horário de verão), usamos estas funções no lugar de
# datetime.now() e date.today().
FUSO_BRASIL = timezone(timedelta(hours=-3))


def agora() -> datetime:
    return datetime.now(FUSO_BRASIL).replace(tzinfo=None)


def hoje() -> date:
    return agora().date()


# Lê o token e devolve o usuário logado (usado nas rotas protegidas)
def usuario_logado(token: str = Depends(oauth2), db: Session = Depends(get_db)) -> Usuario:
    try:
        dados = jwt.decode(token, CHAVE_SECRETA, algorithms=["HS256"])
    except jwt.PyJWTError:
        raise HTTPException(status_code=401, detail="Token inválido ou expirado")

    usuario = db.get(Usuario, int(dados["sub"]))
    if usuario is None:
        raise HTTPException(status_code=401, detail="Usuário não existe mais")
    return usuario


def exigir_dono(usuario: Usuario):
    if usuario.tipo_usuario != "dono":
        raise HTTPException(status_code=403, detail="Só donos de quadra podem fazer isso")


def buscar_estabelecimento_do_dono(db: Session, id: int, usuario: Usuario) -> Estabelecimento:
    estab = db.get(Estabelecimento, id)
    if estab is None:
        raise HTTPException(status_code=404, detail="Estabelecimento não encontrado")
    if estab.proprietario_id != usuario.id:
        raise HTTPException(status_code=403, detail="Esse estabelecimento não é seu")
    return estab


def buscar_quadra_do_dono(db: Session, id: int, usuario: Usuario) -> Quadra:
    quadra = db.get(Quadra, id)
    if quadra is None:
        raise HTTPException(status_code=404, detail="Quadra não encontrada")
    if quadra.estabelecimento.proprietario_id != usuario.id:
        raise HTTPException(status_code=403, detail="Essa quadra não é sua")
    return quadra


def quadra_tem_reservas(db: Session, quadra_id: int) -> bool:
    reserva = db.query(Reserva).join(Horario).filter(Horario.quadra_id == quadra_id).first()
    return reserva is not None


@app.get("/status")
def status():
    return {"message": "API Funcionando!"}


# ---------------- USUÁRIOS E LOGIN ----------------

@app.post("/usuarios", response_model=UsuarioSaida, status_code=201)
def criar_usuario(dados: UsuarioEntrada, db: Session = Depends(get_db)):
    if db.query(Usuario).filter(Usuario.email == dados.email).first():
        raise HTTPException(status_code=400, detail="Esse e-mail já está cadastrado")

    senha_hash = bcrypt.hashpw(dados.senha.encode(), bcrypt.gensalt()).decode()
    usuario = Usuario(
        nome=dados.nome,
        email=dados.email,
        senha_hash=senha_hash,
        telefone=dados.telefone,
        tipo_usuario=dados.tipo_usuario,
    )
    db.add(usuario)
    db.commit()
    db.refresh(usuario)
    return usuario


@app.post("/login")
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    usuario = db.query(Usuario).filter(Usuario.email == form.username).first()

    senha_ok = False
    if usuario is not None and len(form.password.encode()) <= 72:
        senha_ok = bcrypt.checkpw(form.password.encode(), usuario.senha_hash.encode())

    if not senha_ok:
        raise HTTPException(status_code=401, detail="E-mail ou senha incorretos")

    token = jwt.encode(
        {"sub": str(usuario.id), "exp": datetime.now(timezone.utc) + timedelta(hours=8)},
        CHAVE_SECRETA,
        algorithm="HS256",
    )
    return {
        "access_token": token,
        "token_type": "bearer",
        "tipo_usuario": usuario.tipo_usuario,
        "nome": usuario.nome,
    }


@app.get("/usuarios/me", response_model=UsuarioSaida)
def meu_perfil(usuario: Usuario = Depends(usuario_logado)):
    return usuario


# ---------------- ESTABELECIMENTOS ----------------

@app.get("/estabelecimentos", response_model=list[EstabelecimentoSaida])
def listar_estabelecimentos(db: Session = Depends(get_db)):
    return db.query(Estabelecimento).order_by(Estabelecimento.nome).all()


# Atenção: essa rota precisa vir ANTES de /estabelecimentos/{id}
@app.get("/estabelecimentos/meus", response_model=list[EstabelecimentoSaida])
def meus_estabelecimentos(usuario: Usuario = Depends(usuario_logado), db: Session = Depends(get_db)):
    return (
        db.query(Estabelecimento)
        .filter(Estabelecimento.proprietario_id == usuario.id)
        .order_by(Estabelecimento.nome)
        .all()
    )


@app.get("/estabelecimentos/{id}", response_model=EstabelecimentoSaida)
def buscar_estabelecimento(id: int, db: Session = Depends(get_db)):
    estab = db.get(Estabelecimento, id)
    if estab is None:
        raise HTTPException(status_code=404, detail="Estabelecimento não encontrado")
    return estab


@app.get("/estabelecimentos/{id}/quadras", response_model=list[QuadraSaida])
def quadras_do_estabelecimento(id: int, db: Session = Depends(get_db)):
    return db.query(Quadra).filter(Quadra.estabelecimento_id == id).order_by(Quadra.nome).all()


@app.post("/estabelecimentos", response_model=EstabelecimentoSaida, status_code=201)
def criar_estabelecimento(
    dados: EstabelecimentoEntrada,
    usuario: Usuario = Depends(usuario_logado),
    db: Session = Depends(get_db),
):
    exigir_dono(usuario)
    estab = Estabelecimento(proprietario_id=usuario.id, **dados.model_dump())
    db.add(estab)
    db.commit()
    db.refresh(estab)
    return estab


@app.put("/estabelecimentos/{id}", response_model=EstabelecimentoSaida)
def editar_estabelecimento(
    id: int,
    dados: EstabelecimentoEntrada,
    usuario: Usuario = Depends(usuario_logado),
    db: Session = Depends(get_db),
):
    estab = buscar_estabelecimento_do_dono(db, id, usuario)
    for campo, valor in dados.model_dump().items():
        setattr(estab, campo, valor)
    db.commit()
    db.refresh(estab)
    return estab


@app.delete("/estabelecimentos/{id}")
def excluir_estabelecimento(id: int, usuario: Usuario = Depends(usuario_logado), db: Session = Depends(get_db)):
    estab = buscar_estabelecimento_do_dono(db, id, usuario)
    for quadra in estab.quadras:
        if quadra_tem_reservas(db, quadra.id):
            raise HTTPException(status_code=400, detail="Não dá para excluir: existem reservas nas quadras")
    db.delete(estab)
    db.commit()
    return {"message": "Estabelecimento excluído com sucesso!"}


# ---------------- QUADRAS ----------------

@app.get("/quadras", response_model=list[QuadraSaida])
def listar_quadras(modalidade: str = "", db: Session = Depends(get_db)):
    return (
        db.query(Quadra)
        .join(Estabelecimento)
        .filter(
            Quadra.status == "ativa",
            Estabelecimento.status == "ativo",
            Quadra.modalidade.ilike(f"%{modalidade}%"),
        )
        .order_by(Quadra.preco_base)
        .all()
    )


@app.get("/quadras/{id}", response_model=QuadraSaida)
def buscar_quadra(id: int, db: Session = Depends(get_db)):
    quadra = db.get(Quadra, id)
    if quadra is None:
        raise HTTPException(status_code=404, detail="Quadra não encontrada")
    return quadra


@app.post("/quadras", response_model=QuadraSaida, status_code=201)
def criar_quadra(dados: QuadraEntrada, usuario: Usuario = Depends(usuario_logado), db: Session = Depends(get_db)):
    buscar_estabelecimento_do_dono(db, dados.estabelecimento_id, usuario)
    quadra = Quadra(**dados.model_dump())
    db.add(quadra)
    db.commit()
    db.refresh(quadra)
    return quadra


@app.put("/quadras/{id}", response_model=QuadraSaida)
def editar_quadra(id: int, dados: QuadraEntrada, usuario: Usuario = Depends(usuario_logado), db: Session = Depends(get_db)):
    quadra = buscar_quadra_do_dono(db, id, usuario)
    # O estabelecimento da quadra não muda na edição
    for campo, valor in dados.model_dump(exclude={"estabelecimento_id"}).items():
        setattr(quadra, campo, valor)
    db.commit()
    db.refresh(quadra)
    return quadra


@app.delete("/quadras/{id}")
def excluir_quadra(id: int, usuario: Usuario = Depends(usuario_logado), db: Session = Depends(get_db)):
    quadra = buscar_quadra_do_dono(db, id, usuario)
    if quadra_tem_reservas(db, quadra.id):
        raise HTTPException(status_code=400, detail="Não dá para excluir: existem reservas nessa quadra")
    db.delete(quadra)
    db.commit()
    return {"message": "Quadra excluída com sucesso!"}


# ---------------- AGENDA E HORÁRIOS ----------------

@app.post("/quadras/{id}/regras-horario")
def criar_regra(id: int, dados: RegraEntrada, usuario: Usuario = Depends(usuario_logado), db: Session = Depends(get_db)):
    quadra = buscar_quadra_do_dono(db, id, usuario)

    regra = RegraHorario(quadra_id=quadra.id, **dados.model_dump())
    db.add(regra)

    # Horários que já existem (para não duplicar se a regra for criada de novo)
    existentes = {(h.data, h.hora_inicio) for h in quadra.horarios}

    # Gera os horários dos próximos 30 dias no dia da semana escolhido
    criados = 0
    for i in range(31):
        dia = hoje() + timedelta(days=i)
        if dia.weekday() != dados.dia_semana:
            continue

        inicio = datetime.combine(dia, dados.hora_inicio)
        fim_do_dia = datetime.combine(dia, dados.hora_fim)
        if fim_do_dia <= inicio:  # passou da meia-noite
            fim_do_dia += timedelta(days=1)

        while inicio + timedelta(minutes=dados.duracao_minutos) <= fim_do_dia:
            fim = inicio + timedelta(minutes=dados.duracao_minutos)
            if inicio > agora() and (inicio.date(), inicio.time()) not in existentes:
                db.add(Horario(
                    quadra_id=quadra.id,
                    data=inicio.date(),
                    hora_inicio=inicio.time(),
                    hora_fim=fim.time(),
                    valor=dados.valor,
                    status="disponivel",
                ))
                criados += 1
            inicio = fim + timedelta(minutes=dados.intervalo_minutos)

    db.commit()
    return {"message": f"Regra criada e {criados} horários gerados!"}


@app.get("/quadras/{id}/regras-horario", response_model=list[RegraSaida])
def listar_regras(id: int, db: Session = Depends(get_db)):
    return db.query(RegraHorario).filter(RegraHorario.quadra_id == id).order_by(RegraHorario.dia_semana).all()


@app.get("/quadras/{id}/horarios", response_model=list[HorarioSaida])
def consultar_horarios(id: int, db: Session = Depends(get_db)):
    return (
        db.query(Horario)
        .filter(Horario.quadra_id == id, Horario.data >= hoje())
        .order_by(Horario.data, Horario.hora_inicio)
        .all()
    )


@app.get("/horarios/{id}", response_model=HorarioSaida)
def buscar_horario(id: int, db: Session = Depends(get_db)):
    horario = db.get(Horario, id)
    if horario is None:
        raise HTTPException(status_code=404, detail="Horário não encontrado")
    return horario


@app.patch("/horarios/{id}/bloquear")
def bloquear_horario(id: int, usuario: Usuario = Depends(usuario_logado), db: Session = Depends(get_db)):
    horario = db.get(Horario, id)
    if horario is None:
        raise HTTPException(status_code=404, detail="Horário não encontrado")
    buscar_quadra_do_dono(db, horario.quadra_id, usuario)
    if horario.status != "disponivel":
        raise HTTPException(status_code=400, detail="Só dá para bloquear horários disponíveis")
    horario.status = "bloqueado"
    db.commit()
    return {"message": "Horário bloqueado!"}


@app.patch("/horarios/{id}/liberar")
def liberar_horario(id: int, usuario: Usuario = Depends(usuario_logado), db: Session = Depends(get_db)):
    horario = db.get(Horario, id)
    if horario is None:
        raise HTTPException(status_code=404, detail="Horário não encontrado")
    buscar_quadra_do_dono(db, horario.quadra_id, usuario)
    if horario.status != "bloqueado":
        raise HTTPException(status_code=400, detail="Só dá para liberar horários bloqueados")
    horario.status = "disponivel"
    db.commit()
    return {"message": "Horário liberado!"}


# ---------------- RESERVAS ----------------

@app.post("/reservas", response_model=ReservaSaida, status_code=201)
def criar_reserva(dados: ReservaEntrada, usuario: Usuario = Depends(usuario_logado), db: Session = Depends(get_db)):
    # with_for_update trava a linha: duas pessoas não reservam o mesmo horário ao mesmo tempo
    horario = db.query(Horario).filter(Horario.id == dados.horario_id).with_for_update().first()

    if (
        horario is None
        or horario.status != "disponivel"
        or datetime.combine(horario.data, horario.hora_inicio) <= agora()
    ):
        raise HTTPException(status_code=400, detail="Horário indisponível")

    horario.status = "reservado"
    reserva = Reserva(usuario_id=usuario.id, horario_id=horario.id, valor=horario.valor, status="confirmada")
    db.add(reserva)
    db.commit()
    db.refresh(reserva)
    return reserva


@app.get("/reservas/minhas", response_model=list[ReservaSaida])
def minhas_reservas(usuario: Usuario = Depends(usuario_logado), db: Session = Depends(get_db)):
    return (
        db.query(Reserva)
        .join(Horario)
        .filter(Reserva.usuario_id == usuario.id)
        .order_by(Horario.data.desc(), Horario.hora_inicio.desc())
        .all()
    )


@app.patch("/reservas/{id}/cancelar")
def cancelar_reserva(id: int, usuario: Usuario = Depends(usuario_logado), db: Session = Depends(get_db)):
    reserva = (
        db.query(Reserva)
        .filter(Reserva.id == id, Reserva.usuario_id == usuario.id, Reserva.status == "confirmada")
        .first()
    )
    if reserva is None:
        raise HTTPException(status_code=404, detail="Reserva não encontrada")

    inicio = datetime.combine(reserva.horario.data, reserva.horario.hora_inicio)
    if agora() > inicio - timedelta(hours=2):
        raise HTTPException(status_code=400, detail="Cancelamento permitido só até 2 horas antes")

    reserva.status = "cancelada"
    reserva.data_cancelamento = agora()
    reserva.horario.status = "disponivel"
    db.commit()
    return {"message": "Reserva cancelada com sucesso!"}
