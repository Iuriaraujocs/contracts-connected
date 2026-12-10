---
status: draft
us: "0002"
us_ids: ["0002", "0003", "0004"]
project: contracts-connected
solution: 1
---

# Plano: Lote A — US 0002 + 0003 + 0004

Solução aprovada: **Solução 1 — monólito modular** ([spec.md](./spec.md)). Um Express na `8080`; módulo `documents` com SQLite e migrações numeradas; módulo `ai` com catálogo, `DemoProvider`, facade in-process e `POST /internal/ai/analyze` ([ADR 0007](../../../../product/adr/0007-um-express.md), [ADR 0008](../../../../product/adr/0008-rotas-internas-ai-e-facade.md)). Toolchain ESLint, Prettier e Vitest nos scripts da raiz exigidos por `project.mdc`.

Sem `design-spec.md` e sem `prototypes/`. Lote técnico.

Este plano não edita `spec.md` (salvo correção mínima acordada), `demand.md`, `decisions.md`, `lessons.md` nem arquivos do backlog.

## Repositório

| Path | Papel | Agente | Branch de integração | Branch da demanda |
|---|---|---|---|---|
| `.` | backend e frontend | `developer` | `main` | `feature/lote-a-fundacao` |

Alternativa alinhada ao padrão `feature/<ID>-<slug>` de `project.mdc`: `feature/0002-lote-a-fundacao`. Usar **um** nome em todo o ciclo; o humano sugeriu `feature/lote-a-fundacao`.

O developer cria a branch conforme `.cursor/skills/demand-flow/references/git.md`. Um **único** pull request ao fim do lote cobre as três US. Commits ficam com o `delivery-engineer` após QA; durante o dev, registrar em `changes.md`.

## Restrições já fechadas

- ESM (`"type": "module"`), imports locais com sufixo `.js`, `NodeNext` no backend.
- Só `modules/documents` (e código sob `src/backend/modules/documents/`) importa `better-sqlite3` e abre SQLite.
- `modules/ai` não importa `better-sqlite3`, `superdoc`, nem `modules/documents`.
- Rotas de produto Document (análise, Template, DOCX): fora do lote (US 0005–0008).
- `GeminiProvider` / `GroqProvider` ao vivo: fora do lote (US 0009); `gemini`/`groq` no enum podem responder `provider_unavailable` ou `422`.
- `maxRetries: 0` em qualquer uso futuro de `generateText` no módulo `ai`.
- Teto de contexto: `extractedText` com comprimento **> 8000** → `provider_unavailable` (HTTP `422`).
- Mensagens de erro em inglês; código estável em `error.code`.
- Testes não dependem de `GOOGLE_GENERATIVE_AI_API_KEY` nem `GROQ_API_KEY`.
- Boot: migrações e guarda de ambiente **antes** de `listen` em `8080`; falha de migração ou de leitura do catálogo impede subida.
- Três DOCX commitados em `docs/` na branch do lote (decisão humana).
- Facade TypeScript exportada pelo módulo `ai`; handler HTTP delega à mesma função (US 0005).

## Ordem

```
T1 → T2 → T3 → T4 → T5 → T6 → T7 → T8 → T9
```

- **T1** — fixtures DOCX (destrava CA02 da 0003).
- **T2** — toolchain mínima (Vitest + scripts parciais; desbloqueia T5–T7).
- **T3** — SQLite e guarda (0002).
- **T4** — catálogo e schemas Zod do AI (parte da 0003).
- **T5** — `DemoProvider`, serviço de análise, facade e rota interna (0003).
- **T6** — boot do `app.ts`, middleware JSON, ordem de inicialização.
- **T7** — suíte de testes (0002 + 0003 + fronteiras).
- **T8** — fechar lint/test/build e lockfile (0004).
- **T9** — prova final no container (comandos de `project.mdc`).

T3 e T4 podem ser desenvolvidas em paralelo por pessoa; a ordem acima é a de merge lógico no mesmo branch.

---

## T1 — Fixtures DOCX em `docs/`

**Depende de:** branch criada a partir de `main`.

**Repositório `.`**

Copiar para o repositório (commitados no Git, não em `.gitignore`):

| Arquivo destino | Origem esperada |
|---|---|
| `docs/subcontract-gulfstream-mechanical.docx` | Material do desafio First contract (ex.: pasta local do brief; path ignorado `.ai/references/first-contract-challenge-v2/` no host do desenvolvedor) |
| `docs/subcontract-summit-ridge-electric.docx` | idem |
| `docs/subcontract-palmetto-drywall.docx` | idem |

