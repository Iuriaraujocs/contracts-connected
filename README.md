# Contracts Connected

MVP of the **first contract** flow: start from a filled Word subcontract, turn it into a **template** with merge fields (AI or Demo), then generate a **DOCX ready to send**.

## Run

Docker with Compose v2 is the only prerequisite. Node.js on the host is not required.

From the repository root, one command starts the app. Development is the default mode (Vite and the backend in a single container):

```bash
docker compose up -d --build
```

Open **http://localhost:8080**.

The first start can take about a minute while `npm ci` fills the `node_modules` volume. The entrypoint copies `.env.example` to `.env` when `.env` does not exist yet. The **Demo** provider works with no API keys.

Stop with `docker compose down`.

## What it does

- **Set up a template:** upload a `.docx`, review suggested merge fields (Gemini, Groq, or Demo) one by one, then confirm the template.
- **Generate a contract:** pick a confirmed template, fill the merge fields, check the preview, and download the DOCX.

Sample documents for a manual run: [`docs/`](docs/README.md).

## Stack

| Layer | Technology |
| ----- | ---------- |
| Frontend | Vue 3, TypeScript, Tailwind CSS 4, Vite, SuperDoc |
| Backend | Node.js 22, Express 5, TypeScript, SQLite |
| AI | Vercel AI SDK (Gemini and Groq) |

One `app` container serves the client on **8080** (proxied to Vite in dev), the Document Service on **3001**, and the AI Service on internal loopback **3002**. SQLite lives in the `document-data` volume.

Health: `GET http://localhost:8080/health`. Document API: `http://localhost:3001`.

## Environment

| Variable | Use |
| -------- | --- |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Gemini |
| `GROQ_API_KEY` | Groq |
| `GEMINI_MODEL` / `GROQ_MODEL` | Models (defaults in `.env.example`) |
| `FRONTEND_DEV_URL` | Express proxy to Vite in dev (`http://127.0.0.1:5173`) |
| `SQLITE_PATH` | SQLite path (Compose sets `/data/app.sqlite`) |
| `CORS_ORIGIN` | CORS origin (Compose sets `http://localhost:8080`) |

For Gemini or Groq, paste a free key into `.env` and run `docker compose up -d` again. `.env` is gitignored. Models and the other variables are already set in `.env.example`.

## Optional: production bundle

The static frontend bundle is not the default path. To try it without Vite:

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml up --build -d
```

## Tests and checks

Inside the running container:

```bash
docker compose exec app npm test
docker compose exec app npm run lint
docker compose exec app npm run build
```

Isolated test database:

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test
```

## Layout

```
src/frontend/   # Vue + Vite
src/backend/    # Express (documents, ai, contracts)
docs/           # Sample DOCX files
.ai/            # PRD, backlog, product specs
```
