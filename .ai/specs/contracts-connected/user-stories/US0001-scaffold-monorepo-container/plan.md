---
status: draft
us: "0001"
project: contracts-connected
solution: 1
---

# Plano: US 0001 — Scaffold do monorepo e container único

Solução aprovada: **Solução 1 — imagem com build fechado e estático servido pelo mesmo processo.**

Um processo Express escuta `0.0.0.0:8080`, serve o estático do Vue e as rotas, inclusive `GET /health`. Document e AI são controllers desse Express. O service `app` publica só `8080`. Não há listener em `3001` nem em `3002`, não há fetch de saúde e não há `AI_SERVICE_URL`.

A imagem `node:22-bookworm` faz `npm ci` e `npm run build` no build. O service `app` não monta o repositório. Frases de `architecture.md`, do ADR 0001 e do ADR 0006 que ainda citam `3001` ou `3002` ficam de fora: valem esta spec, o ADR 0007 e `project.mdc`. Este plano não edita esses arquivos, nem a US, nem `demand.md`, `decisions.md` ou `lessons.md`.

Sem `design-spec.md` e sem `prototypes/`. Sem tela de produto.

## Repositório

| Path | Papel | Agente | Branch de integração | Branch da demanda |
|---|---|---|---|---|
| `.` | backend e frontend | `developer` | `main` | `feature/0001-scaffold-monorepo-container` |

O developer cria a branch como em `.cursor/skills/demand-flow/references/git.md`. Este plano não cria branch, não commita e não abre pull request.

## Restrições já fechadas

- Workspaces ESM (`"type": "module"`). Backend com `module` e `moduleResolution` `NodeNext`. Imports locais com sufixo `.js`.
- `app.ts` em `src/backend/app.ts`. Vue em `src/frontend/src/`. Saída do Vite em `src/frontend/dist`. Saída do `tsc` em `src/backend/dist`.
- Imagem de um estágio, `npm ci` com devDependencies, sem prune e sem segundo estágio.
- `restart: "no"`. Healthcheck com falha marca `unhealthy` e o Compose não religa o container.
- Pacotes desta US: `express` 5, `typescript` 5, `vue` 3, `vite`, `@vitejs/plugin-vue`, `@types/node` 22. Express 5 entra com os tipos do próprio pacote.
- Fora desta US: `better-sqlite3`, `superdoc`, `ai`, `zod`, `@ai-sdk/*`, Tailwind, ESLint, Prettier, Vitest, Playwright, script `test`, script `lint`, rotas de produto, CORS lido pelo código, schema de erro `{ "error": { "code", "message" } }`.
- O código não lê `GOOGLE_GENERATIVE_AI_API_KEY`, `GROQ_API_KEY`, `GEMINI_MODEL`, `GROQ_MODEL` nem `CORS_ORIGIN`.
- `modules/documents` não importa `modules/ai`. `modules/ai` não importa `modules/documents`, `better-sqlite3` nem `superdoc`. `modules/contracts/index.ts` é `export {}` e não é montado. `shared/` exporta só o tipo do JSON de saúde, sem URL.
- Placeholder em inglês: `<title>App</title>` e texto visível `The service is running.`

## Ordem

```
T1 → T2 → T3 → T4 → T5 → T6
```

T4 precisa dos `package.json` finais de T1–T3. T5 precisa do lockfile. T6 prova o container. T2 e T3 não dependem um do outro; a ordem escrita é a ordem de execução.

## T1 — Workspaces npm

**Depende de:** nada.

**Repositório `.`**

Criar `package.json` na raiz:

- `"private": true`, `"name": "contracts-connected"`.
- `"workspaces": ["src/frontend", "src/backend"]` e só esses dois.
- `"build"`: `npm run build --workspace src/frontend && npm run build --workspace src/backend`.
- `"start"`: `exec npm run start --workspace src/backend`.

Criar `src/frontend/package.json`:

