---
status: draft
us: "0014"
project: contracts-connected
solution: 1
---

# Plano: Lote F — US 0014 (F03 revisão sim/não)

Solução aprovada: **Solução 1 — SuperDoc + decoração por busca de `snippet`** ([spec.md](./spec.md), [design-spec.md](./design-spec.md), [decisions.md](./decisions.md)).

Decisões humanas fechadas:

| ID | Decisão |
|---|---|
| Solução | SuperDoc com marcas no documento por `snippet` (Solução 1) |
| P1 | Se `snippet` sem highlight único: callout `warning` no painel + frase em `Phrase in the document`; sim/não habilitados ([design-spec § Variações](./design-spec.md#variações-propostas)) |
| P2 | Incerta + `No` com campos vazios: gravar **defaults da Sugestão** no instante do clique se o usuário apagou tudo |
| P3 | Diálogo `Leave without saving?` **fora** desta entrega; só `Back` preserva rascunho |
| D1–D4 | `s-${index}`; decisões só no rascunho; validação só em **Yes** na incerta; avanço automático sem botão de confirmar revisão (spec Decision Log) |

Visual: [`prototypes/us0014-review.png`](./prototypes/us0014-review.png) e seções em [`design-spec.md`](./design-spec.md#us-0014--revisão-htemplatesnewreview).

Este plano **não** reescreve `spec.md`, `design-spec.md`, `demand.md`, `decisions.md`, `lessons.md` nem arquivos do backlog.

## Repositório

| Path | Papel | Agente | Branch de integração | Branch da demanda |
|---|---|---|---|---|
| `.` | frontend (`src/frontend`) | `developer` | `main` | `feature/0014-lote-f` |

**Pré-requisito de código:** entrega do [Lote E (US 0012 + 0013)](../US0012-lote-e/plan.md) — `useTemplateDraft`, rotas `analysis` / `review` / `summary`, `Callout`, `TemplateAnalysisView`, stubs, guardas. Se ainda não estiver na `main`, T0 parte de `feature/0012-lote-e` (ou da branch que contém o Lote E) em vez de `main` isolada.

**Git** — checkout no monorepo principal, **sem worktree**, salvo working tree sujo (ver [git.md](../../../../../.cursor/skills/demand-flow/references/git.md)):

```bash
git fetch origin main
git status --porcelain   # deve estar limpo
# Se Lote E já mergeado:
git switch main
git pull --ff-only origin main
git switch -c feature/0014-lote-f
# Se Lote E só existe em branch local/remota:
# git switch feature/0012-lote-e && git pull --ff-only origin feature/0012-lote-e
# git switch -c feature/0014-lote-f
```

Se `feature/0014-lote-f` já existir, continuar nela. Commits e PR ficam com o `delivery-engineer` após QA; durante o dev, registrar em `changes.md` nesta pasta.

## Restrições já fechadas

- **Sem** endpoint novo; **sem** `fetch` ao gravar sim/não (RF02–RF03).
- Origem única `http://localhost:8080`; cliente sem `:3001`/`:3002`, sem `/internal/ai/*` (ADR 0007, 0008).
- Rascunho em memória; estender contrato da spec § Contratos (não SQLite).
- Trocar `Read files with` em revisão **não** dispara `POST /templates/analyze` (RF09).
- Textos de UI em **inglês**; tokens de `styles/tokens.css` + System Design.
- **Ausentes na UI:** `Confirm and continue`, `Finish review`, `Accept all blanks`, rodapé `Preview only`.
- `#/templates/new/summary` permanece **stub** (US 0015); só navegação e `draft.phase = 'summary'`.
- Testes CI: `APP_ENV=test`, `SQLITE_PATH=/tmp/suite.sqlite`; sem rede externa.
- Sem nova dependência npm prevista; sem migração SQLite; **backend inalterado**.

## Ordem

```
T0 → T1 → T2 ─┬→ T5 → T6 → T7 → T8 → T9 → T10
              └→ T3 → T4 ─┘              ↓
                                    T11 → T12 → T13
```

| Tarefa | Foco | Destrava |
|---|---|---|
| **T0** | Branch `feature/0014-lote-f` (base com Lote E) | T1–T13 |
| **T1** | Rascunho — campos de revisão + helpers | T7–T10 |
| **T2** | `lib/review/*` funções puras + testes | T5, T8, T9 |
| **T3** | Composable SuperDoc compartilhado | T7 |
| **T4** | Tokens + CSS das marcas | T6, T7 |
| **T5** | `decorate-snippets.ts` + testes DOM | T7 |
| **T6** | Componentes do painel ([design-spec](./design-spec.md)) | T8, T9 |
| **T7** | `ReviewDocument*` + decoração | T8, T9 |
| **T8** | `TemplateReviewView` + layout workspace | T9, T10 |
| **T9** | Router/guardas; substituir stub review | T10, T11 |
| **T10** | Suíte Vitest (componente, roteador, draft) | T11 |
| **T11** | Regressão monorepo (frontend + boundary) | T12 |
| **T12** | Lint, test, build no container | T13 |
| **T13** | `changes.md` (sem commit / PR) | QA |

T2–T4 podem avançar em paralelo após T1; T5 depende de T2; T7 depende de T3+T5.

---

## T0 — Branch

**Depende de:** Lote E implementado ou branch `feature/0012-lote-e` disponível.

1. Criar ou continuar `feature/0014-lote-f` (comandos acima).
2. Confirmar presença mínima do Lote E: `src/frontend/src/drafts/useTemplateDraft.ts`, rota `templates-review`, `ReviewStubView` (ou equivalente).

**Validação:** `git branch --show-current` → `feature/0014-lote-f`; arquivos do Lote E existem.

**Rastreio:** pré-requisito do lote.

---

## T1 — Rascunho: contrato de revisão

**Depende de:** T0.

**Repositório `.` — `src/frontend/`**

| Arquivo | Mudança |
|---|---|
| `drafts/useTemplateDraft.ts` | Estender `TemplateDraft` conforme [spec § Rascunho](./spec.md#rascunho-no-cliente-estendido): `DraftSuggestion` com `id: s-${i}`, `reviewIndex`, `decisions: Record<SuggestionId, FieldDecision>`, `reviewNote`. Em `setSuccess`: atribuir ids estáveis, `reviewIndex = 0`, `decisions = {}`, `phase = 'review'`. Helpers: `currentSuggestion()`, `recordDecision(choice, overrides?)`, `goPrevField()`, `goToSuggestion(id)`, `clearReviewNote()`. Remover/substituir stub `setDecisions` do Lote E. **Sem** persistência |
| `drafts/useTemplateDraft.spec.ts` | Cobrir: ids após analyze; `recordDecision` variable/fixed; último índice → `phase summary`; `goPrev` / `goTo` preservam `decisions`; P2 defaults em `No` com inputs vazios |

**Regras:**

- `recordDecision('variable')` com `uncertainName` exige nome/descrição trim não vazios (RF05); em falha setar `reviewNote` e não avançar.
- Após decisão válida no último índice: `phase = 'summary'` (navegação fica na view).
- `decisions` é fonte para marcas e para US 0015.

**Validação:**

```bash
docker compose run --rm app npm test --workspace src/frontend -- src/drafts/useTemplateDraft.spec.ts
```

**Rastreio:** RF02–RF06, RF11; contrato rascunho; D1, D2, D3, D4; P2.

---

## T2 — Lógica pura de revisão

**Depende de:** T0.

| Arquivo | Mudança |
|---|---|
| `lib/review/normalize-snippet.ts` | **novo** — colapsar whitespace para busca no DOM (spec edge case) |
| `lib/review/review-navigation.ts` | **novo** — `nextIndexAfterDecision`, `isLastIndex` |
| `lib/review/uncertain-validation.ts` | **novo** — mensagem `Give this blank a name and a short description.`; qual campo focar |
| `lib/review/merge-decision-fields.ts` | **novo** — nome/descrição no clique (incerta vs fechada; P2 em `fixed`) |
| `lib/review/*.spec.ts` | **novo** — RF04, RF05, normalização |

**Validação:** testes unitários dos quatro módulos verdes.

**Rastreio:** RF02, RF04, RF05; cenários edge da spec.

---

## T3 — Mount SuperDoc reutilizável

**Depende de:** T0.

| Arquivo | Mudança |
|---|---|
| `composables/useSuperDocView.ts` | **novo** — extrair de `DocumentPreview.vue`: `mount(file)`, `teardown`, `host` ref, `loading`, `documentMode: 'viewing'` |
| `components/DocumentPreview.vue` | Refatorar para usar `useSuperDocView` (comportamento upload inalterado) |

**Validação:**

```bash
docker compose run --rm app npm test --workspace src/frontend -- src/components/App.spec.ts
```

(regressão shell; adicionar teste mínimo de `DocumentPreview` se a suíte já monta upload)

**Rastreio:** NFR performance (uma instância na revisão); reuso US 0006.

---

## T4 — Tokens e estilos das marcas

**Depende de:** T0.

| Arquivo | Mudança |
|---|---|
| `styles/tokens.css` | `--color-pending-line`, `--color-variable-line`, `--color-fixed-line` (alinhados ao [protótipo](../../../../product/prototype/styles.css) / System Design) |
| `styles/app.css` ou `styles/review-marks.css` | Classes `.mark`, `.mark.is-pending|is-current|is-variable|is-fixed`; foco visível em botão-marca |

Referência visual: [design-spec § Estados visuais](./design-spec.md#estados-visuais-das-marcas-system-design).

**Validação:** inspeção manual ou snapshot em teste de `ReviewLegend` (T6).

**Rastreio:** RF01, RF02; design-spec tokens.

---

## T5 — Decoração por `snippet`

**Depende de:** T2.

| Arquivo | Mudança |
|---|---|
| `lib/review/decorate-snippets.ts` | **novo** — dado root do viewer + lista `suggestions` + `decisions` + `reviewIndex`: localizar ocorrências (texto normalizado), envolver com `<button type="button" class="mark …" data-suggestion-id>`, estados `is-current|is-pending|is-variable|is-fixed`, `aria-current` na da vez; debounce ≤ 100 ms após layout; callback `onGoto(id)`; flag `highlightMiss` por suggestion para P1 |
| `lib/review/decorate-snippets.spec.ts` | **novo** — HTML fixture simples; múltiplas ocorrências mesma classe; sem match → `highlightMiss` |

**Regras:**

- Não editar o DOCX; só DOM decorativo.
- Scroll `scrollIntoView` na marca da vez; `prefers-reduced-motion: reduce` → `behavior: 'auto'`.
- Remount decoração quando `reviewIndex` ou `decisions` mudam, não quando `file` igual.

**Validação:** `decorate-snippets.spec.ts` verde.

**Rastreio:** RF01, RF02, RF06; Solução 1; P1.

---

## T6 — Componentes do painel e chrome

**Depende de:** T4.

**Arquivos novos** (textos conforme [`design-spec.md`](./design-spec.md)):

| Componente | Protótipo / seção |
|---|---|
| `components/review/ChoiceButton.vue` | `Yes, this changes` / `No, keep it as written` + ícones |
| `components/review/DecisionCounter.vue` | `Blank N of M`, subtítulo `Needs a decision` / `Decided` |
| `components/review/ProgressTrack.vue` | barra `(index + 1) / M` |
| `components/review/ReviewLegend.vue` | quatro estilos de marca |
| `components/review/ReviewFootnote.vue` | cópia rodapé painel |
| `components/review/IconPrevBlank.vue` + botão circular | `Previous blank`, disabled no primeiro |
| `components/TextArea.vue` | se ainda não existir do Lote E — descrição incerta |
| `components/review/*.spec.ts` | mounts com textos RF10 |

Reutilizar: `Callout`, `TextField`, `ButtonText`, `StepCounter`, `StepIntro`, `AppHeader`, `ModeTabs` (Lote E).

**Validação:** specs dos componentes novos.

**Rastreio:** RF08, RF10; design-spec componentes.

---

## T7 — Documento na revisão

**Depende de:** T3, T4, T5.

| Arquivo | Mudança |
|---|---|
| `components/review/ReviewDocumentShell.vue` | **novo** — toolbar ícone + `fileName`; legenda página se disponível ou placeholder `Page 1 of 1` (variação aceita) |
| `components/review/ReviewDocument.vue` | **novo** — `useSuperDocView` + chama `decorate-snippets` após mount/load; emite `goto-suggestion`; props: `file`, `suggestions`, `decisions`, `reviewIndex` |
| `components/review/ReviewDocument.spec.ts` | **novo** — mock SuperDoc host + spy decoração / classes |

Layout clipboard: sombra `--shadow-page`, fonte `--font-document` ([design-spec § Workspace](./design-spec.md#workspace-documento--painel)).

**Validação:** teste componente com mocks.

**Rastreio:** RF01, RF06; design-spec folha SuperDoc.

---

## T8 — View de revisão

**Depende de:** T1, T6, T7.

| Arquivo | Mudança |
|---|---|
| `views/TemplateReviewView.vue` | **novo** — `StepCounter` 2/4; intro Review; workspace lg (documento esquerda, painel direita; &lt;900px painel primeiro); compõe `ReviewDocument*` + `ReviewPanel` |
| `components/review/ReviewPanel.vue` | **novo** — kicker, contador, progresso, callout `standIn` (RF08), callout P1 se highlight miss, frase, inputs incerta (RF04), pergunta, `ChoiceButton` ×2, validação RF05 `role="alert"`, `Previous blank`, `Back` → `#/templates/new`; **sem** botões proibidos |
| `views/TemplateReviewView.spec.ts` | **novo** — contador, sim/não avançam, último → `router.push` summary, incerta valida, standIn callout, ausência Confirm/Finish |

Wire eventos: `choose` → `recordDecision` + router se summary; `prev-field`; `goto-suggestion`; provider select inalterado.

**Validação:** `TemplateReviewView.spec.ts` + `ReviewPanel.spec.ts`.

**Rastreio:** RF01–RF08, RF10; CA01–CA05; vs [`us0014-review.png`](./prototypes/us0014-review.png).

---

## T9 — Rotas e guardas

**Depende de:** T8.

| Arquivo | Mudança |
|---|---|
| `router.ts` | `templates-review` → `TemplateReviewView`; remover ou redirecionar `ReviewStubView`; guardas [spec § Rotas](./spec.md#rotas-e-guardas-vue-router): sem draft → upload; `phase failed|reading` → analysis/upload; `suggestions.length === 0` → summary (análise vazia) ou upload; OK com `phase review` e M ≥ 1 |
| `router.spec.ts` | Estender: RF07, RF11; spy `fetch` em revisão ao trocar provider (RF09) |

`SummaryStubView` intacto; apenas entrada pela revisão ou análise vazia.

**Validação:** `router.spec.ts` verde.

**Rastreio:** RF07, RF09, RF11; P3 (sem Leave dialog).

---

## T10 — Suíte frontend consolidada

**Depende de:** T9.

Executar suíte completa do workspace frontend; garantir testes Lote E que mockam review stub atualizados para a view real ou rotas.

**Validação:**

```bash
docker compose run --rm app npm test --workspace src/frontend
```

**Rastreio:** tabela Testes exigidos da spec.

---

## T11 — Regressão monorepo

**Depende de:** T10.

1. `npm test` na raiz (backend inalterado — suites existentes verdes).
2. `boundary.test.ts` frontend/backend sem regressão.
3. Nenhum teste novo chama Gemini/Groq nem `:3001` no cliente.

**Validação:** `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test`

**Rastreio:** ADR 0007/0008.

---

## T12 — Verificação de entrega (container)

**Depende de:** T11.

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test
docker compose run --rm app npm run lint
docker compose run --rm app npm run build
```

**Rastreio:** gate QA automatizado (`project.mdc`).

---

## T13 — Encerramento da leva (dev)

**Depende de:** T12.

Gravar `changes.md`: arquivos tocados, comandos e resultado, roteiro manual QA (`http://localhost:8080`):

- Demo + `docs/subcontract-palmetto-drywall.docx` → analysis → review: `Blank 1 of M`, marcas no SuperDoc, sim/não avançam, screenshot vs [`us0014-review.png`](./prototypes/us0014-review.png).
- Incerta: editar nome/descrição; Yes vazio → alerta; No com campos vazios → defaults (P2).
- `Previous blank` e clique em marca → RF06.
- Último blank → `#/templates/new/summary` sem botão extra (RF03).
- `standIn` → callout amostra (RF08).
- `phase failed` → não entra em review (RF07).
- Trocar provider em review → sem `fetch` analyze (RF09).

**Não** commitar nem abrir PR (delivery após QA aceito).

**Rastreio:** Testes exigidos (manual QA).

---

## Mapa de critérios

| Critério | Tarefa(s) |
|---|---|
| RF01 um blank + contador + scroll | T5, T7, T8; QA vs [`us0014-review.png`](./prototypes/us0014-review.png) |
| RF02 sim/não + marcas variable/fixed | T1, T5, T7, T8 |
| RF03 último → summary | T1, T8, T9 |
| RF04 incerta editável | T6, T8 |
| RF05 validação Yes | T2, T8 |
| RF06 voltar / marca / Back | T1, T5, T7, T8 |
| RF07 failed sem review | T9 |
| RF08 standIn callout | T6, T8 |
| RF09 select não reanalisa | T9 |
| RF10 inglês + a11y | T6, T8 |
| RF11 guardas draft / vazio | T1, T9 |
| P1 highlight miss callout | T5, T8 |
| P2 defaults No | T1, T2 |
| P3 sem Leave dialog | T9 (escopo) |
| D1–D4 decision log | T1, T8 |
| Solução 1 decoração snippet | T5, T7 |
| Sem API nova | (nenhuma tarefa backend) |

## Encerramento da demanda

Após QA aceito: `delivery-engineer` commita a partir de `changes.md`, push de `feature/0014-lote-f`, PR para `main`. Mensagem de commit: `#0014 - <por quê>`. Merge manual pelo humano.

Dependência explícita: se o PR do Lote E ainda não estiver mergeado, coordenar base do PR 0014 (stacked PR ou rebase após merge de `feature/0012-lote-e`).