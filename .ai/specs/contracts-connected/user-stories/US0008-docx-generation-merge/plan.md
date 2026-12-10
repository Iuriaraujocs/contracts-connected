---
status: draft
us: "0008"
project: contracts-connected
solution: 1
---

# Plano: Lote D — US 0008 — Geração DOCX (Merge fields)

Solução aprovada: **Solução 1 — `POST /templates/:templateId/generate` + SuperDoc content controls por tag** ([spec.md](./spec.md), [decisions.md](./decisions.md)). Rota de produto na origem `http://localhost:8080`; corpo JSON `values`; resposta binária DOCX; **sem** `provider`; **sem** persistir Contrato gerado; **sem** chamadas ao módulo de IA ([ADR 0002](../../../../product/adr/0002-ia-nao-redige-clausula.md), [ADR 0004](../../../../product/adr/0004-superdoc-agpl-e-docx-engine.md), [ADR 0007](../../../../product/adr/0007-um-express.md), [ADR 0008](../../../../product/adr/0008-rotas-internas-ai-e-facade.md)).

Escopo **somente backend** (`src/backend`). Sem `design-spec.md`, sem `prototypes/`, sem alterações em `src/frontend/`.

Este plano **não** edita `spec.md`, `demand.md`, `decisions.md`, `lessons.md` nem arquivos do backlog.

## Repositório

| Path | Papel | Agente | Branch de integração | Branch da demanda |
|---|---|---|---|---|
| `.` | backend (`src/backend`) | `developer` | `main` | `feature/0008-docx-generation-merge` |

**Git:** checkout no diretório principal do monorepo, **sem worktree** (base `main` pós Lote C). Criar a branch conforme [git.md](../../../../../.cursor/skills/demand-flow/references/git.md):

```bash
git fetch origin main
git status --porcelain   # deve estar limpo
git switch main
git pull --ff-only origin main
git switch -c feature/0008-docx-generation-merge
```

Se `feature/0008-docx-generation-merge` já existir localmente, continuar nela. Commits ficam com o `delivery-engineer` após QA; durante o dev, registrar em `changes.md` nesta pasta.

## Restrições já fechadas

- ESM (`"type": "module"`), imports locais com sufixo `.js`, `NodeNext` no backend.
- Rota: **`POST /templates/:templateId/generate`** montada em `documentsRouter` → `templatesRouter` (não `modules/contracts`).
- Corpo raiz Zod **`.strict()`** — presença de `provider` → `422` / `validation_error` (não ignorar silenciosamente).
- Chaves em `values` devem ser subconjunto exato de `merge_field.name` do template; chave extra → `validation_error`.
- Campos obrigatórios: todos os `merge_field.name` do template, exceto `scope_amount_in_words` (derivado no servidor quando o field existe e `scope_amount` é válido).
- Valor enviado em `scope_amount_in_words` é **ignorado**; servidor usa derivado.
- `scope_amount` ilegível com `scope_amount_in_words` no template → `422` / **`empty_field`** (decisão da spec).
- Novo código de erro Document: **`empty_field`** em `errors.ts` + helper `emptyFieldError`.
- Substituição DOCX: `merge_field.name` = **tag** SuperDoc; `contentControls.selectByTag` + `setValue` (ou API equivalente em `@superdoc/sdk` pinado no `package.json`).
- Geração **não** importa `@ai-sdk/*`, **não** chama `analyzeDocumentFacade` nem handlers `/internal/ai/*`.
- Geração **não** grava linhas novas em SQLite; contagem `template` e `merge_field` inalterada após `200`.
- `error.message` em inglês; sucesso `200` com `Content-Type` OOXML e `Content-Disposition: attachment` com `sanitizedTitle.docx`.
- `@superdoc/sdk` já em `src/backend` (`2.33.x` no lock atual); spike confirma API de escrita; alinhar patch se necessário sem mudar contrato HTTP.
- Suíte padrão: mock global em `src/backend/test/setup-mocks.ts` — estender para pipeline de **escrita**; teste SuperDoc real em arquivo **separado** excluído do mock (ver T9).
- Testes: `APP_ENV=test`, `SQLITE_PATH=/tmp/*.sqlite`; nunca `/data/app.sqlite`.
- Nenhuma migração SQLite.
- Referência de algoritmo extenso: [`.ai/product/prototype/data.js`](../../../../product/prototype/data.js) (`amountInWords`).

