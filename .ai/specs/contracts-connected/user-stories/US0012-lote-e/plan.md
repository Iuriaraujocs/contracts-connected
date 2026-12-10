---
status: draft
us: "0012"
us_ids: ["0012", "0013"]
project: contracts-connected
solution: 1
---

# Plano: Lote E — US 0012 + 0013 (F01 cadastro + F02 provider e análise)

Solução aprovada: **Solução 1 — leitura de amostra no `DemoProvider` + campo `standIn` na resposta** ([spec.md](./spec.md), [design-spec.md](./design-spec.md), [decisions.md](./decisions.md)).

Decisões humanas fechadas (P1–P5):

| ID | Decisão |
|---|---|
| P1 | Aviso de título repetido **não bloqueia** `Read my document` |
| P2 | Cliente conservador (case-insensitive + trim); SQLite `UNIQUE(title)` case-sensitive — sem migração |
| P3 | Stubs mínimos em `review`, `summary`, `#/contracts/new` para navegação e testes |
| P4 | Provider padrão **Demo** (inalterado) |
| P5 | RF20/CA07 (amostra Demo) prevalece; docs de produto revisados depois no `product-flow` |

Visual: [`prototypes/us0012-template-upload.png`](./prototypes/us0012-template-upload.png), [`prototypes/us0013-analysis-reading.png`](./prototypes/us0013-analysis-reading.png), [`prototypes/us0013-analysis-failed.png`](./prototypes/us0013-analysis-failed.png) e seções correspondentes em [`design-spec.md`](./design-spec.md).

Este plano **não** reescreve `spec.md`, `design-spec.md`, `demand.md`, `decisions.md`, `lessons.md` nem arquivos do backlog.

## Repositório

| Path | Papel | Agente | Branch de integração | Branch da demanda |
|---|---|---|---|---|
| `.` | backend (`src/backend`) e frontend (`src/frontend`) | `developer` | `main` | `feature/0012-lote-e` |

**Git** — checkout no monorepo principal, **sem worktree**, salvo working tree sujo (ver [git.md](../../../../../.cursor/skills/demand-flow/references/git.md)):

```bash
git fetch origin main
git status --porcelain   # deve estar limpo
git switch main
git pull --ff-only origin main
git switch -c feature/0012-lote-e
```

Se `feature/0012-lote-e` já existir localmente, continuar nela. Commits e PR ficam com o `delivery-engineer` após QA; durante o dev, registrar em `changes.md` nesta pasta. **Um único PR** cobre US 0012 e 0013.

## Restrições já fechadas

- Origem única `http://localhost:8080`; cliente sem `:3001`/`:3002`, sem `fetch` a `/internal/ai/*` (ADR 0007, 0008).
- Rascunho em memória (`useTemplateDraft`); **sem** `localStorage` / `sessionStorage` / Pinia (D1).
- Análise na rota `#/templates/new/analysis`, não no upload (D2).
- `standIn` aditivo no `200` de `POST /templates/analyze`; fora do `suggestionsOutputSchema` do modelo (D4).
- Nome dos três fixtures Demo: comparação **case-insensitive** (D5).
- `POST /templates/analyze` continua sem gravar `template` (regressão US 0005/0007).
- `GET /templates` só para aviso de título no cliente; chamado ao montar upload e no clique de ler (spec NFR).
- Textos de UI em **inglês**; tokens Tailwind de `styles/tokens.css` / System Design.
- Rodapé “Preview only” do protótipo HTML: **não** implementar.
- Testes CI: `APP_ENV=test`, `SQLITE_PATH=/tmp/suite.sqlite`; sem chamadas reais a Gemini/Groq.
- Sem nova dependência npm prevista; sem migração SQLite.

## Ordem

```
T0 → T1 → T2 ─┬→ T5 → T6 → T7 → T8 → T9 → T10 → T11 → T12
              └→ T3 → T4 ─┘
```

