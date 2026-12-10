# Contracts Connected — Primeiro contrato

MVP do fluxo **Primeiro contrato**: a operação parte de um subcontrato Word já preenchido, monta um **template** com campos de merge (com ajuda de IA ou modo Demo) e gera um **DOCX pronto para enviar** a partir desse template.

## O que o sistema faz

- **Configurar template:** upload de um `.docx`, análise com sugestões (Gemini, Groq ou Demo), revisão campo a campo, resumo e confirmação do template.
- **Gerar contrato:** escolha do template confirmado, preenchimento dos merge fields, conferência no visualizador e download do DOCX.

## Stack

| Camada   | Tecnologia                                      |
| -------- | ----------------------------------------------- |
| Frontend | Vue 3, TypeScript, Tailwind CSS 4, Vite, SuperDoc |
| Backend  | Node.js 22, Express 5, TypeScript, SQLite       |
| IA       | Vercel AI SDK (Gemini e Groq)                   |

Um único container `app` expõe o cliente em **8080** (proxy para o Vite em dev), o Document Service na **3001** e o AI Service em loopback interno (**3002**). Dados SQLite persistem no volume `document-data`.

Documentos de exemplo para teste manual: [`docs/`](docs/README.md).

## Pré-requisitos

- [Docker](https://docs.docker.com/get-docker/) com Docker Compose v2

Não é necessário Node.js no host: o runtime fica dentro do container.

## Subir em desenvolvimento (padrão)

O `docker-compose.yml` usa a imagem **dev** (Vite + backend com proxy). O build de produção do frontend (SuperDoc no bundle) não é o caminho padrão por limitações atuais do SuperDoc em modo prod.

Na raiz do repositório:

```bash
docker compose up -d --build
```

Na primeira subida, o entrypoint copia `.env.example` → `.env` se ainda não existir e carrega as variáveis (incluindo chaves de API de teste).

Aguarde o healthcheck (até ~1 minuto na primeira vez por causa do `npm ci` no volume de `node_modules`). Depois abra:

**http://localhost:8080**

- Saúde agregada: `GET http://localhost:8080/health`
- API de documentos: `http://localhost:3001` (ex.: `GET /health` no serviço de documentos, conforme rotas montadas)

Parar:

```bash
docker compose down
```

### Produção (opcional)

Quando quiser testar o bundle estático (sem Vite):

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d
```

## Variáveis de ambiente

| Variável | Uso |
| -------- | --- |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Provider Gemini |
| `GROQ_API_KEY` | Provider Groq |
| `GEMINI_MODEL` / `GROQ_MODEL` | Modelos (defaults no `.env.example`) |
| `FRONTEND_DEV_URL` | Em dev, proxy do Express para o Vite (`http://127.0.0.1:5173`) |
| `SQLITE_PATH` | Caminho do SQLite (no Compose: `/data/app.sqlite`) |
| `CORS_ORIGIN` | Origem CORS (no Compose: `http://localhost:8080`) |

Na primeira subida o entrypoint copia `.env.example` → `.env`. Para **Gemini** ou **Groq**, edite `.env` e cole chaves gratuitas das respectivas consoles; o `.env` não entra no git (o host bloqueia commit de chaves). O provider **Demo** funciona sem chave.

Modelos e demais variáveis já vêm preenchidos no exemplo.

## Comandos úteis (dentro do container)

Na raiz do monorepo:

```bash
docker compose exec app npm test
docker compose exec app npm run lint
docker compose exec app npm run build
```

Testes com banco isolado (como no CI):

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test
```

## Estrutura

```
src/frontend/   # Vue + Vite
src/backend/    # Express (módulos documents, ai, contracts)
docs/           # DOCX de exemplo do desafio
.ai/            # PRD, backlog, specs do produto
```