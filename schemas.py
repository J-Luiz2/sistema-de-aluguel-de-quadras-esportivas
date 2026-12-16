# Schemas = formato dos dados que entram e saem da API (Pydantic)
from datetime import date, datetime, time
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


# Os schemas "Out" leem direto dos objetos do banco (ORM)
class Saida(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# ---------- Usuário ----------
class UsuarioEntrada(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    email: EmailStr
    senha: str = Field(min_length=6)
    telefone: str = Field(max_length=20)
    tipo_usuario: Literal["cliente", "dono"] = "cliente"

    # O bcrypt só aceita senhas de até 72 bytes
    @field_validator("senha")
    @classmethod
    def senha_nao_muito_longa(cls, senha):
        if len(senha.encode()) > 72:
            raise ValueError("A senha pode ter no máximo 72 caracteres")
        return senha


class UsuarioSaida(Saida):
    id: int
    nome: str
    email: str
    telefone: str
    tipo_usuario: str


# ---------- Estabelecimento ----------
class EstabelecimentoEntrada(BaseModel):
    nome: str = Field(min_length=2, max_length=100)
    descricao: str = ""
    endereco: str = Field(min_length=3, max_length=150)
    telefone: str = ""
    status: Literal["ativo", "inativo"] = "ativo"


class EstabelecimentoSaida(Saida):
    id: int
    proprietario_id: int
    nome: str
    descricao: str | None
    endereco: str
    telefone: str | None
    status: str


# ---------- Quadra ----------
class QuadraEntrada(BaseModel):
    estabelecimento_id: int
    nome: str = Field(min_length=2, max_length=100)
    modalidade: str = Field(min_length=2, max_length=30)
    descricao: str = ""
    capacidade: int = Field(default=10, gt=0)
    preco_base: float = Field(ge=0)
    status: Literal["ativa", "inativa"] = "ativa"


class QuadraSaida(Saida):
    id: int
    estabelecimento_id: int
    nome: str
    modalidade: str
    descricao: str | None
    capacidade: int | None
    preco_base: float
    status: str
    estabelecimento_nome: str
    estabelecimento_endereco: str


# ---------- Regras e horários ----------
class RegraEntrada(BaseModel):
    dia_semana: int = Field(ge=0, le=6)  # 0 = segunda ... 6 = domingo
    hora_inicio: time
    hora_fim: time
    duracao_minutos: int = Field(gt=0)
    intervalo_minutos: int = Field(default=0, ge=0)
    valor: float = Field(ge=0)


class RegraSaida(Saida):
    id: int
    quadra_id: int
    dia_semana: int
    hora_inicio: time
    hora_fim: time
    duracao_minutos: int
    intervalo_minutos: int
    valor: float


class HorarioSaida(Saida):
    id: int
    quadra_id: int
    data: date
    hora_inicio: time
    hora_fim: time
    valor: float
    status: str
    quadra_nome: str
    modalidade: str
    estabelecimento_nome: str


# ---------- Reserva ----------
class ReservaEntrada(BaseModel):
    horario_id: int


class ReservaSaida(Saida):
    id: int
    horario_id: int
    valor: float
    status: str
    data_criacao: datetime
    data_cancelamento: datetime | None
    data: date
    hora_inicio: time
    hora_fim: time
    quadra_nome: str
    estabelecimento_nome: str