| Tarefa | Foco | Destrava |
|---|---|---|
| **T0** | Branch `feature/0012-lote-e` | T1–T12 |
| **T1** | Backend — `standIn` + `fileName` (facade, Demo, upload, rota) | T2, T3 |
| **T2** | Backend — testes unitários/integração analyze + Demo | T11 |
| **T3** | Frontend — `useTemplateDraft` + `api/templates` (`listTemplates`, `standIn`) | T5–T10 |
| **T4** | Frontend — componentes visuais novos ([design-spec](./design-spec.md)) | T5–T9 |
| **T5** | Frontend — `FileDropzone`, `ModeTabs`, `Callout` no upload | T6 |
| **T6** | Frontend — refatorar `TemplateUploadView` (validar, título, navegar) | T7, T10 |
| **T7** | Frontend — `TemplateAnalysisView` (espera, falha, retry, abort) | T8, T10 |
| **T8** | Frontend — router, guardas, stubs `review` / `summary` / `contracts` | T9, T10 |
| **T9** | Frontend — testes Vitest (componentes, roteador, draft) | T11 |
| **T10** | Regressão integrada (boundary, analyze HTTP, specs US 0005/0006) | T11 |
| **T11** | Lint, test, build no container (`project.mdc`) | T12 |
| **T12** | `changes.md` (sem commit / PR) | QA |

T1–T2 (backend) e T3–T9 (frontend) podem avançar em paralelo após T0; a ordem acima é o **merge lógico** no mesmo branch.

---

## T0 — Branch

**Depende de:** `main` atualizado.

1. Criar ou continuar `feature/0012-lote-e` (comandos acima).
2. Confirmar que `docker compose up -d` sobe o service `app` (opcional antes do dev; obrigatório em T11).

**Validação:** `git branch --show-current` → `feature/0012-lote-e`.

**Rastreio:** pré-requisito do lote.

---

## T1 — Backend: `standIn` e repasse de `fileName`

**Depende de:** T0.

**Repositório `.` — `src/backend/`**

| Arquivo | Mudança |
|---|---|
| `modules/ai/providers/types.ts` | `AnalyzeInput` ganha `fileName?: string`; `AnalyzeResult` ok ganha `standIn?: boolean` (só Demo seta `true`) |
| `modules/ai/providers/demo.ts` | `KNOWN_DEMO_FILES` (3 nomes basename, minúsculas); conhecidos → regex no texto, `standIn: false`; outro nome → `sampleSuggestions(catalog)` com ≥3 campos do catálogo (`scope_amount`, `scope_contract_number`, `project_name`), `standIn: true` |
| `modules/ai/providers/demo.test.ts` | **novo** — três nomes (e caixa `PALMETTO.DOCX`), outro nome, Gemini/Groq mock permanecem `standIn: false` via facade |
| `modules/ai/services/analyze.ts` | `AnalyzeDocumentInput` + `fileName?`; repassa ao provider; corpo `200` inclui `standIn: boolean` (default `false` se provider omitir) |
| `modules/ai/schemas/analyze-request.ts` | `fileName: z.string().optional()` |
| `modules/ai/routes/internal.ts` | repassa `fileName` opcional ao serviço |
| `modules/documents/services/analyze-upload.ts` | input `fileName?`; encaminha ao facade; propaga `standIn` no `200` |
| `modules/documents/routes/templates.ts` | `analyzeUploadedDocx({ buffer, provider, fileName: analyzeReq.file?.originalname })` |

Regras:

- `fileName` **não** entra em prompt nem log (spec segurança / ADR 0005).
- Gemini/Groq ignoram `fileName`; facade sempre `standIn: false` para eles.
- Export público em `modules/ai/index.ts` permanece compatível com `documents`.