## Ordem

```
T0 → T1 → T2 → T2b → T3 → T4 → T5 → T6 → T7 → T8 → T9 → T10 → T11 → T12
```

| Tarefa | Foco | Destrava |
|---|---|---|
| **T0** | Branch + spike SuperDoc (tags, header/footer, save → buffer) | T5, T9 |
| **T1** | `empty_field` + util sanitização de filename | T6, T7 |
| **T2** | `amountInWordsFromUsdString` + testes unitários | T4 |
| **T2b** | Schema Zod `generate-body` + testes | T4, T7 |
| **T3** | `load-template-for-generation` (SQLite) | T6 |
| **T4** | Mapa de valores efetivos (trim, derivar extenso, validar obrigatórios) | T6 |
| **T5** | Extensão `superdoc-runtime` (open + mutate + export buffer) + mock em `setup-mocks` | T6, T8 |
| **T6** | Serviço `generate-docx` (orquestração) | T7 |
| **T7** | Rota `POST /:templateId/generate` em `templates.ts` | T8 |
| **T8** | Testes HTTP integração + spy facade + contagens SQLite | T10 |
| **T9** | Teste SuperDoc real (`*.superdoc.test.ts`) + fixture body/header/footer | T10 |
| **T10** | Regressão fronteiras + lint/test/build container | T11 |
| **T11** | `changes.md` (sem commit / PR) | QA |
| **T12** | (reservado humano) aprovação deste plano antes de `awaiting-dev-start` | dev |

T2 e T2b podem ser feitos em paralelo após T1; T3–T4 após T2; T5 após T0.

---

## T0 — Branch e spike SuperDoc (content controls)

**Depende de:** `main` atualizado localmente.

**Repositório `.`**

1. Criar ou continuar `feature/0008-docx-generation-merge` (ver seção Git).
2. Spike no container (script temporário ou teste esqueleto **não** commitado como produto): com `@superdoc/sdk` do backend, abrir um dos fixtures `docs/subcontract-*.docx`, inspecionar se existem content controls com `tag` igual a nomes do catálogo (ex.: `scope_amount`, `buying_company_name`).
3. No mesmo spike: provar fluxo `open` → `selectByTag({ tag })` → `setValue` (ou equivalente) → **export bytes** (save para temp file ou API de buffer).
4. Verificar se algum field aparece em **header/footer** nos fixtures reais; anotar em `changes.md` se CA03 exige fixture sintética.

Não commitar scripts descartáveis do spike.

**Validação:**

- Spike executável com `docker compose run --rm app node <script>` ou Vitest local `*.superdoc.test.ts` provisório.
- Decisão “fixture real vs sintética para RF03” registrada em `changes.md`.

**Rastreio:** pré-requisito Solução 1; pergunta em aberto da spec (tags nos DOCX de `docs/`).

---

## T1 — Erros e filename seguro

**Depende de:** — (pode iniciar junto com T0).

**Arquivos**

| Arquivo | Ação |
|---|---|
| `src/backend/modules/documents/errors.ts` | Acrescentar `'empty_field'` em `DocumentErrorCode`; exportar `emptyFieldError(message?)` |
| `src/backend/modules/documents/services/sanitize-template-filename.ts` | Novo: derivar nome de download ASCII do `title` (sem path traversal, caracteres proibidos → `_`) |
| `src/backend/modules/documents/services/sanitize-template-filename.test.ts` | Casos: título normal, `/`, `..`, vazio → fallback |