- `"name": "frontend"`, `"private": true`, `"type": "module"`.
- `"build"`: `vite build`. Sem script de servidor de desenvolvimento.
- Dependências: `vue` na major 3. DevDependencies: `typescript` na major 5, mais `vite` e `@vitejs/plugin-vue` nas majors que o peer do plugin aceita para essa Vue. Quem resolve a versão é o npm da imagem `node:22-bookworm`, na T4.

Criar `src/backend/package.json`:

- `"name": "backend"`, `"private": true`, `"type": "module"`.
- `"build"`: `tsc`.
- `"start"`: `exec node dist/app.js`.
- Dependência: `express` na major 5. DevDependencies: `typescript` na major 5 e `@types/node` na major 22.

O `exec` faz parte do contrato de sinal. No `node:22-bookworm` o npm roda o script com `/bin/sh -c`. O dash do Debian não entrega SIGTERM ao neto. O `exec` troca esse shell pelo processo seguinte, e o `listen` recebe SIGTERM e SIGINT. O `CMD` da imagem continua `["npm", "start"]`.

Árvore esperada com o container no ar: npm da raiz, npm do workspace backend, e um `node dist/app.js`. Só o Node escuta. Os processos npm do script `start` não são um segundo app.

Modificar `.gitignore`, preservando as duas entradas atuais (`.cursor/mcp.json` e `.ai/references/first-contract-challenge-v2/`). Acrescentar:

```
node_modules/
dist/
.env
*.sqlite
```

**Validação (CA01, RF01):** o `package.json` da raiz lista só `src/frontend` e `src/backend`. Cada workspace tem `build` ou `start`. O `build` da raiz chama o `build` dos dois. O `start` da raiz chama o `start` do backend. Não existem scripts `test` nem `lint`.

## T2 — Placeholder do cliente

**Depende de:** T1.

**Repositório `.`**

Criar:

- `src/frontend/vite.config.ts` — plugin Vue, saída padrão `dist` (isto é, `src/frontend/dist`). Sem `base` customizada e sem `env` `VITE_DOCUMENT_API`.
- `src/frontend/tsconfig.json` — strict, sem emitir no build do frontend. O build do workspace continua sendo só `vite build`.
- `src/frontend/src/vite-env.d.ts` — referência `vite/client` e o módulo `*.vue`.
- `src/frontend/src/main.ts` — `createApp` e `mount('#app')`.
- `src/frontend/src/App.vue` — renderiza o texto `The service is running.`
- `src/frontend/index.html` — `lang="en"`, `<title>App</title>`, e no `<body>`, dentro de `#app`, o mesmo texto `The service is running.`

O `GET /` devolve o `index.html` gerado, antes de qualquer JavaScript. A frase precisa estar nesse HTML, não só no bundle. Sem Tailwind, sem SuperDoc, sem chamada de API.

**Validação:** `index.html` contém `<title>App</title>` e `The service is running.` O `package.json` do frontend não cita Tailwind, SuperDoc nem `VITE_DOCUMENT_API`. A prova HTTP fica na T6 (CA02, RF02).

## T3 — Um Express e os controllers

**Depende de:** T1.

**Repositório `.`**

Criar `src/backend/tsconfig.json`:

- `target` `ES2022`, `module` e `moduleResolution` `NodeNext`, `rootDir` `.`, `outDir` `dist`, `strict` true, `skipLibCheck` true, `types` `["node"]`.
- `include`: `app.ts`, `modules/**/*.ts`, `shared/**/*.ts`.

Criar `src/backend/shared/health.ts` com o tipo do corpo:

```ts
export type HealthBody = {
  status: 'ok'
  documents: { mounted: true }
  ai: { mounted: true }
}
```

Sem campo `url` e sem leitura de ambiente.

Criar `src/backend/modules/documents/index.ts` e `src/backend/modules/ai/index.ts`. Cada um exporta um `Router` do Express (`documentsRouter`, `aiRouter`), sem rota e sem `listen`, `createServer` ou `http.Server`.

