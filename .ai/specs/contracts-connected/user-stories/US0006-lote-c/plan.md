---
status: draft
us: "0006"
us_ids: ["0006", "0007", "0009"]
project: contracts-connected
solution: 1
---

# Plano: Lote C — US 0006 + 0007 + 0009

Solução aprovada: **Solução 1 — fatia vertical stateless** ([spec.md](./spec.md), [design-spec.md](./design-spec.md)). Decisões implícitas na aprovação: **Demo** como provider padrão no `<select>` do header; confirmação de Template via **`POST /templates`** `multipart/form-data` (contrato da spec). Um Express na origem `http://localhost:8080`; cliente Vue com paths relativos; persistência SQLite sem tabela de rascunho; `GeminiProvider` / `GroqProvider` com `generateText`, `maxRetries: 0`, suíte CI sem rede.

Visual US 0006: [`prototypes/us0006-template-upload.png`](./prototypes/us0006-template-upload.png) e seções de [`design-spec.md`](./design-spec.md).

Este plano **não** reescreve `spec.md`, `design-spec.md`, `demand.md`, `decisions.md`, `lessons.md` nem arquivos do backlog.

## Repositório

| Path | Papel | Agente | Branch de integração | Branch da demanda |
|---|---|---|---|---|
| `.` | backend (`src/backend`) e frontend (`src/frontend`) | `developer` | `main` | `feature/lote-c` |

**Git:** checkout no diretório principal do monorepo, **sem worktree** (orientação humana na spec). Criar a branch conforme [git.md](../../../../../.cursor/skills/demand-flow/references/git.md):

```bash
git fetch origin main
git status --porcelain   # deve estar limpo
git switch main
git pull --ff-only origin main
git switch -c feature/lote-c
```

Se `feature/lote-c` já existir localmente, continuar nela (não recriar). Commits ficam com o `delivery-engineer` após QA; durante o dev, registrar em `changes.md` nesta pasta. Um **único** PR ao fim do lote cobre as três US.

## Restrições já fechadas

- ESM (`"type": "module"`), imports locais com sufixo `.js`, `NodeNext` no backend.
- Origem única `8080` — sem `VITE_DOCUMENT_API`, sem hosts `3001`/`3002`, sem `fetch` do navegador a `/internal/ai/*` ([ADR 0007](../../../../product/adr/0007-um-express.md), [ADR 0008](../../../../product/adr/0008-rotas-internas-ai-e-facade.md)).
- `modules/documents` chama **`analyzeDocumentFacade`** in-process; proibido importar `@ai-sdk/google`, `@ai-sdk/groq` ou ler env de chaves no módulo `documents` (`boundary.test.ts` verde).
- `POST /templates/analyze` inalterado em contrato; apenas `provider=gemini|groq` pode passar a `200` quando US 0009 estiver pronta.
- Análise **não** grava `template` / `merge_field` (regressão US 0005 / US0007-RF06).
- Confirmação: `POST /templates` multipart (`file`, `title`, `category?`, `mergeFields` JSON string); **sem** UI de confirmar/listar/remover neste lote (US 0015/0016).
- `MAX_DOCX_UPLOAD_BYTES` = `2 * 1024 * 1024` na análise **e** na confirmação.
- Select do header: opções `gemini`, `groq`, `demo`; **valor inicial `demo`** (protótipo / aprovação humana).
- Modo “Create a subcontract”: visível, desabilitado ou stub “Coming soon” ([design-spec.md](./design-spec.md) § Variações).
- SuperDoc cliente: mesma família **2.x** do backend; pin alinhado à arquitetura (`superdoc@2.39.0` no servidor — espelhar versão compatível no bundle Vite).
- Rodapé “Preview only” do HTML de protótipo: **não** implementar.
- Textos de UI em **inglês**.
- Testes: `APP_ENV=test`, `SQLITE_PATH=/tmp/*.sqlite`; nunca `/data/app.sqlite`.
- Providers ao vivo: testes com mock de `generateText`; arquivos `*.live.test.ts` **excluídos** do `vitest run` padrão.
- Alinhar pacote `ai` à série **7.x** e Zod à versão exigida pelo SDK ao adicionar `@ai-sdk/google` e `@ai-sdk/groq` (`project.mdc`); sem mudar contratos HTTP.
- Nenhuma migração SQLite nova (schema `0001_initial.sql` suficiente).

## Ordem

```
T0 → T1 → T2 → T3 → T4 → T5 → T6 → T7 → T8 → T9 → T10 → T11 → T12
```