**Validação:**

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test -- src/backend/modules/documents/services/sanitize-template-filename.test.ts
```

**Rastreio:** US0008-RF02; contrato `Content-Disposition` na spec.

---

## T2 — Valor por extenso (regra pura)

**Depende de:** —.

**Arquivos**

| Arquivo | Ação |
|---|---|
| `src/backend/modules/documents/services/amount-in-words.ts` | `amountInWordsFromUsdString(raw: string): string` — mesma limpeza e limites que `amountInWords` em `data.js`; retorno `""` se inválido ou > 999_999_999 |
| `src/backend/modules/documents/services/amount-in-words.test.ts` | Tabela de casos: `$638,000.00` → string esperada do protótipo; centavos `01`; só dólares; vazio; malformado; limite superior |

**Validação:**

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test -- src/backend/modules/documents/services/amount-in-words.test.ts
```

**Rastreio:** US0008-RF04, US0008-RF04b.

---

## T2b — Schema HTTP do corpo de geração

**Depende de:** T1 (códigos de erro estáveis referenciados nos testes).

**Arquivos**

| Arquivo | Ação |
|---|---|
| `src/backend/modules/documents/schemas/generate-body.ts` | Zod: objeto raiz `{ values: record<string, string> }` com `.strict()` no raiz (rejeita `provider` e chaves desconhecidas no raiz); export `parseGenerateBody(raw)` → success ou issues |
| `src/backend/modules/documents/schemas/generate-body.test.ts` | `provider` no raiz → falha; `values` ausente; tipos errados |

**Nota:** validação de chaves de `values` contra o template fica no serviço (T4), não só no Zod genérico.

**Validação:**

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test -- src/backend/modules/documents/schemas/generate-body.test.ts
```

**Rastreio:** US0008-RF01, US0008-RF07.

---

## T3 — Carregar template para geração

**Depende de:** T2 (opcional), schema SQLite existente US 0007.

**Arquivos**

| Arquivo | Ação |
|---|---|
| `src/backend/modules/documents/services/load-template-for-generation.ts` | `loadTemplateForGeneration(templateId)` → `{ id, title, docxBlob, fields: { name, bodyOccurrences, headerOccurrences, footerOccurrences }[] }` ou `not_found` |

Usar `getDb()`; query em `template` + `merge_field` por `template_id`.

**Validação:**

Teste unitário com SQLite `/tmp` em `load-template-for-generation.test.ts`: template inexistente; template com N fields.

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test -- src/backend/modules/documents/services/load-template-for-generation.test.ts
```

**Rastreio:** US0008-RF06; base para RF03.

---

## T4 — Valores efetivos e validação de campos

**Depende de:** T2, T3.

**Arquivos**

| Arquivo | Ação |
|---|---|
| `src/backend/modules/documents/services/build-effective-values.ts` | Entrada: lista de `merge_field.name`, `values` do cliente; saída: `Map` name→string ou erro `empty_field` / `validation_error` |
| `src/backend/modules/documents/services/build-effective-values.test.ts` | Obrigatório ausente; trim espaços; ignora `scope_amount_in_words` no JSON mas injeta derivado; `scope_amount` inválido com field extenso no template → `empty_field`; chave extra em `values` |

**Validação:**

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test -- src/backend/modules/documents/services/build-effective-values.test.ts
```

**Rastreio:** US0008-RF02, US0008-RF04, US0008-RF07, US0008-RF04b.

---

## T5 — Runtime SuperDoc de escrita + mock da suíte

**Depende de:** T0 (API confirmada).

**Arquivos**

| Arquivo | Ação |
|---|---|
| `src/backend/modules/documents/services/superdoc-runtime.ts` | Novo helper `withSuperDocDocumentFromBuffer(buffer, fn(doc))` e `exportSuperDocDocumentToBuffer(doc)` (ou callback único que devolve `Buffer`); reutilizar client compartilhado; `discard: true` no close |
| `src/backend/modules/documents/services/apply-merge-field-tags.ts` | Para cada par tag→valor, `selectByTag` + `setValue` em todos os controles retornados |
| `src/backend/test/setup-mocks.ts` | Mock de `withSuperDocDocumentFromBuffer` / export que devolve buffer ZIP mínimo válido (`PK` magic) sem carregar SDK real na suíte padrão |

**Validação:**

- Teste unitário do mock: serviço de geração chamado via mock retorna buffer com prefixo `PK`.
- Regressão: testes existentes de analyze/upload continuam verdes.

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test -- src/backend/modules/documents/routes/templates.analyze.test.ts src/backend/modules/documents/routes/templates.persist.test.ts
```