Criar `docs/README.md` curto: proveniência (challenge brief), que são fixtures de teste e análise Demo, sem dado pessoal inventado.

**Validação (US0003-RF02, pré-requisito):**

- Os três arquivos existem em `docs/` com os nomes exatos da spec.
- `git status` lista os `.docx` como trackeados (não só no working tree ignorado).
- Tamanho de cada arquivo > 0 bytes.

**Rastreio:** CA02 (0003), decisão humana em `decisions.md`.

---

## T2 — Toolchain mínima (Vitest, ESLint, Prettier, scripts raiz)

**Depende de:** T1.

**Repositório `.`**

**Raiz `package.json`:** acrescentar scripts:

- `"lint"`: orquestra lint do backend e do frontend (detalhe final na T8).
- `"test"`: orquestra Vitest (workspace backend obrigatório; frontend smoke opcional).
- Manter `"build"` e `"start"` existentes.

**Dependências dev (raiz e/ou workspaces, conforme padrão escolhido):**

- `vitest`, `@vitest/coverage-v8` opcional.
- `eslint` 9, `@eslint/js`, `typescript-eslint`.
- `prettier`, `eslint-config-prettier` se integrar.
- Backend testes: `supertest`, `@types/supertest`.

**Configuração:**

- `eslint.config.js` (flat) na raiz cobrindo `src/backend/**/*.ts` e `src/frontend/**/*.{ts,vue}`.
- `.prettierrc` / `.prettierignore` na raiz.
- `vitest.config.ts` na raiz com `projects` ou workspace único apontando para `src/backend` (e opcional `src/frontend`).

**Frontend `package.json`:**

- DevDependencies: `vue-tsc`, `eslint-plugin-vue` (se lint Vue via ESLint).
- Script `"lint"`: pelo menos `vue-tsc --noEmit`.

**Backend `package.json`:**

- Script `"lint"`: `eslint .` (ou path equivalente sob `src/backend`).
- Script `"test"`: `vitest run`.

Nesta tarefa, `npm run lint` e `npm test` **podem** ainda falhar por falta de código de produto; T8 fecha exit `0`.

**Validação (parcial US0004-RF02, RF04):**

- `package.json` da raiz define `lint`, `test`, `build`.
- Lockfile será atualizado na T8; aqui basta `npm install` local/container gerar entradas para vitest/eslint/prettier.
- Nenhuma chave de API exigida para `vitest run` vazio ou com um teste placeholder.

---

## T3 — SQLite, migrações e guarda de ambiente (US 0002)

**Depende de:** T2.

**Repositório `.` — `src/backend`**

**Dependência runtime:** `better-sqlite3` + `@types/better-sqlite3` em dev se necessário.

**Estrutura:**

```
src/backend/modules/documents/
  db/
    connection.ts      # singleton, path de SQLITE_PATH
    env-guard.ts       # APP_ENV=test vs /data/
    migrate.ts         # runner transacional
    migrations/
      0001_initial.sql # schema_migration, template, merge_field
  index.ts             # initDocuments() + documentsRouter
```

**`0001_initial.sql`:** tabelas e colunas conforme [spec.md](./spec.md) § Contratos SQLite (0002): `schema_migration`, `template` com `UNIQUE(title)`, `merge_field` com FK `ON DELETE CASCADE`, `definition_source` com valores permitidos.

**`env-guard.ts`:** se `APP_ENV === 'test'` e `SQLITE_PATH` for `/data/app.sqlite` ou path absoluto sob `/data/`, escrever mensagem em stderr citando teste e caminho proibido e `process.exit(1)` **antes** de abrir o banco.

**`migrate.ts`:** ler arquivos `NNNN_*.sql` em ordem; aplicar pendentes em transação; registrar em `schema_migration`; idempotente na segunda execução.

**`index.ts`:** exportar `initDocuments(): void` que chama guard + migrate; exportar `documentsRouter` (ainda sem rotas de produto). Falha propaga (throw ou exit) para impedir `listen`.

**Validação (US0002-RF01, RF03):**