| Tarefa | Foco | Destrava |
|---|---|---|
| **T0** | Branch + spikes (SuperDoc no Vite; bump `ai` 7.x se necessário) | T1, T7 |
| **T1** | Dependências frontend + backend | T2–T9 |
| **T2** | US 0009 — Gemini/Groq + registry + testes unitários mock | T10 (analyze gemini/groq) |
| **T3** | US 0007 — erros Document + schemas multipart confirmação | T4 |
| **T4** | US 0007 — serviços confirm/list/delete + transação SQLite | T5 |
| **T5** | US 0007 — rotas `GET`/`POST`/`DELETE` + testes HTTP | T10 |
| **T6** | US 0006 — Tailwind 4, tokens, router, shell `App.vue` | T7, T8 |
| **T7** | US 0006 — componentes chrome + upload ([design-spec](./design-spec.md)) | T8, T9 |
| **T8** | US 0006 — `DocumentPreview` (SuperDoc) + seleção de arquivo | T9 |
| **T9** | US 0006 — `api/templates.ts`, analyze UI, erro `provider_unavailable` | T9 testes |
| **T10** | Suíte integrada (regressão 0005, fronteiras, 0007, 0009 mock HTTP) | T11 |
| **T11** | Lint, test, build no container (`project.mdc`) | T12 |
| **T12** | `changes.md` (sem commit / PR) | QA |

T2 e T3–T5 (backend) podem avançar em paralelo com T6–T9 (frontend) após T1; a ordem acima é a de **merge lógico** no mesmo branch.

---

## T0 — Branch e spikes

**Depende de:** `main` atualizado localmente.

**Repositório `.`**

1. Criar ou continuar `feature/lote-c` (ver seção Git).
2. **Spike SuperDoc no browser (Vite):** em branch local, importar `superdoc` ou `@superdoc/sdk` (a confirmar no spike), montar instância mínima com `ArrayBuffer` de um fixture `docs/subcontract-gulfstream-mechanical.docx`, render em `div` — documentar em `changes.md` qual pacote/API o preview usará em T8 (licença AGPL [ADR 0004](../../../../product/adr/0004-superdoc-agpl-e-docx-engine.md)).
3. **Spike AI SDK 7:** verificar resolução de `ai@7`, `@ai-sdk/google`, `@ai-sdk/groq` com TypeScript 5 no container; anotar API de `generateText` + output estruturado (Zod) usada em T2.

Não commitar scripts descartáveis do spike.

**Validação:**

- Spike roda com `docker compose run --rm app npm run build --workspace src/frontend` **ou** Vitest esqueleto que só importa o SDK SuperDoc no ambiente Vite.
- Decisão de pacote SuperDoc cliente registrada em `changes.md`.

**Rastreio:** pré-requisito Solução 1; US0006-RF02 (SuperDoc); US0009-RF01 (SDK).

---

## T1 — Dependências

**Depende de:** T0 (pacotes SuperDoc / `ai` 7 confirmados).

**Repositório `.` — `src/frontend/package.json`**

| Pacote | Uso |
|---|---|
| `vue-router` | hash/history mínimo; rota inicial `#/templates/new` |
| `tailwindcss` + `@tailwindcss/vite` | Tailwind CSS 4 |
| `superdoc` e/ou `@superdoc/sdk` | preview (versão 2.x alinhada ao spike T0) |

**devDependencies (frontend):**

| Pacote | Uso |
|---|---|
| `@vue/test-utils` | mount de componentes (RF03) |
| `happy-dom` ou `jsdom` | ambiente DOM no Vitest para Vue |

**`src/frontend/vite.config.ts`:** plugin Tailwind; **sem** `define` injetando URL de API externa.

**`src/backend/package.json`:**

| Pacote | Nota |
|---|---|
| `ai` | série **7.x** (substituir ^4.x atual) |
| `@ai-sdk/google` | Gemini |
| `@ai-sdk/groq` | Groq |
| `zod` | versão compatível com `ai` 7 (4.x se exigido pelo lock) |

Rodar `npm install` no container; atualizar `package-lock.json` na raiz.

**`vitest.config.ts` (raiz):**

- `test.environment`: `happy-dom` (ou `jsdom`) para `src/frontend/**/*.spec.ts`; manter `node` para backend **ou** usar `projects` separados se necessário.
- `exclude`: `**/*.live.test.ts`.

**Validação:**

- Lock lista novos pacotes; frontend **não** inclui `@ai-sdk/*`.
- `npm run build --workspace src/frontend` compila após config mínima Tailwind.

**Rastreio:** US0006-RF01 (build sem API env); US0009-RF05 (segredos só em `ai`).

---

## T2 — US 0009: GeminiProvider, GroqProvider, registry