**Validação:**

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/t1-demo.sqlite app npm test --workspace src/backend -- modules/ai/providers/demo.test.ts modules/ai/services/analyze.test.ts
```

**Rastreio:** RF14, RF20–RF22; contrato `POST /templates/analyze`; D4, D5.

---

## T2 — Backend: testes de borda HTTP

**Depende de:** T1.

**Arquivos**

| Arquivo | Cobertura |
|---|---|
| `modules/documents/services/analyze-upload.test.ts` | `fileName` repassado; `standIn` no sucesso |
| `modules/documents/routes/templates.analyze.test.ts` | fixture dos três `docs/subcontract-*.docx` → `standIn: false`; DOCX sintético com `originalname` desconhecido + provider `demo` → `standIn: true` e ≥1 suggestion; corrompido / >2 MB / sem arquivo → `file_unreadable`; provider inválido → `validation_error`; facade mock falhando → `provider_unavailable`; **zero** linhas em `template` após analyze |
| `modules/ai/routes/internal.analyze.test.ts` | `fileName` opcional no corpo interno |

**Validação:**

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/t2-analyze.sqlite app npm test --workspace src/backend -- modules/documents/routes/templates.analyze.test.ts modules/documents/services/analyze-upload.test.ts
```

**Rastreio:** RF07, RF14, RF15, RF20–RF22; seção Testes exigidos (integração).

---

## T3 — Frontend: rascunho e API

**Depende de:** T0 (T1 em paralelo para tipar `standIn`).

**Arquivos**

| Arquivo | Mudança |
|---|---|
| `drafts/useTemplateDraft.ts` | **novo** — singleton com estado `TemplateDraft` (spec § Contrato do rascunho): `reset()`, `setFromUpload()`, `beginReading(provider)`, `setFailed()`, `setSuccess(suggestions, standIn)`, `setDecisions()` stub para RF17; **sem** persistência |
| `drafts/useTemplateDraft.spec.ts` | **novo** — reset descarta; fases `holding` → `reading` |
| `api/templates.ts` | `standIn` em `AnalyzeSuggestionsResponse`; `listTemplates()` → `GET /templates`; `analyzeTemplate` aceita `signal?: AbortSignal` |
| `api/templates.api.spec.ts` | atualizar expects para `standIn`; teste `listTemplates` |

**Validação:**

```bash
docker compose run --rm app npm test --workspace src/frontend -- src/api/templates.api.spec.ts src/drafts/useTemplateDraft.spec.ts
```

**Rastreio:** RF11, D1; contrato rascunho.

---

## T4 — Frontend: componentes de análise e callouts

**Depende de:** T0.

**Arquivos novos** (textos e tokens conforme [`design-spec.md`](./design-spec.md) § US 0012 upload, § US 0013 espera/falha, § Estados):

| Componente | Protótipo / seção design-spec |
|---|---|
| `components/Callout.vue` | variantes `danger`, `warning`, `info`; `role="alert"` quando `danger` |
| `components/ButtonText.vue` | link textual `Back` na falha |
| `components/AnalysisWait.vue` | [`us0013-analysis-reading.png`](./prototypes/us0013-analysis-reading.png); frases RF23; barra até ~90% até resposta; `prefers-reduced-motion` sem giro |
| `components/AnalysisWait.spec.ts` | status phrases; reduced motion |
| `components/AnalysisFailed.vue` | [`us0013-analysis-failed.png`](./prototypes/us0013-analysis-failed.png); título, callout com nome do provider, linhas Title/Category/File |
| `components/AnalysisFailed.spec.ts` | textos RF15; `Category` → `None` se vazia |

**Validação:** testes de mount dos `.spec.ts` acima.

**Rastreio:** RF10, RF15, RF23; design-spec componentes novos.

---

## T5 — Frontend: dropzone, modo e callouts no cadastro

**Depende de:** T3, T4.

| Arquivo | Mudança |
|---|---|
| `components/FileDropzone.vue` | Antes de emitir `select`: rejeitar extensão que não seja `.doc`/`.docx` (case-insensitive); mensagem imediata de arquivo que não abre (RF09); sem `Opening…` nesse caso |
| `components/FileDropzone.spec.ts` | **novo** — 700 ms fake timers, reinício com segundo arquivo, PDF imediato |
| `components/ModeTabs.vue` | `Create a subcontract` habilitado; `router.push('/contracts/new')`; prop `active` correta por rota |
| `App.vue` | passar `active` às abas conforme rota (template vs subcontract) |

