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

## Como rodar o projeto (na sua máquina)

### 1. Banco de dados (PostgreSQL)
Crie um banco vazio chamado `sistema-de-aluguel-de-quadras-esportivas`.
As tabelas são criadas sozinhas pela API (SQLAlchemy) quando ela inicia.

### 2. API (FastAPI)
```
cp .env.example .env      # no Windows: copy .env.example .env
```
Abra o `.env` e confira `DATABASE_URL` (usuário/senha do seu Postgres) e `CHAVE_SECRETA`. Depois:
```
uv sync
uv run fastapi dev main.py
```
Documentação automática em http://localhost:8000/docs

### 3. Front (React)
```
cd Interface
npm install
npm run dev
```
Abra http://localhost:5173 (se a API não estiver em localhost:8000, copie `Interface/.env.example` para `Interface/.env` e ajuste).

---

## Deploy (colocar no ar)

Ordem: **banco → API → front → voltar na API para liberar o site (CORS)**.
Exemplo com Render (banco + API) e Vercel (front); outros serviços seguem a mesma lógica.

### 1. Banco
Crie um PostgreSQL (Render, Neon, Supabase...) e copie a **URL de conexão** do banco.

### 2. API
Crie um *Web Service* apontando para este repositório (pasta raiz) e configure:

| Campo | Valor |
|---|---|
| Build command | `pip install -r requirements.txt` |
| Start command | `uvicorn main:app --host 0.0.0.0 --port $PORT` |
| Python | 3.11 ou mais novo |

Variáveis de ambiente do serviço:

| Variável | Valor |
|---|---|
| `DATABASE_URL` | URL de conexão do banco |
| `CHAVE_SECRETA` | texto longo e aleatório |
| `FRONTEND_URL` | endereço do site (preencha no passo 4) |

Teste abrindo `https://SUA-API/status` (deve mostrar "API Funcionando!") e `https://SUA-API/docs`.

### 3. Front
Crie um projeto na Vercel (ou Netlify) apontando para a pasta `Interface`:

| Campo | Valor |
|---|---|
| Framework | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| Variável `VITE_API_URL` | endereço da API do passo 2 (sem `/` no final) |

### 4. Liberar o site na API
Volte na API e preencha `FRONTEND_URL` com o endereço do front (ex.: `https://quadrafacil.vercel.app`). Salve e espere o redeploy.
Sem isso o navegador bloqueia as chamadas (erro de CORS).

### Observações
- Se mudar as dependências do Python, gere o `requirements.txt` de novo: `uv export --no-hashes --no-dev --no-emit-project -o requirements.txt`
- Nunca suba o arquivo `.env` para o GitHub (já está no `.gitignore`).
- Planos gratuitos "dormem" depois de alguns minutos parados: abra a API uns 2 minutos antes da apresentação.