Criar `src/backend/modules/contracts/index.ts` com `export {}`.

Criar `src/backend/app.ts`. A ordem é esta:

1. Resolver o estático por `import.meta.url`: a partir de `src/backend/dist/app.js`, `../../frontend/dist` é `/app/src/frontend/dist`. O caminho não depende do diretório de trabalho.
2. Se `index.html` não existir nesse diretório, escrever em stderr a frase fixa `Frontend build is missing.` e `process.exit` com código diferente de `0`. Isso ocorre antes de `listen`. A frase não inclui ambiente.
3. Criar o Express.
4. `use` do router de documents e `use` do router de ai.
5. Registrar `GET /health` em seguida, antes do estático. O handler devolve o JSON do contrato, com `mounted: true` porque os dois `use` desta função já rodaram. Não chama `fetch`, não abre socket e não lê URL. Query string não muda o JSON. `Content-Type`: `application/json; charset=utf-8`.
6. Servir o diretório do build (`express.static`, índice `index.html`). Arquivo existente, em caminho relativo sem `..`, responde `200`.
7. O que sobrar, inclusive caminho desconhecido que não seja `GET /health`, responde `404` com corpo vazio. Sem fallback de SPA.
8. `listen` uma vez, em `0.0.0.0`, porta `8080`. No evento `error` desse servidor, escrever o erro em stderr e sair com código diferente de `0`, sem outro `listen`.
9. Em `SIGTERM` e em `SIGINT`, `close` no servidor e, no callback, `process.exit(0)`.

O handler de saúde e o log de subida não imprimem `process.env`.

**Validação (RF07, RF08, parte de RF03, RF05, RF09, RF10):**

- Busca em `src/backend/modules`: nenhuma ocorrência de `listen`, `createServer` ou `http.Server`.
- A única chamada `listen` do backend está em `src/backend/app.ts`.
- `modules/documents` não importa `modules/ai`. `modules/ai` não importa `modules/documents`, `better-sqlite3` nem `superdoc`.
- `src/` não contém `AI_SERVICE_URL`, `VITE_DOCUMENT_API`, `3001`, `3002` nem `fetch`.
- A checagem do `dist` está antes do `listen`.

A prova com o processo no ar fica na T6.

## T4 — Lockfile

**Depende de:** T1, T2, T3.

**Repositório `.`**

Gerar `package-lock.json` na raiz com o npm da mesma base da imagem. Na raiz do monorepo:

```powershell
docker run --rm -v "${PWD}:/app" -w /app node:22-bookworm npm install
```

Esse `docker run` só escreve o lockfile. Não é o service `app` e não entra no `docker-compose.yml`.

O `node_modules` que aparecer no host fica de fora do Git (T1) e de fora do contexto da imagem (T5). A imagem instala de novo com `npm ci`.

**Validação:** existe `package-lock.json` na raiz. O lock cita os workspaces `frontend` e `backend`. Não há `better-sqlite3`, `superdoc`, `eslint`, `vitest` nem `@ai-sdk` no lock.

## T5 — Imagem e Compose

**Depende de:** T4.

**Repositório `.`**

Criar `.dockerignore`:

```
.git
.env
**/.env
node_modules
**/node_modules
**/dist
```

Criar `Dockerfile`:

```dockerfile
FROM node:22-bookworm
WORKDIR /app
COPY package.json package-lock.json ./
COPY src/frontend/package.json src/frontend/package.json
COPY src/backend/package.json src/backend/package.json
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 8080
CMD ["npm", "start"]
```

`npm ci` sem `--omit=dev`. O `RUN npm run build` não recebe `VITE_DOCUMENT_API`. Sem `EXPOSE` de `3001` ou `3002`. Sem segundo estágio.

Criar `docker-compose.yml` com um service `app` e o volume nomeado `document-data`. Sem outro service e sem override.