**Depende de:** T1.

**Repositório `.` — `src/backend/modules/ai`**

| Arquivo | Responsabilidade |
|---|---|
| `providers/gemini.ts` | `AIProvider`; lê `GOOGLE_GENERATIVE_AI_API_KEY`, `GEMINI_MODEL` (default `gemini-2.5-flash`); `generateText` + schema Zod; `maxRetries: 0` |
| `providers/groq.ts` | idem com `GROQ_API_KEY`, `GROQ_MODEL` (default `llama-3.3-70b-versatile`) |
| `providers/registry.ts` | `resolveProvider`: `demo` \| `gemini` \| `groq`; retorna `null` se chave ausente/vazia para gemini/groq |
| `providers/gemini.test.ts`, `groq.test.ts` | mock de `generateText`; RF02 chave ausente; RF03 `maxRetries: 0`; schema inválido → `ok: false` / `provider_unavailable` |

**Regras:**

- `buildAnalysisContext` antes da chamada ([ADR 0005](../../../../product/adr/0005-fronteira-do-prompt.md)).
- Sem fallback Gemini ↔ Groq.
- Falha de rede/parse → `AnalyzeResult` `ok: false` com `provider_unavailable` (padrão Demo).
- Chaves **somente** em `process.env` dentro desses módulos.

**Validação:** testes unitários passam sem variáveis de chave definidas (mocks).

**Rastreio:** US0009-RF01–RF05; Goals conjunto (providers ao vivo opt-in).

---

## T3 — US 0007: erros e schema de confirmação

**Depende de:** T1.

**Repositório `.` — `src/backend/modules/documents`**

| Arquivo | Conteúdo |
|---|---|
| `errors.ts` | Estender códigos: `title_taken`, `no_accepted_field`, `not_found`, `validation_error` (helpers JSON `{ error: { code, message } }`, mensagens em inglês) |
| `schemas/confirm-multipart.ts` | Zod: `title` string não vazia; `category` opcional; parse de `mergeFields` JSON; enum `definitionSource`; regra ≥1 `accepted_suggestion` |

**Validação:** testes unitários do schema (T5) cobrem merge inválido e array sem accepted.

**Rastreio:** US0007-RF02, RF05; contrato `POST /templates`.

---

## T4 — US 0007: serviços de persistência

**Depende de:** T3.

**Repositório `.`**

| Arquivo | Responsabilidade |
|---|---|
| `services/confirm-template.ts` | Transação: insert `template` (UUID/ULID, `confirmed_at` ISO UTC, `docx_blob`) + `merge_field` rows; captura `SQLITE_CONSTRAINT_UNIQUE` → `title_taken`; valida tamanho arquivo |
| `services/list-templates.ts` | `SELECT` até **100** registros, `ORDER BY confirmed_at DESC`, projeção para DTO (`mergeFieldCount`) |
| `services/delete-template.ts` | `DELETE` por `id`; `404` se ausente (CASCADE em `merge_field`) |
| `services/confirm-template.test.ts` | unitário: sem accepted; título normalizado se spec exigir trim |

**Regras:**

- Usar `getDb()` de `db/connection.ts`.
- Buffer DOCX ≤ `MAX_DOCX_UPLOAD_BYTES` antes de gravar.
- Rollback em qualquer falha de validação.

**Validação:** testes unitários com SQLite em `/tmp` por caso.

**Rastreio:** US0007-RF01, RF03, RF04, RF05.

---

## T5 — US 0007: rotas HTTP `GET` / `POST` / `DELETE` `/templates`

**Depende de:** T4.

**Repositório `.`**

| Arquivo | Mudança |
|---|---|
| `routes/templates.ts` | Manter `POST /analyze`; acrescentar `POST /` (collection) com `multer.single('file')`, `GET /`, `DELETE /:id` |
| `routes/templates.persist.test.ts` | supertest + `createApp()` + `bootstrapServices()`; env test `/tmp` |

**Cenários HTTP obrigatórios:**

| RF | Cenário |
|---|---|
| RF01 | POST válido → `201`, corpo com `id`, linhas em DB, `docx_blob` não nulo |
| RF02 | segundo POST mesmo `title` → `422` `title_taken`, contagem inalterada |
| RF03 | seed 101 templates → GET retorna `templates.length` ≤ 100, ordem `confirmed_at` DESC |
| RF04 | DELETE existente → `204`, sem linhas template/merge_field |
| RF04b | DELETE id desconhecido → `404` `not_found` |
| RF05 | `mergeFields` sem `accepted_suggestion` → `422` `no_accepted_field` |
| RF06 | regressão: após analyze (mock ou demo), `COUNT(template)` inalterado se não POST confirm |