**Rastreio:** US0008-RF03 (pipeline); ADR 0004.

---

## T6 — Serviço `generate-docx`

**Depende de:** T3, T4, T5.

**Arquivos**

| Arquivo | Ação |
|---|---|
| `src/backend/modules/documents/services/generate-docx.ts` | `generateDocxFromTemplate(templateId, body)` → `ok: true` + `{ buffer, filename }` ou `ok: false` + status + `DocumentErrorBody`; orquestra load → effective values → SuperDoc → buffer; trata `file_unreadable` se open/save falhar |
| `src/backend/modules/documents/services/generate-docx.test.ts` | Unitário com runtime mockado: happy path; not_found; empty_field |

**Validação:**

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test -- src/backend/modules/documents/services/generate-docx.test.ts
```

**Rastreio:** goals da spec; RF05 (sem writes — assert no teste de serviço com spy em `getDb` se aplicável).

---

## T7 — Rota HTTP

**Depende de:** T6, T1, T2b.

**Arquivos**

| Arquivo | Ação |
|---|---|
| `src/backend/modules/documents/routes/templates.ts` | `POST /:templateId/generate`: `express.json()` no router ou parser já global; `parseGenerateBody`; chamar `generateDocxFromTemplate`; `200` binário + headers; erros JSON 404/422 |
| `src/backend/modules/documents/routes/templates.ts` | `TemplatesRouterDeps` permanece focado em analyze se necessário; geração não precisa injetar facade |

**Montagem:** rota já sob `documentsRouter.use('/templates', templatesRouter)` — path final `/templates/:templateId/generate`.

**Validação:** coberta em T8; smoke manual opcional após implementação:

```bash
docker compose up -d
# confirmar template via API existente, depois POST /templates/{id}/generate
```

**Rastreio:** US0008-RF01–RF07; ADR 0007 (8080).

---

## T8 — Testes HTTP de geração

**Depende de:** T7.

**Arquivos**

| Arquivo | Ação |
|---|---|
| `src/backend/modules/documents/routes/templates.generate.test.ts` | `beforeAll` SQLite `/tmp`; helper `confirmTemplate` reutilizando padrão de `templates.persist.test.ts` |

| ID | Cenário |
|---|---|
| RF01 | `POST` com `{ provider, values }` → `422` `validation_error` |
| RF01b | `POST` válido → `200`; `vi.spyOn(aiModule, 'analyzeDocumentFacade')` sem chamadas |
| RF02 | omitir field obrigatório → `422` `empty_field` |
| RF04 | payload com `scope_amount` conhecido + field `scope_amount_in_words` no template → corpo DOCX mockado ou assert via mock SuperDoc que valor derivado foi aplicado |
| RF05 | contagens `template` e `merge_field` antes/depois de `200` |
| RF06 | `templateId` aleatório → `404` `not_found` |
| RF07 | chave extra em `values` → `validation_error` |

Headers: assert `Content-Type` OOXML em sucesso; `Content-Disposition` contém `.docx`.

**Validação:**

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test -- src/backend/modules/documents/routes/templates.generate.test.ts
```

**Rastreio:** tabela “Testes exigidos” da spec.

---

## T9 — Teste SuperDoc real (CA03)

**Depende de:** T0 (estratégia de fixture), T5.

