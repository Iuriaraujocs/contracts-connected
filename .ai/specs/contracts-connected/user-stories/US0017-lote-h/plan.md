---
status: draft
us: ["0017", "0018"]
project: contracts-connected
solution: 1
---

# Plano: Lote H — US 0017 (F06) + US 0018 (F07)

Solução aprovada: **Solução 1 — SuperDoc na conferência + `POST /templates/:templateId/generate` (Lote D Solução 1)** ([spec.md](./spec.md), [design-spec.md](./design-spec.md), [decisions.md](./decisions.md)).

Decisões humanas fechadas:

| ID | Decisão |
|---|---|
| Solução | SuperDoc no viewer de conferência; download via `POST …/generate` (contrato [US 0008](../US0008-docx-generation-merge/spec.md)) |
| D1–D4 | `GET /templates/:id` + `GET …/docx`; sessão `generation` só em memória; não reabrir Solução 2 (preview HTML) |
| Modal Leave | Ao sair de `fill` com valores dirty — [design-spec § Variações](./design-spec.md#variações-propostas) |
| Pós-download | Mensagem `Downloaded…` opcional na conferência — design-spec |

Visual: [`prototypes/us0017-fill.png`](./prototypes/us0017-fill.png), [`prototypes/us0018-review-ready.png`](./prototypes/us0018-review-ready.png), [`prototypes/us0018-review-empty.png`](./prototypes/us0018-review-empty.png); escolha por card em [`US0015-lote-g/prototypes/us0016-contracts-choose.png`](../US0015-lote-g/prototypes/us0016-contracts-choose.png). Seções: [design-spec — US 0017 fill](./design-spec.md#us-0017--formulário-contractsnewfill), [US 0018 review](./design-spec.md#us-0018--conferência-contractsnewreview).

Este plano **não** reescreve `spec.md`, `design-spec.md`, `demand.md`, `decisions.md`, `lessons.md` nem arquivos do backlog.

## Repositório

| Path | Papel | Agente | Branch de integração | Branch da demanda |
|---|---|---|---|---|
| `.` | fullstack (`src/backend`, `src/frontend`) | `developer` | `main` | `feature/0017-lote-h` |

**Pré-requisitos de código (podem não estar na `main`):**

| Entrega | Spec / plano | O que o Lote H assume |
|---|---|---|
| Lote E | [US 0012](../US0012-lote-e/plan.md) | `ModeTabs`, `#/contracts/new` stub ou rota, layout app, provider visível |
| Lote F | [US 0014](../US0014-lote-f/plan.md) | `useSuperDocView`, padrão SuperDoc `viewing` |
| Lote G | [US 0015](../US0015-lote-g/spec.md) | `ContractsChooseView`, `GET /templates`, `Choose` (stub ou navegação), `sourceValue` no `POST /templates` |
| **Lote D** | [US 0008](../US0008-docx-generation-merge/plan.md) | **`POST /templates/:templateId/generate`** + `amount-in-words` + merge SuperDoc no servidor — **ainda não implementado** |

**Integração Lote D:** antes ou no início do desenvolvimento do Lote H, garantir que a rota `generate` exista e passe a suíte do [plano US 0008](./../US0008-docx-generation-merge/plan.md) (T1–T8 mínimo). Ordem recomendada:

1. Se `feature/0008-docx-generation-merge` existir no remoto: `git switch feature/0008-docx-generation-merge` → validar testes de geração → `git switch -c feature/0017-lote-h` a partir dela.
2. Se Lote D não tiver branch: implementar **no mesmo PR** as tarefas **H-B0** (abaixo) espelhando [US 0008 plan](./../US0008-docx-generation-merge/plan.md) sem duplicar spec.
3. Frontend pode usar **mock** de `generate` em testes unitários até H-B0 verde; testes de integração E2E HTTP do Lote H exigem `generate` real.

**Git** — checkout no monorepo principal, **sem worktree** (ver [git.md](../../../../../.cursor/skills/demand-flow/references/git.md)):

```bash
git fetch origin main
git status --porcelain   # deve estar limpo
# Preferir base com Lote G mergeado; senão branch que contém E–G:
# git switch feature/0015-lote-g   # ou equivalente
git switch -c feature/0017-lote-h
# Se Lote D em branch separada:
# git fetch origin feature/0008-docx-generation-merge
# git merge --no-edit origin/feature/0008-docx-generation-merge
```

Se `feature/0017-lote-h` já existir, continuar nela. Commits e PR ficam com o `delivery-engineer` após QA; durante o dev, registrar em `changes.md` nesta pasta.

## Restrições já fechadas

- Origem única `http://localhost:8080`; cliente sem `:3001`/`:3002`, sem `/internal/ai/*` em `fill`/`review`/`generate` (ADR 0007, 0008).
- Geração **sem** `provider` no JSON; rejeitar se presente (`validation_error` no servidor).
- Sessão `GenerationSession` **somente em memória** — sem `sessionStorage`/`localStorage` (RF07 CA05).
- UI em **inglês**; tokens `styles/tokens.css` + [System Design](../../../../product/product.md).
- Não persistir Contrato gerado; após download, SQLite inalterado (RF13, RF15).
- `scope_amount_in_words`: sem input no form; hint derivado; payload omite chave (RF04).
- Conferência: **SuperDoc** com DOCX real, tags = `mergeField.name` (Solução 1 — não HTML `renderDocument`).
- Testes CI: `APP_ENV=test`, `SQLITE_PATH=/tmp/suite.sqlite` (ou arquivos `/tmp` por suíte); nunca `/data/app.sqlite`.
- `sourceFileName` no `GET /templates/:id`: não há coluna hoje — usar fallback `${sanitizedTitle}.docx` até migração futura (pergunta não bloqueante da spec).
- `wide` / `long` no `GET /templates/:id`: derivar no serviço (ex.: `scope_amount` → wide; `scope_description` ou `long: true` heurística por comprimento de `snippet`) — alinhado à spec § Perguntas em aberto.

## Ordem

```
H-T0 → H-B0* → H-T1 → H-T2 ─┬→ H-T5 → H-T6 → H-T7 → H-T8 → H-T9
         (*se generate ausente)  └→ H-T3 → H-T4 ─┘         ↓
                                                      H-T10 → H-T11 → H-T12 → H-T13
```

| Tarefa | Foco | Destrava |
|---|---|---|
| **H-T0** | Branch `feature/0017-lote-h` + checagem de pré-requisitos | H-B0, H-T1–H-T13 |
| **H-B0** | Backend `POST …/generate` (Lote D) se ainda ausente | H-T8, H-T11 |
| **H-T1** | Backend `GET /templates/:id` + `GET …/docx` | H-T2, H-T5, H-T7 |
| **H-T2** | Tipos + cliente API `templates.ts` | H-T5, H-T7, H-T8 |
| **H-T3** | Utils geração (`amount-in-words`, payload, empty fields) + testes | H-T6, H-T7, H-T8 |
| **H-T4** | `apply-preview-values` SuperDoc (cliente) + testes | H-T7 |
| **H-T5** | `useGenerationSession` + dirty / guard helpers | H-T6–H-T9 |
| **H-T6** | Componentes formulário ([design-spec fill](./design-spec.md#us-0017--formulário-contractsnewfill)) | H-T7, H-T8 |
| **H-T7** | Views `ContractFillView` + `ContractReviewView` + viewer SuperDoc | H-T8, H-T9 |
| **H-T8** | Download blob + erros `422`/`404` na review | H-T9, H-T10 |
| **H-T9** | Router, guardas, `Choose` no card (fecha Lote G P4) | H-T10, H-T11 |
| **H-T10** | Suítes Vitest frontend + HTTP backend novos | H-T11 |
| **H-T11** | Regressão monorepo + spy sem IA | H-T12 |
| **H-T12** | Lint, test, build no container | H-T13 |
| **H-T13** | `changes.md` (sem commit / PR) | QA |

H-T3 e H-T4 podem avançar em paralelo após H-T2; H-B0 pode rodar em paralelo com H-T1 se equipe dividir backend.

---

## H-T0 — Branch e baseline

**Depende de:** working tree limpo.

1. Criar ou continuar `feature/0017-lote-h` (comandos na seção Git).
2. Inventariar o que já existe: `GET /templates` (lista), rotas `#/contracts/new`, `ContractsChooseView`, `useSuperDocView` (Lote F).
3. Verificar se `POST /templates/:id/generate` está registrado em `src/backend/modules/documents/routes/templates.ts`. Se **não**, marcar **H-B0 obrigatória** antes do merge do Lote H.
4. Anotar branch base usada (main vs `feature/0008-*` vs `feature/0015-*`) em `changes.md`.

**Validação:** `git branch --show-current` → `feature/0017-lote-h`; lista de gaps documentada.

**Rastreio:** pré-requisito do lote.

---

## H-B0 — Integração Lote D: `POST /templates/:templateId/generate` (se ausente)

**Depende de:** H-T0. **Pule** se a rota já existir e os testes de [US 0008 plan](../US0008-docx-generation-merge/plan.md) passarem.

**Repositório `.` — `src/backend/`** — executar espelhando US 0008 T1–T8 (não redefinir contrato):

| Área | Arquivos (referência US 0008) | Entrega mínima |
|---|---|---|
| Erros | `errors.ts` — `empty_field` | RF17 US 0018 |
| Extenso | `services/amount-in-words.ts` + testes | RF04, RF13 |
| Schema | `schemas/generate-body.ts` (Zod `.strict()`) | sem `provider` |
| SQLite | `load-template-for-generation`, mapa valores efetivos | trim, derivar extenso |
| SuperDoc | `superdoc-runtime` escrita + `generate-docx` | tags = `name` |
| Rota | `templates.ts` — `POST /:templateId/generate` | binário 200, erros JSON |

**Validação:**

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test -- src/backend/modules/documents/routes/templates
```

Incluir ou reutilizar testes de `templates.generate.test.ts` do plano US 0008 (spy facade, contagens SQLite, `empty_field`).

**Rastreio:** RF13–RF17; dependência explícita Lote D; US0008-RF01–RF07.

---

## H-T1 — Backend: detalhe do Template e DOCX

**Depende de:** H-T0.

**Repositório `.` — `src/backend/modules/documents/`**

| Arquivo | Ação |
|---|---|
| `services/get-template-detail.ts` | **novo** — carrega template + `merge_field` ordenados por ordem de inserção; monta JSON [spec § GET :id](./spec.md#get-templatestemplateid-novo); `sourceValue` null → omitir ou null; `wide`/`long` derivados |
| `services/get-template-detail.test.ts` | 200 com fields; 404 `not_found` |
| `services/get-template-docx.ts` | **novo** — lê `docx_blob`; 404; 422 `file_unreadable` se buffer vazio |
| `services/merge-field-layout.ts` | **novo** (opcional) — heurísticas `wide`/`long` |
| `routes/templates.ts` | `GET /:templateId` (JSON antes de rotas ambíguas), `GET /:templateId/docx` (`Content-Type` OOXML, sem JSON wrapper) |

**Regras:**

- `GET /:id` não expõe blob; não lista campos fora do template.
- `sourceFileName`: fallback sanitizado do `title` + `.docx`.
- Ordem `mergeFields` = ordem das linhas no SQLite (ordem de confirmação).

**Validação:**

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test -- src/backend/modules/documents/services/get-template-detail.test.ts
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test -- src/backend/modules/documents/routes/templates
```

**Rastreio:** RF02, RF02b, RF11; contratos GET na spec.

---

## H-T2 — API cliente e tipos compartilhados

**Depende de:** H-T1 (contrato estável).

**Repositório `.` — `src/frontend/`**

| Arquivo | Ação |
|---|---|
| `api/templates.ts` | Estender: `getTemplateById(id)`, `getTemplateDocxBlob(id)`, `generateTemplateDocx(id, values)` — URLs relativas `/templates/...`; `generate` com `response.blob()`, tratar JSON erro em não-OK |
| `api/templates.types.ts` | **novo** se necessário — `MergeFieldDetail`, `TemplateDetail` alinhados ao JSON da spec |
| `api/templates.api.spec.ts` | Testes fetch mock: paths, método POST generate, sem header provider |

**Validação:** `docker compose run --rm app npm test --workspace src/frontend -- src/frontend/src/api/templates`

**Rastreio:** RF02, RF13, RF17.

---

## H-T3 — Lógica pura de geração no cliente

**Depende de:** H-T2 (tipos).

| Arquivo | Ação |
|---|---|
| `lib/amount-in-words.ts` | Paridade com [`.ai/product/prototype/data.js`](../../../../product/prototype/data.js) `amountInWords` |
| `lib/amount-in-words.spec.ts` | Casos incl. `$638,000.00` |
| `lib/generation/build-generate-payload.ts` | `buildGeneratePayload(session)` — trim, omitir `scope_amount_in_words`, só chaves em `mergeFields` |
| `lib/generation/build-generate-payload.spec.ts` | chave extra rejeitada no builder (não enviada) |
| `lib/generation/empty-required-fields.ts` | lista `description` dos vazios; trata extenso via `scope_amount` |
| `lib/generation/empty-required-fields.spec.ts` | RF14 |

**Validação:** testes unitários frontend acima.

**Rastreio:** RF04, RF13, RF14; spec § Testes exigidos.

---

## H-T4 — Preview SuperDoc com valores

**Depende de:** H-T2; recomendado após Lote F `useSuperDocView`.

| Arquivo | Ação |
|---|---|
| `lib/generation/apply-preview-values.ts` | Após mount SuperDoc: para cada `mergeField.name`, `setValue` via API SuperDoc (content controls / tags — mesmo contrato que servidor); incluir valor derivado de extenso **só para exibição** quando field existir |
| `lib/generation/apply-preview-values.spec.ts` | Mock SuperDoc; ordem e skip de `scope_amount_in_words` como input manual |
| `lib/generation/effective-values.ts` | Mapa `values` + derivação extenso para preview e consistência com payload |

**Validação:** testes com mock; smoke manual com fixture DOCX confirmado na suíte.

**Rastreio:** RF11, RF16; Solução 1.

---

## H-T5 — Sessão de geração

**Depende de:** H-T2.

| Arquivo | Ação |
|---|---|
| `generation/useGenerationSession.ts` | **novo** — estado [spec § GenerationSession](./spec.md#sessão-de-geração-cliente-não-http); `startFromTemplate(detail)`, `dirtyGeneration()`, `clearGeneration()`, `visitedReview`, `downloaded`; snapshot `initialValues` |
| `generation/useGenerationSession.spec.ts` | inicialização com `sourceValue`; dirty; clear |

**Regras:** ao `clearGeneration`, perder valores; não persistir em storage.

**Validação:** spec tests.

**Rastreio:** RF06, RF07, RF09, RF12; D4.

---

## H-T6 — Componentes do formulário

**Depende de:** H-T3, H-T5.

| Arquivo | Ação |
|---|---|
| `components/generation/FillFormCard.vue` | Kicker `Details for this subcontract` — [design-spec](./design-spec.md#cartão-do-formulário) |
| `components/generation/FillFieldGrid.vue` | Grid responsiva; `sm:col-span-2` para wide/long |
| `components/generation/MoneyField.vue` | Moeda + hint debounce 150 ms (RF04) |
| `components/generation/LeaveGenerationModal.vue` | Cópia protótipo `Leave this subcontract?` |
| `components/generation/FillField.vue` | `TextField` / textarea por `long`; label = `description` |

**Validação:** `FillForm` component tests (próxima tarefa) ou Storybook manual vs [`us0017-fill.png`](./prototypes/us0017-fill.png).

**Rastreio:** RF03, RF04, RF06; design-spec US 0017.

---

## H-T7 — Views fill e review

**Depende de:** H-T4, H-T5, H-T6; `useSuperDocView` (Lote F).

| Arquivo | Ação |
|---|---|
| `views/ContractFillView.vue` | **novo** — `Step 2 of 3`, intro Fill in; compõe grid; `See my subcontract` → review; `Back to templates` + modal se dirty |
| `views/ContractReviewView.vue` | **novo** — `Step 3 of 3`; callout success/danger; `GenerationReviewViewer` |
| `components/generation/GenerationReviewViewer.vue` | `useSuperDocView` + `getTemplateDocxBlob` cache na sessão; `apply-preview-values` |
| `components/generation/ReviewDocumentShell.vue` | Shell folha (título template, page chrome) — [design-spec review ready](./design-spec.md#todos-os-blanks-preenchidos) |
| `views/ContractFillView.spec.ts` | Sem input extenso; hint money |
| `views/ContractReviewView.spec.ts` | RF14 alert + download disabled |

**Validação:** testes de componente; comparação visual QA vs PNGs em `prototypes/`.

**Rastreio:** RF03–RF05, RF11–RF14; RF16 manual.

---

## H-T8 — Download e tratamento de erros

**Depende de:** H-T7; **H-B0** para integração real.

| Arquivo | Ação |
|---|---|
| `lib/generation/download-docx.ts` | **novo** — `buildGeneratePayload` → `generateTemplateDocx`; extrair filename de `Content-Disposition`; anchor download; magic `PK` opcional em dev |
| `ContractReviewView.vue` | Botão `Download Word file`; loading; `aria-disabled`; mensagens `422 empty_field`, `404`; status `Downloaded…` |
| `lib/generation/download-docx.spec.ts` | Mock fetch blob + erro JSON |

**Validação:** teste componente review + integração HTTP se H-B0 verde.

**Rastreio:** RF13, RF17, RF18.

---

## H-T9 — Rotas, guardas e Choose

**Depende de:** H-T7, H-T8.

| Arquivo | Ação |
|---|---|
| `router.ts` | Rotas `contracts-new-fill`, `contracts-new-review`; guard: sem `generation` válido → `#/contracts/new` |
| `router.ts` | Ao sair de rotas `contracts/new/*` generation para fora do fluxo → `clearGeneration` (RF07) |
| `views/ContractsChooseView.vue` | `Choose`: loading → `getTemplateById` → `startFromTemplate` → `router.push` fill; erro 404 → mensagem + `listTemplates` reconcile; remover `Coming soon` / enable (RF10) |
| `router.spec.ts` | Guardas RF08, RF09; fill/review deep link sem sessão |
| `App.vue` / layout | `ModeTabs` `active` correto em fill/review |

**Regras:** troca `Set up a template` ↔ `Create a subcontract` não chama analyze (RF01); em fill/review, nenhum fetch IA.

**Validação:** `router.spec.ts` + teste Choose com mock API.

**Rastreio:** RF01–RF02, RF08–RF10, RF12; fecha Lote G P4.

---

## H-T10 — Suítes consolidadas

**Depende de:** H-T9.

1. Frontend: todas as specs `generation/*`, views, api.
2. Backend: rotas GET id/docx + regressão lista/delete/analyze.
3. Teste integração: fluxo HTTP confirm template (fixture) → GET detail → POST generate (requer H-B0).

```bash
docker compose run --rm app npm test --workspace src/frontend
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test -- src/backend/modules/documents
```

**Spy:** em teste dedicado, montar fill/review/generate e assert **zero** chamadas a `/templates/analyze`, `/internal/ai/*` (RF01, RF05).

**Rastreio:** spec § Testes exigidos.

---

## H-T11 — Regressão monorepo

**Depende de:** H-T10.

1. `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` (raiz).
2. `boundary.test.ts` backend/ai e documents verdes.
3. Build frontend não quebra bundle SuperDoc.

**Rastreio:** ADR 0002, 0004, 0007.

---

## H-T12 — Verificação de entrega (container)

**Depende de:** H-T11.

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test
docker compose run --rm app npm run lint
docker compose run --rm app npm run build
```

**Rastreio:** `project.mdc` comandos de verificação.

---

## H-T13 — Encerramento da leva (dev)

**Depende de:** H-T12.

Gravar `changes.md`: arquivos, comandos, dependência Lote D (commit/branch), roteiro manual em `http://localhost:8080`:

1. Confirmar Template (fluxo G) → `#/contracts/new` → **Choose** → formulário vs [`us0017-fill.png`](./prototypes/us0017-fill.png).
2. Editar `scope_amount` → hint extenso; sem campo extenso editável.
3. **See my subcontract** → conferência SuperDoc vs [`us0018-review-ready.png`](./prototypes/us0018-review-ready.png); cláusulas fixas visíveis.
4. Esvaziar um blank obrigatório → danger + download off vs [`us0018-review-empty.png`](./prototypes/us0018-review-empty.png).
5. **Back and edit** preserva valores (RF12).
6. **Download Word file** → DOCX `PK`; re-download permitido (RF18).
7. Back to templates com dirty → modal Leave; confirmar descarta sessão (RF06–RF07).
8. Recarregar em `fill` → redirect `#/contracts/new` (RF07).
9. Jornada Bayside (RF16) — checklist valores do brief.

**Não** commitar nem abrir PR (delivery após QA aceito).

**Rastreio:** manual QA spec.

---

## Mapa de critérios

| Critério | Tarefa(s) |
|---|---|
| RF01 modos sem IA em fill/review | H-T9, H-T10 |
| RF02 Choose + formulário + sourceValue | H-T1, H-T2, H-T5, H-T7, H-T9 |
| RF02b 404 card órfão | H-T9 |
| RF03 layout formulário | H-T6, H-T7; QA vs `us0017-fill.png` |
| RF04 valor por extenso | H-T3, H-T6, H-T7 |
| RF05 See subcontract sem generate | H-T7, H-T9 |
| RF06 Back + modal dirty | H-T5, H-T6, H-T7 |
| RF07–RF09 guardas sessão / rota | H-T5, H-T9 |
| RF08 vazio lista templates | H-T9 (Lote G) |
| RF10 Choose ativo | H-T9 |
| RF11 conferência SuperDoc | H-T4, H-T7 |
| RF12 Back and edit | H-T7 |
| RF13 download feliz | H-B0, H-T8 |
| RF14 campos vazios | H-T3, H-T7, H-T8 |
| RF15–RF16 abandono / Bayside | H-T13 manual |
| RF17–RF18 erros / re-download | H-B0, H-T8 |
| Solução 1 | H-T4, H-T7, H-B0 |
| Lote D generate | H-B0 |
| Design-spec | H-T6, H-T7, H-T13 |

## Encerramento da demanda

Após QA aceito: `delivery-engineer` commita a partir de `changes.md`, push de `feature/0017-lote-h`, PR para `main`. Mensagem sugerida: `#0017 - <por quê>` (cobrir 0017+0018 no corpo do PR). Merge manual pelo humano.

**Coordenação:** se Lote D mergear depois do início do H, rebase `feature/0017-lote-h` e remover duplicação em H-B0. Se Lote G ainda não mergeado, PR empilhado ou base `feature/0015-lote-g` até integração.