```yaml
services:
  app:
    build: .
    ports:
      - "8080:8080"
    volumes:
      - document-data:/data
    environment:
      SQLITE_PATH: /data/app.sqlite
      CORS_ORIGIN: http://localhost:8080
      GOOGLE_GENERATIVE_AI_API_KEY: ${GOOGLE_GENERATIVE_AI_API_KEY:-}
      GROQ_API_KEY: ${GROQ_API_KEY:-}
      GEMINI_MODEL: ${GEMINI_MODEL:-gemini-2.5-flash}
      GROQ_MODEL: ${GROQ_MODEL:-llama-3.3-70b-versatile}
    healthcheck:
      test:
        [
          "CMD",
          "node",
          "-e",
          "fetch('http://127.0.0.1:8080/health').then(async (health) => { if (health.status !== 200) process.exit(1); const home = await fetch('http://127.0.0.1:8080/'); if (home.status < 200 || home.status >= 400) process.exit(1); }).catch(() => process.exit(1))",
        ]
      interval: 5s
      timeout: 3s
      retries: 5
      start_period: 15s
    restart: "no"

volumes:
  document-data:
```

`restart` fica entre aspas: em YAML, `no` sem aspas é booleano. O healthcheck roda dentro do container contra `127.0.0.1:8080`. Isso não é fetch do módulo de saúde; o handler da aplicação não chama `fetch`.

Criar `.env.example` com estas linhas, sem aspas e sem espaço em volta do `=`:

```
GOOGLE_GENERATIVE_AI_API_KEY=
GROQ_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
GROQ_MODEL=llama-3.3-70b-versatile
SQLITE_PATH=
CORS_ORIGIN=
```

O exemplo deixa `SQLITE_PATH` e `CORS_ORIGIN` vazios. O Compose é quem define `/data/app.sqlite` e `http://localhost:8080` no service. `docker compose up -d` conclui sem arquivo `.env`.

**Validação (CA04, CA05, RF04, RF05, parte do contrato de imagem):**

- `docker compose config` mostra o service `app` com a publicação `8080:8080` e nenhuma outra porta. `3001` e `3002` não aparecem em `ports`.
- `restart` é `no`. O volume `document-data` monta em `/data`.
- Busca por `AI_SERVICE_URL` em `.env.example`, `docker-compose.yml`, `Dockerfile` e `src/` não acha ocorrência.
- Busca por `VITE_DOCUMENT_API` nesses mesmos arquivos não acha ocorrência.
- `.env.example` tem as seis linhas acima. As duas chaves de API não têm valor.

## T6 — Prova no container

**Depende de:** T5.

Não cria arquivo de aplicação. Prova CA01–CA05 e RF01–RF11. Comandos na raiz. No PowerShell, usar `curl.exe` (o `curl` do PowerShell é outro comando).

1. **Subida (CA02, RF02).** Sem arquivo `.env` e sem as chaves de exemplo no ambiente: `docker compose up -d`. O build da imagem termina e o service fica `running` e `healthy` em até 40 segundos. `RestartCount` permanece `0`.
2. **Cliente (CA02, RF02).** `curl.exe -sS -D - http://localhost:8080/` devolve HTTP `200`, `Content-Type` contendo `text/html`, corpo não vazio, com `<title>App</title>` e `The service is running.` O tempo total no host fica abaixo de `500ms`.
3. **Saúde (CA03, RF03).** `curl.exe -sS -D - http://localhost:8080/health` devolve HTTP `200`, `Content-Type` `application/json; charset=utf-8`, e o JSON:

   ```json
   {
     "status": "ok",
     "documents": { "mounted": true },
     "ai": { "mounted": true }
   }
   ```

   O corpo não contém `3001`, `3002`, `127.0.0.1` nem `url`. `GET /health?extra=1` devolve o mesmo JSON. O tempo total fica abaixo de `500ms`.