**Arquivos**

| Arquivo | Ação |
|---|---|
| `src/backend/modules/documents/test-helpers/build-docx-with-content-controls.ts` | Gerar DOCX mínimo com content control tagueado no **body** e no **header/footer** (OOXML `w:sdt` + `w:tag`), se fixtures `docs/` não cobrirem isoladamente |
| `src/backend/modules/documents/services/generate-docx.superdoc.test.ts` | `vi.unmock('@superdoc/sdk')` e `vi.unmock('.../superdoc-runtime.js')` **ou** arquivo listado em `vitest.config.ts` `exclude` do `setupFiles` / suite separada conforme padrão do repo |
| `vitest.config.ts` | Se necessário: `exclude` adicional `**/*.superdoc.test.ts` da suíte padrão **e** documentar comando npm opcional `test:superdoc` — **preferência**: rodar no mesmo `npm test` com unmock local e timeout maior (`integrationTimeoutMs`) |

Fluxo do teste: confirmar template com fixture → `generate` → reabrir buffer com SuperDoc real → texto contém valores substituídos em body e header/footer; trecho de cláusula fixa permanece.

**Validação:**

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test -- src/backend/modules/documents/services/generate-docx.superdoc.test.ts
```

(Se excluído da suíte principal, T10 deve incluir este comando explicitamente no `changes.md`.)

**Rastreio:** US0008-RF03; CA03 backlog.

---

## T10 — Regressão e verificação do monorepo

**Depende de:** T8, T9.

**Repositório `.`**

- `src/backend/modules/documents/boundary.test.ts` — verde (sem novos imports proibidos).
- `src/backend/modules/ai/boundary.test.ts` — verde.
- Testes US 0005/0007 existentes (`templates.analyze.test.ts`, `templates.persist.test.ts`) — verde.

| Comando | Resultado esperado |
|---|---|
| `docker compose run --rm app npm run lint` | exit `0` |
| `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` | exit `0` (inclui ou exclui `*.superdoc.test.ts` conforme decisão T9 — documentar) |
| `docker compose run --rm app npm run build` | exit `0` |

**Rastreio:** comandos de `project.mdc`; goals RF01b, RF05.

---

## T11 — Encerramento da leva (dev)

**Depende de:** T10.

- Entrada em `changes.md`: resultado do spike T0, API SuperDoc usada, arquivos criados/alterados, saída dos três comandos T10.
- Não abrir PR (delivery após QA).
- Não commitar (salvo pedido explícito do humano).

---

## T12 — Aprovação do plano (humano / orquestrador)

**Depende de:** este arquivo salvo.

- Humano aprova ou pede ajuste no `plan.md`.
- Orquestrador atualiza `demand.md` e segue para `awaiting-dev-start` quando o lote D entrar na fila de desenvolvimento (ordem D→E→… conforme orientação em `demand.md`).

---

## Mapa de critérios

| Critério | Tarefa(s) |
|---|---|
| US0008-RF01 / RF01b — sem `provider`; sem IA | T2b, T7, T8 |
| US0008-RF02 — `empty_field` | T1, T4, T8 |
| US0008-RF03 — body + header/footer | T5, T9 |
| US0008-RF04 / RF04b — extenso derivado | T2, T4, T8, T9 |
| US0008-RF05 — sem persistir contrato | T6, T8 |
| US0008-RF06 — `not_found` | T3, T8 |
| US0008-RF07 — chave desconhecida | T4, T8 |
| ADR 0002 — sem IA na geração | T6, T8 |
| ADR 0004 — SuperDoc só em `documents` | T5, T9 |
| ADR 0007 — origem 8080 | T7 |
| ADR 0008 — facade não usada na geração | T8 |

## Encerramento da demanda

Após QA aceito: `delivery-engineer` commita a partir de `changes.md`, push de `feature/0008-docx-generation-merge`, PR para `main`, mensagem `#0008 - <por quê>` conforme `project.mdc`.