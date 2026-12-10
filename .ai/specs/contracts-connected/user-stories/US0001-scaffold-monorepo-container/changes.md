## 2026-12-10 — desenvolvimento

- O que mudou:
  - Monorepo npm com workspaces `src/frontend` e `src/backend`, scripts `build` e `start` na raiz.
  - Frontend Vite + Vue 3 placeholder (`The service is running.`, `<title>App</title>` no `index.html`).
  - Backend Express 5 único em `0.0.0.0:8080`: `GET /health`, estático de `src/frontend/dist`, routers vazios de `documents` e `ai`, módulo `contracts` stub.
  - `Dockerfile` (build fechado), `docker-compose.yml` (só `8080`, volume `document-data`, healthcheck, `restart: "no"`), `.env.example`, `.dockerignore`, `package-lock.json`.
  - Declaração local `src/backend/express.d.ts` para `tsc` strict (o pacote `express` 5.x publicado não expõe `.d.ts`).
- Por quê:
  - US 0001: runtime único com um processo, sem portas 3001/3002, conforme spec/plano e ADR 0007.
- Arquivos:
  - `.gitignore`, `package.json`, `package-lock.json`, `Dockerfile`, `.dockerignore`, `docker-compose.yml`, `.env.example`
  - `src/frontend/**` (package.json, vite, tsconfig, index.html, App.vue, main.ts)
  - `src/backend/**` (package.json, tsconfig, app.ts, express.d.ts, shared/health.ts, modules/documents, modules/ai, modules/contracts)