**Validação:** `npm test` inclui novo arquivo; rotas montadas em `/templates` (paths finais `/templates`, `/templates/:id`).

**Rastreio:** US0007-RF01–RF06; contratos spec § `POST /templates`, `GET /templates`, `DELETE /templates/:id`.

---

## T6 — US 0006: fundação frontend (tokens, Tailwind, router)

**Depende de:** T1.

**Repositório `.` — `src/frontend`**

| Arquivo | Conteúdo |
|---|---|
| `src/styles/tokens.css` | Port das variáveis de [`.ai/product/prototype/styles.css`](../../../../product/prototype/styles.css) (cores, fontes, `--layout-max`, sombras) |
| `src/main.ts` | import tokens + Tailwind entry |
| `src/router.ts` | rota `/templates/new` (hash mode `createWebHashHistory` se protótipo `#/…`) |
| `src/App.vue` | `<RouterView />` + layout mínimo |
| `index.html` | fontes Google (Montserrat, IBM Plex Mono, Source Serif 4) se necessário |

**Validação:**

- `npm run build --workspace src/frontend` produz `dist/` servido pelo Express.
- Nenhuma referência a `import.meta.env.VITE_DOCUMENT_API` no código.

**Rastreio:** US0006-RF01; US0006-RF05 (base visual).

---

## T7 — US 0006: componentes chrome e upload

**Depende de:** T6.

**Repositório `.` — `src/frontend/src/components`**

Implementar conforme [`design-spec.md`](./design-spec.md) § “US 0006 — Template upload”:

| Componente | Região do design-spec / protótipo |
|---|---|
| `AppHeader.vue` | Barra superior; `<select>` Read files with; opções gemini/groq/demo; **`demo` selected por default** |
| `ModeTabs.vue` | “Set up a template” ativo; “Create a subcontract” desabilitado ou stub |
| `StepIntro.vue` | eyebrow, título, subtítulo |
| `StepCounter.vue` | “Step 1 of 4” |
| `FileDropzone.vue` | zona de arquivo + “Choose a file” |
| `TextField.vue` | title (required), category (optional) |
| `ButtonPrimary.vue` | “Read my document →” |
| `TemplateUploadView.vue` | compõe cartão + campos + ação primária |

Referência visual: [`prototypes/us0006-template-upload.png`](./prototypes/us0006-template-upload.png).

**Validação:** inspeção manual ou snapshot leve; lint Vue sem erros.

**Rastreio:** US0006-RF03, RF05; design-spec regiões header/modos/cartão.

---

## T8 — US 0006: `DocumentPreview` (SuperDoc)

**Depende de:** T7, spike T0.

**Repositório `.`**

| Arquivo | Responsabilidade |
|---|---|
| `components/DocumentPreview.vue` | Monta SuperDoc ao receber `File`/`ArrayBuffer`; contêiner `--shadow-page`, `--font-document`; abaixo do cartão ([design-spec](./design-spec.md) § Variações) |
| `TemplateUploadView.vue` | Ao selecionar DOCX, passar buffer ao preview |

**Regras:**

- Destruir/recriar instância SuperDoc ao trocar arquivo (evitar leak).
- Não enviar arquivo ao servidor até “Read my document”.

**Validação:**

- Manual: escolher um dos `docs/subcontract-*.docx` via file picker → conteúdo legível.
- Opcional: teste com fixture pequeno em `src/frontend` (se tamanho aceitável) ou mock do adapter SuperDoc.

**Rastreio:** US0006-RF02; design-spec `DocumentPreview`.

---

## T9 — US 0006: cliente API e fluxo de análise

**Depende de:** T7, T8; backend T2 opcional para demo/gemini em dev manual.

**Repositório `.`**

| Arquivo | Responsabilidade |
|---|---|
| `src/api/templates.ts` | `analyzeTemplate(file: File, provider: string)` → `fetch('/templates/analyze', { method: 'POST', body: FormData })` — path **relativo** |
| `TemplateUploadView.vue` | Estado loading/erro; botão primário chama API com `file` + provider do header (provide/inject ou composable) |
| Mensagem de erro | `422` `provider_unavailable` → texto em inglês; **não** navegar para revisão; preservar title/category/file quando possível |

**Testes `src/frontend`:**

| Arquivo | Cobertura |
|---|---|
| `AppHeader.spec.ts` ou `TemplateUploadView.spec.ts` | RF03: select visível; options gemini, groq, demo; default demo |
| `templates.api.spec.ts` ou view spec com `vi.stubGlobal('fetch')` | RF04: FormData contém `file` e `provider` |

