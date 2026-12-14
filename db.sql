-- Referência das tabelas. Você NÃO precisa rodar este arquivo:
-- a API cria as tabelas sozinha (SQLAlchemy) quando inicia.
-- Só crie o banco vazio: CREATE DATABASE "sistema-de-aluguel-de-quadras-esportivas";

create table if not exists usuario(
    id serial primary key,
    nome varchar(100) not null,
    email varchar(150) not null unique,
    senha_hash varchar(255) not null,
    telefone varchar(20) not null,
    tipo_usuario varchar(10) not null
);

create table if not exists estabelecimento(
    id serial primary key,
    proprietario_id int not null references usuario(id),
    nome varchar(100) not null,
    descricao varchar(255),
    endereco varchar(150) not null,
    telefone varchar(20),
    status varchar(10) not null
);

create table if not exists quadra(
    id serial primary key,
    estabelecimento_id int not null references estabelecimento(id),
    nome varchar(100) not null,
    modalidade varchar(30) not null,
    descricao varchar(255),
    capacidade int,
    preco_base numeric(10,2) not null,
    status varchar(10) not null
);

create table if not exists regrahorario(
    id serial primary key,
    quadra_id int not null references quadra(id),
    dia_semana int not null,
    hora_inicio time not null,
    hora_fim time not null,
    duracao_minutos int not null,
    intervalo_minutos int not null default 0,
    valor numeric(10,2) not null,
    ativo boolean not null default true
);

create table if not exists horario(
    id serial primary key,
    quadra_id int not null references quadra(id),
    data date not null,
    hora_inicio time not null,
    hora_fim time not null,
    valor numeric(10,2) not null,
    status varchar(15) not null
);

create table if not exists reserva(
    id serial primary key,
    usuario_id int not null references usuario(id),
    horario_id int not null references horario(id),
    valor numeric(10,2) not null,
    status varchar(15) not null,
    data_criacao timestamp not null default now(),
    data_cancelamento timestamp
);