**Validação:** `FileDropzone.spec.ts` verde.

**Rastreio:** RF08, RF09, RF12, RF13.

---

## T6 — Frontend: tela de cadastro (`#/templates/new`)

**Depende de:** T3, T5.

| Arquivo | Mudança |
|---|---|
| `views/TemplateUploadView.vue` | Remover chamada `analyzeTemplate` e overlay de leitura; ao montar: `listTemplates()` uma vez; aviso título duplicado (trim + lower case vs lista) com `Callout` warning (P1: **não** bloqueia); validações RF04–RF06; `file_unreadable` só se voltar da análise via query/state do draft (fase `failed` com código) ou manter mensagem ao retornar de `analysis` com `Back`; preencher draft e `router.push({ name: 'templates-analysis' })` no clique; `provider` lido no instante do clique (RF03) |
| `views/TemplateUploadView.spec.ts` | **novo** — validações, título repetido, navegação, sem `fetch` analyze na view |

Visual: [`us0012-template-upload.png`](./prototypes/us0012-template-upload.png) + [design-spec § US 0012](./design-spec.md#us-0012--cadastrar-template-htemplatesnew).

Manter `DocumentPreview` abaixo do cartão (variação aprovada design-spec).

**Validação:** spec de view + snapshot manual opcional vs protótipo.

**Rastreio:** RF01–RF06, RF08–RF11; P1, P2.

---

## T7 — Frontend: tela de análise (`#/templates/new/analysis`)

**Depende de:** T3, T4, T6.

| Arquivo | Mudança |
|---|---|
| `views/TemplateAnalysisView.vue` | **novo** — ao entrar com draft `holding`: transição `reading`, uma `POST /templates/analyze` com `AbortController` (RF24); sucesso com suggestions → draft `review`, barra 100% + delay 350 ms → `router.push` review; vazio → `summary` (RF18); `provider_unavailable` ou fetch rejeitado → fase `failed` + `AnalysisFailed`; retry com provider do select e mesmo `File`; `Back` → upload com campos restaurados do draft |
| `views/TemplateAnalysisView.spec.ts` | **novo** — happy, falha, retry, abort, navegação vazio |

**Validação:** testes com `fetch` mockado.

**Rastreio:** RF02, RF15, RF16, RF18, RF23, RF24.

---

## T8 — Frontend: rotas, guardas e stubs

**Depende de:** T7.

| Arquivo | Mudança |
|---|---|
| `router.ts` | Rotas: `templates-analysis`, `templates-review`, `templates-summary`, `contracts-new`; `beforeEach` guardas (spec tabela Rotas): sem draft → redirect upload; `review`/`summary` sem suggestions → upload; `analysis` com fase `review`/`summary` → redirect etapa correta |
| `views/ReviewStubView.vue` | **novo** — mínimo: se `standIn`, `Callout` info com texto RF20; placeholder para decisões; **não** implementar UI US 0014 |
| `views/SummaryStubView.vue` | **novo** — placeholder “Summary (US 0015)” |
| `views/ContractsStubView.vue` | **novo** — `No template yet.` + link para `#/templates/new` |
| `router.spec.ts` | **novo** — guardas RF11, RF17 (montar com draft fake + spy fetch) |

`AppHeader` / select: teste que troca de opção em rotas `templates/*` e `contracts/*` **não** dispara `fetch` (RF17).

**Validação:** `router.spec.ts` + `AppHeader.spec.ts` estendido.

**Rastreio:** RF11, RF13, RF17–RF19, RF20 (nota no stub review); P3.

---

## T9 — Frontend: suíte de componentes restante

**Depende de:** T6–T8.

Consolidar testes faltantes citados na spec (upload + analysis + header em todas as rotas). Garantir `App.spec.ts` monta shell com router estendido.

**Validação:**

```bash
docker compose run --rm app npm test --workspace src/frontend
```

**Rastreio:** RF01–RF19, RF23–RF24 (nível componente).

---

## T10 — Regressão monorepo

**Depende de:** T2, T9.

1. `src/backend/modules/documents/boundary.test.ts` e `src/backend/modules/ai/boundary.test.ts` verdes.
2. Reexecutar suítes US 0005/0006 que tocaram analyze/upload (arquivos `templates.analyze.test.ts`, `App.spec.ts`, etc.).
3. Nenhum teste novo chama rede externa.

**Validação:** `npm test` na raiz (workspace agregado).

**Rastreio:** ADR 0001/0008; regressão US 0005/0006.

---

## T11 — Verificação de entrega (container)

**Depende de:** T10.

Comandos de `project.mdc` **na raiz do monorepo**:

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test
docker compose run --rm app npm run lint
docker compose run --rm app npm run build
```

Corrigir falhas antes de T12.

**Rastreio:** gate QA automatizado.

---

## T12 — Encerramento da leva (dev)

**Depende de:** T11.

- Gravar `changes.md`: arquivos tocados, comandos e resultado, roteiro manual QA (`http://localhost:8080`):
  - Demo + `docs/subcontract-palmetto-drywall.docx` → `analysis` → `review` (screenshot vs [`us0013-analysis-reading.png`](./prototypes/us0013-analysis-reading.png) na espera).
  - Groq/Gemini sem chave ou mock → falha vs [`us0013-analysis-failed.png`](./prototypes/us0013-analysis-failed.png) → troca Demo → sucesso.
  - `.pdf` na dropzone; Word renomeado → nota de amostra no stub review.
  - Upload vs [`us0012-template-upload.png`](./prototypes/us0012-template-upload.png).
- **Não** commitar nem abrir PR (delivery após QA aceito).

**Rastreio:** seção Testes exigidos (E2E manual QA).

---

## Mapa de critérios

### US 0012

| Critério | Tarefa(s) |
|---|---|
| RF01 ordem e conteúdo upload | T5, T6; QA vs [`us0012-template-upload.png`](./prototypes/us0012-template-upload.png) |
| RF02 navegar para analysis + uma analyze | T6, T7 |
| RF03 provider no clique | T6 |
| RF04–RF05 validações título/arquivo | T6 |
| RF06 título duplicado (aviso, não bloqueia — P1) | T3, T6 |
| RF07 file_unreadable preserva campos | T7, T6 |
| RF08–RF09 carga 700 ms / não-Word | T5, T6 |
| RF10 reduced motion | T4, T5 |
| RF11 rascunho descartável / guardas | T3, T8 |

### US 0013

| Critério | Tarefa(s) |
|---|---|
| RF12 select nos dois modos | T5, T8, T9 |
| RF13 modo subcontract stub | T5, T8 |
| RF14 Demo + fixture conhecido | T1, T2, T7 |
| RF15–RF16 falha e retry | T4, T7; QA vs [`us0013-analysis-failed.png`](./prototypes/us0013-analysis-failed.png) |
| RF17 select não reanalisa | T8, T9 |
| RF18 suggestions vazias → summary | T7, T8 |
| RF19 contracts sem analyze | T8 |
| RF20–RF22 standIn / amostra | T1, T2, T7, T8 (nota no review stub) |
| RF23–RF24 espera e abort | T4, T7 |

### Contrato / ADRs

| Item | Tarefa(s) |
|---|---|
| `standIn` em `POST /templates/analyze` | T1, T2, T3 |
| ADR 0005 `fileName` só no Demo | T1 |
| ADR 0007/0008 fronteira e facade | T10 |
| Stubs review/summary/contracts (P3) | T8 |

## Encerramento da demanda

Após QA aceito: `delivery-engineer` commita a partir de `changes.md`, push de `feature/0012-lote-e`, PR único para `main`. Mensagem de commit: `#0012 - <por quê>` (ou ID acordado para o lote conjunto 0012/0013). Merge manual pelo humano.