4. **404.** `GET http://localhost:8080/nao-existe` devolve HTTP `404`.
5. **Porta e processo (CA04, RF04, RF06).** `docker compose config` continua só com `8080`. Dentro do container, ler `/proc/net/tcp` e `/proc/net/tcp6`: há escuta em `8080` (`0x1F90`) e não há escuta em `3001` (`0x0BB9`) nem em `3002` (`0x0BBA`). A cmdline da aplicação é `node dist/app.js`, uma vez. Um `node -e` transitório do healthcheck não conta. Os npm do `start` não contam como segundo app.
6. **Arquivos (CA01, CA05, RF01, RF05, RF07, RF08).** Repetir as leituras de T1, T3 e T5 no tree que a imagem usou: workspaces, `.env.example`, ausência de `AI_SERVICE_URL` e de `3002` em `src/`, um único `listen`, fronteira dos imports.
7. **Segredo (RF10).** Recriar com `GOOGLE_GENERATIVE_AI_API_KEY=example-google-key` e `GROQ_API_KEY=example-groq-key`. Depois de healthy, esses dois valores não aparecem em `docker compose logs app`, nem no corpo, nem nos headers de `GET /` e `GET /health`.
8. **Build (RF11).** `docker compose run --rm app npm run build` sai `0`. O `WORKDIR` da imagem é `/app`, então o script é o `build` da raiz e os dois workspaces compilam.
9. **Build ausente (RF09).** Comando efêmero, sem gravar script de teste:

   ```powershell
   docker compose run --rm --entrypoint sh app -c "rm -rf src/frontend/dist && timeout 5 node src/backend/dist/app.js; echo EXIT:$?"
   ```

   O stderr contém `Frontend build is missing.` O código de saída é diferente de `0` e diferente de `124`. `124` significa que o processo ficou no ar e o `timeout` o matou: isso reprova a tarefa.
10. **Sinais.** Com o service no ar, `docker kill --signal=SIGINT` no container do service e, depois de subir de novo, `docker compose stop`. Nos dois casos o código de saída do container é `0`.

Volume novo: `/data/app.sqlite` não é criado por esta US. O código não importa `better-sqlite3` e não escreve esse arquivo.

Host que já escuta `3001` ou `3002` não entra na prova. A prova de porta é o `docker compose config` e os sockets dentro do container.

## Critérios

| Critério | Onde se prova | Resultado exigido |
|---|---|---|
| CA01 | T1, T6 | Workspaces `src/frontend` e `src/backend`, cada um com `build` ou `start`, raiz chama os dois builds e o `start` do backend |
| CA02 | T6 | `docker compose up -d` deixa `app` healthy, sem reinício; `GET http://localhost:8080/` responde `200` HTML com `The service is running.` |
| CA03 | T6 | `GET http://localhost:8080/health` responde `200` e o JSON do contrato, sem porta, sem URL e sem fetch |
| CA04 | T5, T6 | Compose publica só `8080`; o processo escuta `8080` e não escuta `3001` nem `3002` |
| CA05 | T5, T6 | `.env.example` com as chaves vazias; `AI_SERVICE_URL` ausente |
| RF06 | T6 | Um `node dist/app.js` em `0.0.0.0:8080` |
| RF07, RF08 | T3, T6 | Routers sem `listen`; um `listen` em `app.ts`; módulos sem import cruzado |
| RF09 | T3, T6 | Dist ausente sai com código diferente de `0`, sem `listen` |
| RF10 | T6 | `example-google-key` e `example-groq-key` fora de log, corpo e header |
| RF11 | T6 | `docker compose run --rm app npm run build` sai `0` |

`npm test` e `npm run lint` ausentes não reprovam esta US. A suíte Vitest fica na US 0004.

## Encerramento da leva

Ao fechar o código, o developer acrescenta a entrada em `changes.md` nesta pasta, como em `.cursor/skills/demand-flow/references/git.md`. Sem commit e sem pull request.
