---
status: draft
us: "0015"
us_ids: ["0015", "0016"]
project: contracts-connected
solution: 1
---

# Plano: Lote G — US 0015 + 0016 (F04 resumo/confirmar + F05 listar/remover)

Solução aprovada: **Solução 1 — seleção SuperDoc + `POST /templates/suggest-field` + contagens/ocorrências no cliente** ([spec.md](./spec.md), [design-spec.md](./design-spec.md), [decisions.md](./decisions.md)).

Decisões humanas fechadas:

| ID | Decisão |
|---|---|
| Solução | SuperDoc com seleção no documento, sugestão via API e `buildMergeFields` com contagem de ocorrências (Solução 1) |
| P1 | `UNIQUE(title)` com `COLLATE NOCASE` **se esforço baixo** neste lote; senão manter SQLite case-sensitive e cliente casefold (avisar em `changes.md`) |
| P2 | **Uma** entrada em `extras` por `snippet` normalizado; reabrir edição atualiza a mesma entrada |
| P3 | Diálogo `Leave before saving?` **fora** deste lote; descarte silencioso do rascunho (igual Lote E) |
| P4 | `Choose` **habilitado** → `#/contracts/new/fill` stub “Coming soon” (sem API de geração) |
| D1–D5 | Decision Log da [spec](./spec.md#decision-log) |

Visual: [`prototypes/us0015-summary.png`](./prototypes/us0015-summary.png), [`prototypes/us0015-ready.png`](./prototypes/us0015-ready.png), [`prototypes/us0016-contracts-choose.png`](./prototypes/us0016-contracts-choose.png), [`prototypes/us0016-contracts-empty.png`](./prototypes/us0016-contracts-empty.png) e seções em [`design-spec.md`](./design-spec.md).

Este plano **não** reescreve `spec.md`, `design-spec.md`, `demand.md`, `decisions.md`, `lessons.md` nem arquivos do backlog.

## Repositório

| Path | Papel | Agente | Branch de integração | Branch da demanda |
|---|---|---|---|---|
| `.` | backend (`src/backend`) e frontend (`src/frontend`) | `developer` | `main` | `feature/0015-lote-g` |

**Pré-requisito de código:** entregas dos [Lotes E (US 0012 + 0013)](../US0012-lote-e/plan.md) e [F (US 0014)](../US0014-lote-f/plan.md) — `useTemplateDraft`, rotas `analysis` / `review` / `summary` (stub), `Callout`, revisão SuperDoc, `lib/review/*`, `decorate-snippets`. Se ainda não estiverem na `main`, T0 parte da branch que contém o Lote F (ex.: `feature/0014-lote-f`) em vez de `main` isolada.

**Git** — checkout no monorepo principal, **sem worktree**, salvo working tree sujo (ver [git.md](../../../../../.cursor/skills/demand-flow/references/git.md)):

```bash
git fetch origin main
git status --porcelain   # deve estar limpo
# Se Lotes E+F já mergeados:
git switch main
git pull --ff-only origin main
git switch -c feature/0015-lote-g
# Se Lote F só existe em branch:
# git switch feature/0014-lote-f && git pull --ff-only origin feature/0014-lote-f
# git switch -c feature/0015-lote-g
```

Se `feature/0015-lote-g` já existir, continuar nela. Commits e PR ficam com o `delivery-engineer` após QA; durante o dev, registrar em `changes.md` nesta pasta. **Um único PR** cobre US 0015 e 0016.

## Restrições já fechadas

- Origem única `http://localhost:8080`; cliente sem `:3001`/`:3002`, sem `fetch` a `/internal/ai/*` (ADR 0007, 0008).
- Rascunho em memória até `POST /templates` `201`; `lastSavedTemplate` só em sessão para rota `ready` (D4).
- `extras[]` separado de `decisions` até montar `mergeFields` (D3).
- Textos de UI em **inglês**; tokens de `styles/tokens.css` + System Design.
- **Ausentes:** rodapé `Preview only`, `Accept all blanks`, formulário de geração real (US 0017+).
- `suggest-field`: uma chamada por abertura de diálogo; debounce **300 ms** após seleção antes de disparar (spec NFR).
- Snippet enviado à API ≤ 8k após trim; sem log do snippet completo no servidor.
- Testes CI: `APP_ENV=test`, `SQLITE_PATH=/tmp/suite.sqlite`; Demo nos testes de sugestão; sem Gemini/Groq real.
- Sem nova dependência npm prevista além do que o AI SDK já usa.

## Ordem

```
T0 → T1 → T2 ─┬→ T4 ─────────────────────────────┐
              └→ T3 ─────────────────────────────┤
                                                 ↓
T0 → T5 → T6 → T7 → T8 → T9 → T10 → T11 → T12 → T13 → T14 → T15
                                                          ↓
                                              T16 → T17 → T18
```

| Tarefa | Foco | Destrava |
|---|---|---|
| **T0** | Branch `feature/0015-lote-g` (base com Lotes E+F) | T1–T18 |
| **T1** | Backend AI — `suggest-field` (schemas, serviço, providers, internal, facade) | T2, T4 |
| **T2** | Backend documents — rota `POST /templates/suggest-field` | T4, T6 |
| **T3** | Backend — validação confirmar (D2) + P1 NOCASE opcional | T4 |
| **T4** | Backend — testes unitários + HTTP (suggest, confirm só `additional_field`) | T16 |
| **T5** | Rascunho — `extras`, `summaryError`, `lastSavedTemplate`, fase summary/ready | T7–T14 |
| **T6** | Cliente API — confirm, list, delete, suggest | T10–T13 |
| **T7** | `occurrence-count` + extensão decoração resumo | T10, T11 |
| **T8** | `build-merge-fields` + política P2 por snippet | T11 |
| **T9** | Componentes de resumo ([design-spec § Summary](./design-spec.md#us-0015--resumo-htemplatesnewsummary)) | T10, T11 |
| **T10** | `AdditionalBlankDialog` + fluxo seleção 300 ms | T11 |
| **T11** | `TemplateSummaryView` + workspace documento | T12, T14 |
| **T12** | `TemplateReadyView` | T14 |
| **T13** | `ContractsChooseView` + empty/card + stub fill (P4) | T14 |
| **T14** | Router, guardas, `ModeTabs` contrato; remover stubs | T15 |
| **T15** | Suíte Vitest frontend (views, draft, router, API mocks) | T16 |
| **T16** | Regressão monorepo `npm test` | T17 |
| **T17** | Lint + build no container | T18 |
| **T18** | `changes.md` (sem commit / PR) | QA |

T1–T4 (backend) podem avançar em paralelo com T5–T9 após T0; T10+ depende de T6 para integração real em testes manuais.

---

## T0 — Branch

**Depende de:** Lotes E e F implementados ou branch `feature/0014-lote-f` (ou equivalente) disponível.

1. Criar ou continuar `feature/0015-lote-g` (comandos acima).
2. Confirmar artefatos mínimos do Lote F: `src/frontend/src/drafts/useTemplateDraft.ts`, `views/TemplateReviewView.vue`, `lib/review/decorate-snippets.ts`, rota `templates-review`, stub `summary` navegável.

**Validação:** `git branch --show-current` → `feature/0015-lote-g`; arquivos do Lote F existem.

**Rastreio:** pré-requisito do lote.

---

## T1 — Backend AI: módulo `suggest-field`

**Depende de:** T0.

**Repositório `.` — `src/backend/modules/ai/`**

| Arquivo | Mudança |
|---|---|
| `schemas/suggest-field-request.ts` | **novo** — `snippet` non-empty trim, `provider` enum (`demo` \| `gemini` \| `groq`); espelhar [spec § suggest-field público](./spec.md#post-templatessuggest-field-novo) na borda documents (provider aqui no internal só `snippet`) |
| `schemas/suggest-field-output.ts` | **novo** — Zod `{ name, description }` (strings não vazias após trim no consumo) |
| `context/suggest-field.ts` | **novo** — instrução fixa + catálogo publicado + trecho marcado como dado (ADR 0005); sem tools/history (reuso padrão de `context/builder.ts`) |
| `services/suggest-field.ts` | **novo** — `suggestFieldName(raw, deps)` com validação, limite 8k, `resolveProvider`, Zod na saída; códigos `validation_error` / `provider_unavailable` |
| `providers/types.ts` | Estender `AIProvider` com `suggestField(input: { snippet, catalog })` |
| `providers/demo.ts` | Implementar heurística/catalógica para trecho (ex.: extrair palavra-chave, mapear campo do catálogo quando possível) |
| `providers/structured-llm.ts` (ou helper novo) | `suggestField` para Gemini/Groq via `generateText` + schema `name`/`description` |
| `providers/gemini.ts` / `groq.ts` | Garantir provider composto exportado com `suggestField` |
| `routes/internal.ts` | `POST /suggest-field` → `suggestFieldName` |
| `index.ts` | Exportar `suggestFieldFacade` (espelho de `analyzeDocumentFacade`) |
| `services/suggest-field.test.ts` | **novo** — Demo 200; snippet vazio 400/422; snippet >8k → `provider_unavailable`; mock provider falha |
| `routes/internal.suggest-field.test.ts` | **novo** — loopback 200 Demo; payload inválido |

**Validação:**

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test --workspace src/backend -- modules/ai/services/suggest-field modules/ai/routes/internal.suggest-field
```

**Rastreio:** RF03–RF05; contratos `POST /internal/ai/suggest-field`; D1.

---

## T2 — Backend documents: rota pública `suggest-field`

**Depende de:** T1.

| Arquivo | Mudança |
|---|---|
| `schemas/suggest-field-body.ts` | **novo** — validar JSON `{ snippet, provider }` na borda Document Service |
| `services/suggest-snippet.ts` | **novo** — parse provider + chamar `suggestFieldFacade`; mapear erros para `DocumentErrorBody` (`provider_unavailable`, `validation_error`) |
| `routes/templates.ts` | Registrar `POST /suggest-field` (JSON, sem multer); handler delega a `suggest-snippet` |
| `routes/templates.suggest-field.test.ts` | **novo** — supertest: Demo 200; snippet vazio 422; provider inválido 422; mock facade falha → `provider_unavailable` |

**Validação:** `templates.suggest-field.test.ts` verde.

**Rastreio:** RF03–RF05; ADR 0008 (facade in-process).

---

## T3 — Backend: confirmar template (D2) e título (P1)

**Depende de:** T0.

| Arquivo | Mudança |
|---|---|
| `schemas/confirm-multipart.ts` | Remover bloco que exige `definitionSource === 'accepted_suggestion'`; manter `mergeFieldsArraySchema.min(1)`; array só contém blanks variáveis enviados pelo cliente |
| `errors.ts` | Ajustar mensagem de `noAcceptedFieldError()` para alinhar ao painel (*at least one blank that changes*) **se** o código ainda expuser esse `error.code`; caso fique morto após remoção do check, remover uso e cobrir só `validation_error` no array vazio |
| `db/migrations/0002_title_nocase.sql` | **opcional (P1)** — recriar índice/constraint `UNIQUE(title COLLATE NOCASE)` se migração incremental for trivial; registrar em `migrate.ts` |
| `services/confirm-template.test.ts` | Caso novo: `parseConfirmMultipartFields` + `confirmTemplate` com **apenas** `additional_field` → 201 |

**Validação:**

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test --workspace src/backend -- confirm-template confirm-multipart
```

(Se não houver `confirm-multipart.test.ts`, criar `schemas/confirm-multipart.test.ts` mínimo.)

**Rastreio:** RF08, RF09; cenário análise vazia + manual; D2; P1.

---

## T4 — Backend: regressão HTTP persistência

**Depende de:** T2, T3.

| Arquivo | Mudança |
|---|---|
| `routes/templates.persist.test.ts` | Estender: `POST /templates` só `additional_field` → 201; regressão list/delete/title_taken inalterada |

Rodar suíte backend documents + ai relacionada.

**Validação:**

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test --workspace src/backend
```

**Rastreio:** RF08, RF18; tabela Testes exigidos (backend).

---

## T5 — Rascunho: resumo, extras e sessão ready

**Depende de:** T0.

**`src/frontend/src/drafts/useTemplateDraft.ts`**

| Mudança |
|---|
| Tipos `AdditionalField`, campos `extras: AdditionalField[]`, `summaryError: 'title' \| 'title-taken' \| 'none'`, `phase` inclui `'summary' \| 'ready'` |
| Módulo ou estado `lastSavedTemplate: LastSavedTemplate \| null` (export getter/setter/clear) fora do objeto draft persistido |
| Helpers: `addOrUpdateExtra(snippetNormalized, payload)` (P2 — upsert por snippet), `removeExtra(id)`, `setSummaryError`, `clearDraftAfterSave()`, `titlesFromList()` para casefold local |
| Entrada em summary: revisão completa ou análise vazia (já roteado no Lote F); `summaryError = 'none'` ao entrar |
| Não persistir em `localStorage` |

**`drafts/useTemplateDraft.spec.ts`:** extras upsert P2; limpar draft após save; `lastSavedTemplate` sobrevive limpeza do draft.

**Validação:** spec do draft verde.

**Rastreio:** RF02, RF06, RF08, RF13, RF14; contrato rascunho; D3, D4; P2.

---

## T6 — Cliente HTTP templates

**Depende de:** T0 (T2 para teste manual integrado).

| Arquivo | Mudança |
|---|---|
| `api/templates.ts` | `confirmTemplate(file, fields)`, `listTemplates()`, `deleteTemplate(id)`, `suggestFieldName(snippet, provider)`; tipos de erro `title_taken`, `provider_unavailable`, etc. |
| `api/templates.api.spec.ts` | Mock `fetch`: URLs relativas `/templates`, `/templates/suggest-field`; sem porta 3001 |

**Validação:** `templates.api.spec.ts` verde.

**Rastreio:** RF03, RF08, RF16–RF18, RF20; ADR 0007.

---

## T7 — Ocorrências e decoração no resumo

**Depende de:** T5.

| Arquivo | Mudança |
|---|---|
| `lib/review/occurrence-count.ts` | **novo** — dado texto do documento (ou DOM root do viewer) + `snippet` normalizado: retorna `{ bodyOccurrences, headerOccurrences, footerOccurrences }`; fallback `1/0/0` se busca falhar (Solução 1) |
| `lib/review/occurrence-count.spec.ts` | **novo** — fixture HTML simples |
| `lib/review/decorate-snippets.ts` | Estender modo **summary**: marcas `variable`/`fixed` das `decisions` + marcas para `extras`; trechos não marcados permanecem selecionáveis; sem `reviewIndex` current |

**Validação:** testes unitários de occurrence + decorate (estender spec existente do Lote F).

**Rastreio:** RF01, RF09; Solução 1.

---

## T8 — Montagem `mergeFields`

**Depende de:** T5, T7.

| Arquivo | Mudança |
|---|---|
| `lib/summary/build-merge-fields.ts` | **novo** — `buildMergeFields(draft, occurrenceLookup)` → array para JSON; `accepted_suggestion` para `decisions` variáveis; `additional_field` para `extras`; omitir `fixed`; `sourceValue` quando conhecido |
| `lib/summary/build-merge-fields.spec.ts` | **novo** — mistura decisions + extras; sem fixed |

**Validação:** testes unitários verdes.

**Rastreio:** RF09.

---

## T9 — Componentes de resumo (visual)

**Depende de:** T0 (componentes base do Lote E: `Callout`, `TextField`, `Button*`).

| Arquivo | Mudança |
|---|---|
| `components/summary/SummaryPanel.vue` | Kicker `Review summary`, título `All reviewed.`, cópia, campos título/categoria, callouts warning/danger ([design-spec](./design-spec.md#workspace)) |
| `components/summary/SummaryCounters.vue` | Três contadores + hint adicionais |
| `components/summary/SummaryDocumentShell.vue` | Toolbar `fileName` + legenda `Click a passage to add a blank` |
| `components/Modal.vue` | **novo** se inexistente — foco preso, `aria-labelledby`, overlay |
| `*.spec.ts` | Contadores derivados; salvar disabled quando `variableCount === 0` |

**Validação:** testes de componente dos contadores/painel.

**Rastreio:** RF01, RF07, RF10; vs [`us0015-summary.png`](./prototypes/us0015-summary.png).

---

## T10 — Campo adicional: seleção e diálogo

**Depende de:** T6, T7, T9.

| Arquivo | Mudança |
|---|---|
| `components/summary/SummaryDocument.vue` | **novo** — `useSuperDocView` + decoração summary; escuta `selectionchange` / API SuperDoc; emite `selection-ready` com texto normalizado; ignora seleção sobre marca existente |
| `components/summary/AdditionalBlankDialog.vue` | Modal [design-spec § Modal](./design-spec.md#modal-campo-adicional-estado-não-na-png-protótipo--prd); dispara **uma** `suggestFieldName` ao abrir; estados loading / erro manual; validação RF06 |
| Debounce 300 ms | Entre seleção válida e abertura do diálogo + chamada API |

Fluxo P2: ao confirmar, `addOrUpdateExtra` por snippet normalizado.

**Validação:** testes do diálogo (mock API); provider failure → hint manual RF05.

**Rastreio:** RF03–RF06; design-spec variação seleção + botão “Add blank” se necessário.

---

## T11 — View resumo

**Depende de:** T8, T9, T10.

| Arquivo | Mudança |
|---|---|
| `views/TemplateSummaryView.vue` | **novo** — `StepCounter` 3/4; intro Summary; workspace lg (documento + painel); `Review again` → `review`; `Save my template` → valida título + `variableCount`, `confirmTemplate`, trata `title_taken` preservando draft (RF11) |
| `views/TemplateSummaryView.spec.ts` | **novo** — contadores, save disabled, title empty, title_taken, mock POST |

**Validação:** `TemplateSummaryView.spec.ts` verde.

**Rastreio:** RF01–RF11, RF14, RF15; vs [`us0015-summary.png`](./prototypes/us0015-summary.png).

---

## T12 — View template pronto

**Depende de:** T5, T11.

| Arquivo | Mudança |
|---|---|
| `views/TemplateReadyView.vue` | **novo** — layout `finish` [design-spec § Ready](./design-spec.md#us-0015--template-pronto-htemplatesnewready); usa `lastSavedTemplate`; CTAs para `#/contracts/new` e novo cadastro |
| `views/TemplateReadyView.spec.ts` | **novo** — metadados exibidos; navegação |

**Validação:** spec da view verde.

**Rastreio:** RF12; vs [`us0015-ready.png`](./prototypes/us0015-ready.png).

---

## T13 — Escolha de template (F05)

**Depende de:** T6.

| Arquivo | Mudança |
|---|---|
| `views/ContractsChooseView.vue` | **novo** — mount `GET /templates`; empty vs lista; `StepCounter` 1/3 |
| `components/contracts/ContractsEmptyState.vue` | Estado vazio [design-spec](./design-spec.md#estado-vazio) |
| `components/contracts/TemplateChoiceCard.vue` | Card coluna; `Remove`, `Choose` → P4 stub |
| `views/ContractsFillStubView.vue` | **novo** — “Coming soon”; sem fetch |
| `*.spec.ts` | Empty; dois cards; remove chama DELETE e atualiza lista; 404 reconcilia GET (RF22) |

**Validação:** testes de componente/view verdes.

**Rastreio:** RF16–RF22; P4; vs [`us0016-contracts-empty.png`](./prototypes/us0016-contracts-empty.png), [`us0016-contracts-choose.png`](./prototypes/us0016-contracts-choose.png).

---

## T14 — Rotas e guardas

**Depende de:** T11, T12, T13.

| Arquivo | Mudança |
|---|---|
| `router.ts` | `templates-summary` → `TemplateSummaryView`; `templates-ready` → `TemplateReadyView`; `contracts-new` → `ContractsChooseView`; `contracts-new-fill` → stub; remover stubs de summary/contracts dos Lotes E/F |
| `router.spec.ts` | Guardas [spec § Rotas](./spec.md#rotas-e-guardas): sem draft → upload; `ready` sem `lastSavedTemplate` → upload; summary sem draft inválido |
| `components/ModeTabs.vue` | Link `#/contracts/new` ativo no modo subcontract |

Descarte RF13: navegar para contracts sem salvar limpa draft (sem modal P3).

**Validação:** `router.spec.ts` verde.

**Rastreio:** RF13, RF14, RF20; P3.

---

## T15 — Suíte frontend consolidada

**Depende de:** T14.

```bash
docker compose run --rm app npm test --workspace src/frontend
```

**Rastreio:** tabela Testes exigidos da spec (frontend).

---

## T16 — Regressão monorepo

**Depende de:** T4, T15.

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test
```

Incluir `boundary.test.ts` e suites US 0005/0006/0014 não regressas.

**Rastreio:** gate integração; ADR 0007/0008.

---

## T17 — Verificação de entrega (container)

**Depende de:** T16.

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test
docker compose run --rm app npm run lint
docker compose run --rm app npm run build
```

**Rastreio:** `project.mdc` comandos de verificação.

---

## T18 — Encerramento da leva (dev)

**Depende de:** T17.

Gravar `changes.md`: arquivos tocados, comandos e resultado, roteiro manual QA (`http://localhost:8080`):

- Revisão com ≥1 sim → resumo: contadores, marcas, `Save my template` vs [`us0015-summary.png`](./prototypes/us0015-summary.png).
- Seleção de trecho → sugestão Demo; falha provider → preenchimento manual e save (RF05).
- Análise vazia + só Campo adicional → 201 (D2).
- `title_taken` → callout danger, decisões intactas.
- Ready → contracts lista novo template; recarregar página → persiste (RF16).
- Remover card → título liberado; confirmar de novo com mesmo título.
- `Choose` → stub fill “Coming soon” (P4).
- Recarregar em summary sem save → sem template fantasma (RF13).

**Não** commitar nem abrir PR (delivery após QA aceito).

**Rastreio:** Testes exigidos (manual QA).

---

## Mapa de critérios

| Critério | Tarefa(s) |
|---|---|
| RF01 contadores + workspace | T7, T9, T11; QA vs summary PNG |
| RF02 Review again | T5, T11, T14 |
| RF03–RF06 Campo adicional | T6, T10, T11 |
| RF07 save desabilitado | T9, T11 |
| RF08–RF11 confirmar / erros | T3, T6, T8, T11 |
| RF09 mergeFields | T7, T8, T11 |
| RF12 ready | T5, T12 |
| RF13 descarte | T5, T14 |
| RF14 guardas | T14 |
| RF15 standIn | T11 (opcional callout) |
| RF16–RF22 F05 | T6, T13, T14 |
| P1 título NOCASE | T3 |
| P2 extra por snippet | T5, T10 |
| P3 sem Leave dialog | T14 |
| P4 Choose stub | T13 |
| D1–D5 | T1–T5, T14 |
| Solução 1 SuperDoc + suggest | T7, T10, T11 |

## Encerramento da demanda

Após QA aceito: `delivery-engineer` commita a partir de `changes.md`, push de `feature/0015-lote-g`, PR para `main`. Mensagem de commit: `#0015 - <por quê>` (cobre 0015+0016). Merge manual pelo humano.

Dependência explícita: se os PRs dos Lotes E/F ainda não estiverem mergeados, coordenar base (stacked PR ou rebase após merge de `feature/0014-lote-f`).