**Validação:** testes frontend passam no Vitest; nenhuma URL absoluta para API.

**Rastreio:** US0006-RF04, RF04b; CA corrigidos (8080, sem 3001).

---

## T10 — Regressão e integração cruzada

**Depende de:** T2, T5, T9.

**Repositório `.`**

| Área | Ação |
|---|---|
| `templates.analyze.test.ts` | Manter cenários US 0005; `provider=gemini` com registry mock ou chave ausente → `422`; com mock de provider → `200` opcional |
| `modules/documents/boundary.test.ts` | Sem `@ai-sdk/*` nem env keys |
| `modules/ai/boundary.test.ts` | Sem sqlite/superdoc/documents |
| `modules/ai/services/analyze.test.ts` | Ajustar se assinatura `ai` 7 mudar |
| Frontend smoke | `App.spec.ts` atualizado se root component mudar |

Excluir `**/*.live.test.ts` do run padrão (RF04 US 0009).

**Validação:** `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` → exit `0`.

**Rastreio:** US0007-RF06; US0009-RF04; Goals regressão spec.

---

## T11 — Lint, test e build (container)

**Depende de:** T10.

| Comando (`project.mdc`) | Resultado |
|---|---|
| `docker compose run --rm app npm run lint` | exit `0` |
| `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` | exit `0` |
| `docker compose run --rm app npm run build` | exit `0`; `frontend/dist` + backend `dist` |

**Validação adicional (manual, dev):**

- `docker compose up -d` → `GET http://localhost:8080/` serve Vue (não placeholder).
- `curl -F file=@docs/....docx -F provider=demo http://localhost:8080/templates/analyze` → `200`.
- POST confirm via testes HTTP (T5); não exige UI.

**Rastreio:** toolchain monorepo; US0006-RF01.

---

## T12 — Encerramento da leva (dev)

**Depende de:** T11.

- Entrada em `changes.md`: spikes T0, pacotes, arquivos tocados, resultado dos três comandos, notas para QA browser (SuperDoc + screenshot vs `prototypes/us0006-template-upload.png`).
- Não abrir PR (delivery após QA).
- Não commitar (salvo pedido explícito do humano).

---

## Mapa de critérios

### US 0006

| Critério | Tarefa(s) |
|---|---|
| US0006-RF01 app origem única / build sem API env | T1, T6, T9, T11 |
| US0006-RF02 SuperDoc + fixture `docs/` | T0, T8, T11 (manual QA) |
| US0006-RF03 select gemini/groq/demo persistente | T7, T9 |
| US0006-RF04 analyze multipart + provider | T9, T10 |
| US0006-RF04b erro provider na UI | T9 |
| US0006-RF05 aderência visual | T6, T7; QA vs [`prototypes/us0006-template-upload.png`](./prototypes/us0006-template-upload.png) + [`design-spec.md`](./design-spec.md) |
| Default provider **Demo** | T7 (`AppHeader`) |

### US 0007

| Critério | Tarefa(s) |
|---|---|
| US0007-RF01 confirmar persiste | T4, T5 |
| US0007-RF02 `title_taken` | T3, T4, T5 |
| US0007-RF03 listagem ≤100 DESC | T4, T5 |
| US0007-RF04 remoção | T4, T5 |
| US0007-RF04b `not_found` | T3, T5 |
| US0007-RF05 `no_accepted_field` | T3, T4, T5 |
| US0007-RF06 analyze não grava | T5, T10 |
| Contrato `POST /templates` multipart | T3, T5 |

### US 0009

| Critério | Tarefa(s) |
|---|---|
| US0009-RF01 providers na rota analyze (manual com chave) | T2, T11 manual |
| US0009-RF02 chave ausente → `provider_unavailable` | T2, T10 |
| US0009-RF03 `maxRetries: 0` | T2 |
| US0009-RF04 suíte sem rede | T1 (exclude live), T2, T10 |
| US0009-RF05 fronteira segredos | T2, T10 |

### Conjunto / ADRs

| Item | Tarefa(s) |
|---|---|
| ADR 0007 origem única | T6, T9 |
| ADR 0008 facade in-process | T10 (regressão) |
| ADR 0004 SuperDoc AGPL | T0, T8 (cliente); servidor inalterado |
| Sem UI confirm/list/delete | T5 (só API), T7–T9 (sem rotas extras) |

## Encerramento da demanda

Após QA aceito: `delivery-engineer` commita a partir de `changes.md`, push de `feature/lote-c`, PR único para `main`. Mensagem de commit no padrão `#0006 - <why>` (ou ID acordado para o lote); título/corpo do PR em inglês conforme `project.mdc`.