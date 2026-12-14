🏟️ Sistema de Aluguel de Quadras Esportivas

1. Apresentação do Projeto

O projeto consiste no desenvolvimento de um sistema de aluguel de quadras esportivas e campos de society, com o objetivo de facilitar a busca, a consulta e a reserva desses espaços.

Atualmente, encontrar quadras disponíveis para aluguel pode ser um processo trabalhoso, pois muitas vezes as informações sobre localização, preços, modalidades esportivas e horários disponíveis estão dispersas em diferentes plataformas ou dependem do contato direto com os estabelecimentos.

Diante desse cenário, o sistema busca centralizar essas informações em uma única plataforma, permitindo que os usuários encontrem espaços esportivos, consultem suas características e tenham mais facilidade para realizar reservas.

Problema real que o sistema resolve

A dificuldade de encontrar e alugar quadras esportivas de maneira prática e organizada, principalmente pela falta de centralização das informações e de um meio acessível para consultar preços, características dos espaços e disponibilidade de horários.

Objetivo

Oferecer uma plataforma que conecte pessoas interessadas em praticar esportes aos estabelecimentos que disponibilizam quadras e campos de society para aluguel, tornando o processo de busca e reserva mais simples, rápido e acessível.

---

2. Integrantes

- Integrante 1: Carlos Alisson dos Santos Batista Torres 
- Integrante 2: Cauã Laurentino Gomes
- Integrante 3: Joaquim Luiz Queiroz do Rêgo
- Integrante 4: Nícolas Gomes Pinheiro Cavalcante

Trilha escolhida

Esporte e Lazer — Sistema de agendamento e gestão de aluguel de quadras esportivas e campos de futebol society.

---

3. Como usamos Inteligência Artificial

Durante o desenvolvimento dos protótipos, utilizamos inteligência artificial como ferramenta de apoio para a criação das interfaces visuais do sistema.

Ferramenta utilizada

Google Stitch

O Google Stitch foi utilizado para gerar propostas de interfaces a partir de descrições textuais, auxiliando na definição da aparência, organização e disposição dos elementos das telas.

Prompt utilizado

O que foi aproveitado?

- A estrutura visual das telas geradas.
- A organização dos elementos e das informações.
- As sugestões de cores e componentes visuais.
- A disposição das informações sobre os espaços esportivos.
- As referências de navegação e experiência do usuário.

O que foi modificado?

Após analisar as interfaces geradas, o grupo avaliou quais elementos atendiam melhor às necessidades do projeto. Algumas disposições de componentes, informações e elementos visuais foram ajustadas para tornar a plataforma mais adequada à proposta de aluguel de quadras esportivas.

As decisões sobre as funcionalidades, a organização do sistema e os requisitos do projeto foram definidas e avaliadas pelos integrantes do grupo.

Protótipos desenvolvidos

- "Protótipo 1 – Google Stitch" (https://stitch.google.com/projects/12355233027039877313)
- "Protótipo 2 – Google Stitch" (https://stitch.google.com/projects/4083486069110061468)

---

Trabalho Final – Entrega 1: Protótipo
Ano: 2026


---

## Como rodar o projeto

### 1. Banco de dados (PostgreSQL)
Crie um banco vazio chamado `sistema-de-aluguel-de-quadras-esportivas` (usuario `postgres`, senha `admin`; para mudar, edite `database.py`).
As tabelas sao criadas sozinhas pela API (SQLAlchemy). Se voce criou as tabelas antigas com o `db.sql` anterior, apague-as (ou recrie o banco), porque as colunas mudaram.

### 2. API (FastAPI + SQLAlchemy)
```
uv sync
uv run fastapi dev main.py
```
Documentacao automatica em http://localhost:8000/docs

### 3. Front (React)
```
cd Interface
npm install
npm run dev
```
Abra http://localhost:5173