- Subida local/container com `SQLITE_PATH=/tmp/dev-lote.sqlite` (sem volume `/data`) cria arquivo com as três tabelas e sem linhas em `template`.
- `APP_ENV=test` + `SQLITE_PATH=/data/app.sqlite` → exit ≠ `0`, stderr legível, sem criar/alterar `/data/app.sqlite` quando inexistente.
- Busca em `src/backend/modules/ai`: zero ocorrências de `better-sqlite3`.

---

## T4 — Catálogo publicado e schemas Zod (US 0003, parte 1)

**Depende de:** T2.

**Repositório `.` — `src/backend`**

**Dependências:** `zod` 4, `ai` 7 (pacote Vercel AI SDK).

**Arquivos:**

```
src/backend/modules/ai/
  catalog/
    published.json     # 22–24 entradas { name, description }
  catalog/load.ts      # leitura síncrona na init; falha → throw
  schemas/
    analyze-request.ts
    analyze-response.ts
    suggestions.ts     # schema de Sugestões (ADR 0002/0003)
  context/builder.ts   # allow-list ADR 0005: instrução + catálogo + texto marcado; sem tools/history
```

**`published.json`:** nomes estáveis alinhados ao catálogo do brief First contract (~24 merge fields). Formato `{ "fields": [ { "name", "description" } ] }`.

**`load.ts`:** validar JSON com Zod na carga; exportar catálogo imutável em memória.

**Validação (US0003-RF01, RF06 parcial):**

- Contagem de `fields` entre 22 e 24.
- Teste unitário: `buildAnalysisContext` (ou equivalente) não inclui chaves de ferramentas nem histórico de chat.
- `modules/ai` ainda sem rota HTTP nesta tarefa.

---

## T5 — DemoProvider, analyze service, facade e rota interna (US 0003, parte 2)

**Depende de:** T4.

**Repositório `.` — `src/backend`**

**Arquivos (sugestão de layout):**

```
src/backend/modules/ai/
  providers/
    types.ts           # AIProvider, AnalyzeInput, AnalyzeResult
    demo.ts            # DemoProvider — sem rede, sem chave
    registry.ts        # resolve provider; gemini/groq → unavailable neste lote
  services/analyze.ts  # teto 8000, Zod entrada/saída, provider_unavailable
  routes/internal.ts   # POST /internal/ai/analyze
  index.ts             # initAi(), aiRouter, export analyzeDocument (facade)
```

**Comportamento:**

- `analyzeDocument(input)` (facade): mesma lógica que o handler HTTP.
- Texto `extractedText.length > 8000` → `{ error: { code: 'provider_unavailable', message: '...' } }` mapeado para HTTP `422`.
- Request inválido → `400` + `validation_error`.
- `DemoProvider` retorna objeto que valida no schema de Sugestões; pode ser lista vazia se válido.
- Demo não chama `fetch` externo nem SDK ao vivo.
- Rotas montadas no `aiRouter` com prefixo `/internal/ai` (path completo `POST /internal/ai/analyze`).

**`index.ts`:** `initAi()` carrega catálogo (T4); falha impede boot.

**Validação (US0003-RF02–RF05, contrato HTTP da spec):**

- Teste unitário: provider mock com saída inválida → `provider_unavailable` (RF04).
- Teste unitário: 8001 caracteres → `provider_unavailable` sem invocar gemini/groq (RF03).
- `modules/ai` não importa `better-sqlite3`, `superdoc`, `modules/documents`.

---

## T6 — Boot do Express e middleware (integração)

**Depende de:** T3, T5.

**Repositório `.` — `src/backend/app.ts`**

Alterações:

1. `express.json()` com limite adequado (corpo de análise só traz texto; limite pode ser ~1mb).
2. Antes do check de `index.html` ou imediatamente após imports estáveis: chamar `initDocuments()` e `initAi()`. Qualquer falha → stderr + `process.exit(1)` sem `listen`.
3. Manter ordem: routers → `GET /health` → static → 404.
4. Health pode permanecer `{ mounted: true }`; opcional estender depois — fora do escopo se não estiver na spec.

**Validação:**

- Com frontend build presente, `docker compose up -d` fica `healthy` e cria `/data/app.sqlite` no volume quando `SQLITE_PATH=/data/app.sqlite`.
- `POST /internal/ai/analyze` alcançável na `8080` (smoke manual ou teste T7).
- Migração inválida simulada em teste impede escuta (RF migração inválida na spec).

---

## T7 — Suíte de testes Vitest (0002 + 0003)

**Depende de:** T6.

**Repositório `.`**

**Testes backend (exemplos de path):**

