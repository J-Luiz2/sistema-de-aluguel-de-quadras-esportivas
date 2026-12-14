# Models = as tabelas do banco escritas como classes Python (ORM)
from datetime import date, datetime, time

from sqlalchemy import ForeignKey, Numeric, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


class Usuario(Base):
    __tablename__ = "usuario"

    id: Mapped[int] = mapped_column(primary_key=True)
    nome: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(150), unique=True)
    senha_hash: Mapped[str] = mapped_column(String(255))
    telefone: Mapped[str] = mapped_column(String(20))
    tipo_usuario: Mapped[str] = mapped_column(String(10))  # "cliente" ou "dono"


class Estabelecimento(Base):
    __tablename__ = "estabelecimento"

    id: Mapped[int] = mapped_column(primary_key=True)
    proprietario_id: Mapped[int] = mapped_column(ForeignKey("usuario.id"))
    nome: Mapped[str] = mapped_column(String(100))
    descricao: Mapped[str | None] = mapped_column(String(255))
    endereco: Mapped[str] = mapped_column(String(150))
    telefone: Mapped[str | None] = mapped_column(String(20))
    status: Mapped[str] = mapped_column(String(10), default="ativo")

    # Ao excluir o estabelecimento, as quadras dele também são excluídas
    quadras: Mapped[list["Quadra"]] = relationship(
        back_populates="estabelecimento", cascade="all, delete-orphan"
    )


class Quadra(Base):
    __tablename__ = "quadra"

    id: Mapped[int] = mapped_column(primary_key=True)
    estabelecimento_id: Mapped[int] = mapped_column(ForeignKey("estabelecimento.id"))
    nome: Mapped[str] = mapped_column(String(100))
    modalidade: Mapped[str] = mapped_column(String(30))
    descricao: Mapped[str | None] = mapped_column(String(255))
    capacidade: Mapped[int | None]
    preco_base: Mapped[float] = mapped_column(Numeric(10, 2, asdecimal=False))
    status: Mapped[str] = mapped_column(String(10), default="ativa")

    estabelecimento: Mapped["Estabelecimento"] = relationship(back_populates="quadras")
    regras: Mapped[list["RegraHorario"]] = relationship(cascade="all, delete-orphan")
    horarios: Mapped[list["Horario"]] = relationship(
        back_populates="quadra", cascade="all, delete-orphan"
    )

    # Atalhos para o front mostrar o nome/endereço do estabelecimento
    @property
    def estabelecimento_nome(self):
        return self.estabelecimento.nome

    @property
    def estabelecimento_endereco(self):
        return self.estabelecimento.endereco


class RegraHorario(Base):
    __tablename__ = "regrahorario"

    id: Mapped[int] = mapped_column(primary_key=True)
    quadra_id: Mapped[int] = mapped_column(ForeignKey("quadra.id"))
    dia_semana: Mapped[int]  # 0 = segunda ... 6 = domingo
    hora_inicio: Mapped[time]
    hora_fim: Mapped[time]
    duracao_minutos: Mapped[int]
    intervalo_minutos: Mapped[int] = mapped_column(default=0)
    valor: Mapped[float] = mapped_column(Numeric(10, 2, asdecimal=False))
    ativo: Mapped[bool] = mapped_column(default=True)


class Horario(Base):
    __tablename__ = "horario"

    id: Mapped[int] = mapped_column(primary_key=True)
    quadra_id: Mapped[int] = mapped_column(ForeignKey("quadra.id"))
    data: Mapped[date]
    hora_inicio: Mapped[time]
    hora_fim: Mapped[time]
    valor: Mapped[float] = mapped_column(Numeric(10, 2, asdecimal=False))
    status: Mapped[str] = mapped_column(String(15), default="disponivel")  # disponivel, reservado, bloqueado

    quadra: Mapped["Quadra"] = relationship(back_populates="horarios")
    reservas: Mapped[list["Reserva"]] = relationship(back_populates="horario")

    @property
    def quadra_nome(self):
        return self.quadra.nome

    @property
    def modalidade(self):
        return self.quadra.modalidade

    @property
    def estabelecimento_nome(self):
        return self.quadra.estabelecimento.nome


class Reserva(Base):
    __tablename__ = "reserva"

    id: Mapped[int] = mapped_column(primary_key=True)
    usuario_id: Mapped[int] = mapped_column(ForeignKey("usuario.id"))
    horario_id: Mapped[int] = mapped_column(ForeignKey("horario.id"))
    valor: Mapped[float] = mapped_column(Numeric(10, 2, asdecimal=False))
    status: Mapped[str] = mapped_column(String(15), default="confirmada")  # confirmada ou cancelada
    data_criacao: Mapped[datetime] = mapped_column(server_default=func.now())
    data_cancelamento: Mapped[datetime | None]

    horario: Mapped["Horario"] = relationship(back_populates="reservas")

    # Atalhos para mostrar os dados do horário na lista "Minhas reservas"
    @property
    def data(self):
        return self.horario.data

    @property
    def hora_inicio(self):
        return self.horario.hora_inicio

    @property
    def hora_fim(self):
        return self.horario.hora_fim

    @property
    def quadra_nome(self):
        return self.horario.quadra.nome

    @property
    def estabelecimento_nome(self):
        return self.horario.quadra.estabelecimento.nome