| Arquivo | Cobre |
|---|---|
| `src/backend/modules/documents/db/migrate.test.ts` | RF01: migrações em `/tmp`, idempotência |
| `src/backend/modules/documents/db/env-guard.test.ts` | RF03: recusa `/data` em teste |
| `src/backend/modules/documents/boundary.test.ts` | RF04: só documents importa sqlite (pode ser teste estático ou grep encapsulado) |
| `src/backend/modules/ai/**/*.test.ts` | Zod, teto, Demo, CA04, context builder |
| `src/backend/modules/ai/routes/internal.analyze.test.ts` | supertest: POST `/internal/ai/analyze`, 8001 chars, demo |
| `src/backend/test/helpers/extract-docx-text.ts` | Extrai texto dos DOCX de `docs/` (ZIP + `word/document.xml`, sem SuperDoc no módulo ai) |

**Fixtures DOCX (T1):** para cada um dos três arquivos em `docs/`, extrair texto com helper de teste, `POST` com `provider: "demo"` → `200` + validação Zod; sem mock de rede externa.

**Ambiente de teste:** sempre `APP_ENV=test` e `SQLITE_PATH=/tmp/suite.sqlite` (ou paths por teste em `/tmp/*.sqlite`); nunca `/data/app.sqlite`.

**Frontend (opcional, smoke):** `src/frontend/src/App.spec.ts` importa `App.vue`.

**Validação (CA02 0002, CA02–CA04 0003, testes da spec):**

- `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` → exit `0`.
- Testes de migração criam arquivo em `/tmp` e não tocam `/data`.

---

## T8 — Fechar qualidade e lockfile (US 0004)

**Depende de:** T7.

**Repositório `.`**

- Ajustar script `lint` da raiz: ESLint backend + frontend + `vue-tsc --noEmit` + opcional `prettier --check .`.
- Garantir `npm run build` inclui `tsc` backend e `vite build` frontend.
- Atualizar `package-lock.json` com `docker run … node:22-bookworm npm install` ou `docker compose run --rm app npm install` conforme US 0001.
- Confirmar imagem `node:22-bookworm` compila `better-sqlite3` (já na base bookworm).

**Validação (US0004-RF01–RF05):**

| Comando | Resultado |
|---|---|
| `docker compose run --rm app npm run lint` | exit `0` |
| `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` | exit `0`, runner Vitest |
| `docker compose run --rm app npm run build` | exit `0` |

---

## T9 — Prova de encerramento do lote (QA antecipado pelo dev)

**Depende de:** T8.

Não cria arquivos de produto. Repetir os três comandos acima e, se útil:

- `docker compose up -d` + verificar existência de `/data/app.sqlite` com tabelas via teste ou `sqlite3` efêmero no container.
- `curl.exe` ou teste supertest: `POST http://localhost:8080/internal/ai/analyze` com body mínimo demo.

Registrar resultados para o `changes.md`. Não abrir PR nesta tarefa (delivery).

---

## Mapa de critérios

| Critério | Tarefa(s) | US |
|---|---|---|
| CA01 migrações dev | T3, T6, T9 | 0002 |
| CA02 testes `/tmp` | T7, T8 | 0002 |
| CA03 guarda test+`/data` | T3, T7 | 0002 |
| RF04 fronteira driver | T3, T7 | 0002 |
| CA01 catálogo | T4, T5 | 0003 |
| CA02 Demo + 3 DOCX | T1, T7 | 0003 |
| CA03 teto 8000 | T5, T7 | 0003 |
| CA04 schema inválido | T5, T7 | 0003 |
| RF05 fronteira ai | T4, T5, T7 | 0003 |
| RF06 context builder | T4, T7 | 0003 |
| POST `/internal/ai/analyze` | T5, T6, T7 | 0003 + ADR 0008 |
| Facade in-process | T5 | 0003 + ADR 0008 |
| CA01 lint container | T8, T9 | 0004 |
| CA02 vitest container | T8, T9 | 0004 |
| CA03 build + vue-tsc | T2, T8, T9 | 0004 |

## Encerramento da leva

Ao fechar o código, o developer acrescenta entrada em `changes.md` nesta pasta. Um PR único para `main` na branch `feature/lote-a-fundacao` (commits pelo `delivery-engineer` após QA aceito). Mensagem de commit no padrão `#0002 - <por quê>` ou mensagem acordada para lote (preferir ID da demanda principal 0002).