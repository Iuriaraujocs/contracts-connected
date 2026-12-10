---
status: draft
us: "0015"
us_ids: ["0015", "0016"]
project: contracts-connected
---

# Spec: Lote G — Resumir e confirmar Template (F04) e manter/remover na escolha (F05)

> **US #0015, #0016** · Projeto: `contracts-connected` · Fontes:
> [US0015](../../../../backlog/US0015-resumir-confirmar-template/US0015-resumir-confirmar-template.md),
> [US0016](../../../../backlog/US0016-manter-remover-template/US0016-manter-remover-template.md)

Complexidade **média** no conjunto: F04 fecha o cadastro com resumo, Campo adicional com chamada ao modelo, montagem de `mergeFields` e `POST /templates`; F05 é sobretudo UI sobre `GET`/`DELETE` já entregues na US 0007, mais invalidação de lista e prova de persistência após recarga. Há **duas** soluções no fim (interação do Campo adicional no documento).

Visual: [`design-spec.md`](./design-spec.md) e [`prototypes/`](./prototypes/). Interface em **inglês**. Toda chamada HTTP do navegador é **relativa a `http://localhost:8080`** ([ADR 0007](../../../../product/adr/0007-um-express.md)). Nenhuma chamada a `:3001`, `:3002` ou `/internal/ai/*`.

Assume as specs dos **Lotes E e F** aprovadas (ainda não necessariamente na `main`): `useTemplateDraft`, análise, revisão sim/não, `decisions`, guardas de rota. Esta spec descreve o comportamento sobre esses contratos.

---

## Contexto

Depois da revisão guiada (ou de análise vazia), a Renee confere contagens, pode marcar trechos que a IA não virou **Merge field**, salva o **Template** confirmado e vê a tela “pronto”. Em seguida, no modo gerar contrato, cada Template confirmado neste computador deve continuar disponível após reinício e poder ser removido da escolha sem afetar DOCX já baixados.

## Problema

| Lacuna | Onde aparece |
|---|---|
| Não há rota nem tela `#/templates/new/summary`, `ready`, nem fluxo de salvar | US 0015 CA01–CA06 |
| `POST /templates` existe no backend, mas o cliente não chama confirmar | US 0015 CA03 |
| Validação `no_accepted_field` exige `accepted_suggestion`, mas a US aceita só **Campo adicional** | US 0015 CA03; glossário |
| Não existe rota pública de sugestão de nome/descrição para trecho marcado à mão | US 0015 CA02; `architecture.md` |
| `#/contracts/new` não lista cards nem remove | US 0016 CA01–CA04 |
| Lista e remoção não são refrescadas após confirmar | US 0016 CA01 |

## Referências do produto

- PRD: [F04](../../../../product/prd/prd.md#f04--resumir-a-revisão-marcar-campo-adicional-e-confirmar-o-template), [F05](../../../../product/prd/prd.md#f05--manter-e-remover-o-template-confirmado)
- Protótipo: `prototype#/templates/new/summary`, `#/templates/new/ready`, `#/contracts/new` — [`design-spec.md`](./design-spec.md)
- System Design: resumo (`Review summary`), finish (`Your template is ready`), biblioteca de cards na escolha
- Arquitetura: [`architecture.md#dados`](../../../../product/architecture/architecture.md#dados), rotas confirmar/listar/remover/sugerir trecho, limite 100 em `GET /templates`
- ADRs: [0003](../../../../product/adr/0003-chamada-unica-com-vercel-ai-sdk.md), [0005](../../../../product/adr/0005-fronteira-do-prompt.md), [0007](../../../../product/adr/0007-um-express.md), [0008](../../../../product/adr/0008-rotas-internas-ai-e-facade.md)
- Contratos anteriores: [US 0012-lote-e/spec.md](../US0012-lote-e/spec.md), [US 0014-lote-f/spec.md](../US0014-lote-f/spec.md)
- Orientação do humano: specs D–H em ordem; **spec only**; UI = protótipo + System Design; `:8080`; sem `plan.md`; Lotes E/F aprovados, não implementados

## Estado atual do código (`main`)

| Área | O que existe | O que este lote entrega |
|---|---|---|
| `router.ts` | Só `/templates/new` | Rotas `summary`, `ready`, `/contracts/new` + guardas |
| `api/templates.ts` | `analyzeTemplate` | `confirmTemplate`, `listTemplates`, `deleteTemplate`, `suggestFieldName` |
| `modules/documents/routes/templates.ts` | `POST /`, `GET /`, `DELETE /:id`, `POST /analyze` | `POST /suggest-field` (novo); ajuste validação confirmar |
| `modules/ai/routes/internal.ts` | `POST /internal/ai/analyze` | `POST /internal/ai/suggest-field` (novo) |
| `confirm-multipart.ts` | `mergeFields.min(1)` + exige `accepted_suggestion` | Alinhar à US: ≥1 merge field variável (ver contrato) |
| Rascunho | Ausente na `main` | Estender `TemplateDraft` com `extras`, título editável no resumo, `phase: 'summary' \| 'ready'` |
| Persistência | SQLite `template` + `merge_field` | Consumo na UI; sem migração |

## Goals

- [ ] Em `#/templates/new/summary`, com rascunho válido, a Renee vê contagens de variáveis, fixos e Campos adicionais, documento ao lado, Título/Categoria editáveis, `Review again` e `Save my template` (US 0015 CA01).
- [ ] Clicar trecho ainda não aceito abre Campo adicional (nome + descrição, sem tipo); sugestão usa o provider do canto; falha permite digitar manualmente sem apagar análise/decisões (CA02).
- [ ] Salvar exige ≥1 blank que muda (variável por sim ou Campo adicional) e Título único; sucesso persiste e leva a `#/templates/new/ready` (CA03–CA04).
- [ ] Tela ready oferece gerar contrato e cadastrar outro Template (CA05).
- [ ] Sair/recarregar antes de salvar descarta; Template só existe após `POST /templates` 201 (CA06).
- [ ] Após confirmar, reiniciar ou recarregar: Template aparece em `#/contracts/new`; abandonados não aparecem (US 0016 CA01).
- [ ] Estado vazio guia para cadastro; cards mostram Título, Categoria se houver, contagem de blanks; remover some da lista e libera Título (CA02–CA04).

## Non-Goals

- Formulário de geração, merge DOCX, download (US 0017, 0018, 0008).
- Editar definição de Merge field de Template já confirmado.
- `Leave before saving?` modal obrigatório (protótipo tem; CA06 exige descarte, não diálogo — ver P3).
- Lista de contratos gerados.
- Novo provider ou mudança de catálogo.
- E2E Playwright (US 0010).

---

## US 0015 — F04

### Requisitos funcionais

| # | Requisito | Critérios de aceitação (BDD) |
|---|---|---|
| RF01 | Resumo após revisão ou análise vazia (CA01) | **Given** `draft.phase = 'summary'` com `decisions` completas (revisão) ou `suggestions.length === 0` (análise vazia) **When** abro `#/templates/new/summary` **Then** o painel mostra kicker `Review summary`, título `All reviewed.`, três contadores em inglês: `Blanks that change`, `Kept as written`, `Additional blanks` **And** os valores batem com `variableCount = count(decisions.status=variable) + extras.length`, `fixedCount = count(decisions.status=fixed)`, `additionalCount = extras.length` **And** o workspace mostra o Contrato de origem (`fileName` na toolbar) **And** `Step 3 of 4` |
| RF02 | Voltar à revisão preservando decisões (CA01) | **Given** no resumo **When** clico `Review again` **Then** navego a `#/templates/new/review` com `draft.phase = 'review'` **And** `decisions`, `extras`, `reviewIndex` (último ou 0), título e categoria inalterados |
| RF03 | Campo adicional por trecho (CA02) | **Given** no resumo com documento visível **When** seleciono ou clico um trecho que não é marca de Sugestão já decidida nem Campo adicional existente **Then** abre diálogo/modal `Additional blank` com passage/snippet, campos `Name` e `Description`, sem seletor de tipo **And** dispara no máximo uma `POST /templates/suggest-field` com `provider` = valor atual do select no canto e `snippet` = texto normalizado do trecho |
| RF04 | Sugestão bem-sucedida preenche campos | **Given** `POST /templates/suggest-field` retorna 200 **When** o diálogo abre ou enquanto `suggesting` **Then** nome e descrição são preenchidos com a resposta **And** a Renee pode editar antes de confirmar o Campo adicional |
| RF05 | Falha de sugestão — manual (CA02) | **Given** a sugestão responde `422 provider_unavailable` ou falha de rede **When** o diálogo permanece aberto **Then** vejo orientação em inglês para digitar nome e descrição **And** `decisions`, `extras`, `suggestions` e arquivo do rascunho permanecem **And** posso salvar o Campo adicional manualmente |
| RF06 | Validar Campo adicional | **Given** diálogo aberto **When** confirmo com nome ou descrição vazios (após `trim`) **Then** `Give this blank a name and a short description.` com `role="alert"` **And** nenhum item novo em `extras` **When** confirmo com ambos preenchidos **Then** `extras` ganha entrada com `id` estável `e-${n}`, `snippet` e `name`/`description` **And** contadores do painel atualizam **And** trecho aparece marcado como variável no documento |
| RF07 | Salvar bloqueado sem blank variável (CA03) | **Given** `variableCount === 0` **When** a tela renderiza **Then** `Save my template` está `disabled` **And** callout warning `Save stays off until at least one detail is set to change. Say yes to one, or click a passage and add a blank.` (`role="alert"`) **When** clico salvar **Then** nenhuma `POST /templates` |
| RF08 | Salvar com payload válido (CA03) | **Given** `variableCount ≥ 1` e Título não vazio **When** clico `Save my template` **Then** exatamente uma `POST /templates` multipart com `file` do rascunho, `title`, `category`, `mergeFields` JSON **And** HTTP `201` **Then** `draft` é limpo, `lastSavedTemplate` guarda `{ id, title, category }`, `router` vai a `#/templates/new/ready` com `phase = 'ready'` |
| RF09 | Montagem de `mergeFields` | **Given** decisões e extras no rascunho **When** monto o JSON de confirmar **Then** incluo uma entrada por `decisions[id].status === 'variable'` com `definitionSource: 'accepted_suggestion'`, `snippet` da Sugestão, `name`/`description` da decisão, `sourceValue` = texto do trecho se conhecido no cliente **And** incluo cada `extras[]` com `definitionSource: 'additional_field'` **And** **não** incluo decisões `fixed` **And** cada entrada traz `bodyOccurrences`, `headerOccurrences`, `footerOccurrences` ≥ 0 (mínimo 1 no total por campo; ver Solução 1) |
| RF10 | Título vazio no resumo | **Given** Título vazio **When** salvo **Then** callout danger `Give this template a title to continue.` **And** foco no campo título **And** nenhuma API |
| RF11 | Título duplicado na confirmação (CA04) | **Given** decisões e extras preservados **And** existe Template confirmado com mesmo Título (comparação cliente: trim + casefold; servidor: regra atual) **When** `POST /templates` retorna `422 title_taken` **Then** callout danger `You already saved a template with this title. Change the title. Everything you decided stays.` **And** permaneço no resumo com `decisions` e `extras` intactos |
| RF12 | Tela ready (CA05) | **Given** confirmação com sucesso **When** estou em `#/templates/new/ready` **Then** vejo ícone sucesso, `Your template is ready.`, linha com título/categoria e pill `Saved`, botão primário `Create a subcontract with this template` e secundário `Set up another template` **And** `Step 4 of 4` **When** clico create **Then** `#/contracts/new` **When** clico setup another **Then** novo rascunho vazio em `#/templates/new` **And** o Template recém-salvo permanece no SQLite |
| RF13 | Descarte antes de salvar (CA06) | **Given** rascunho em `summary` sem ter chamado `POST /templates` com sucesso **When** recarrego, fecho aba ou navego para `#/contracts/new` sem salvar **Then** o rascunho some **And** `GET /templates` não inclui esse cadastro |
| RF14 | Guardas de rota | **Given** sem rascunho **When** abro `summary` ou `ready` **Then** redirect `#/templates/new` **Given** `ready` sem `lastSavedTemplate` na sessão **Then** redirect `#/templates/new` |
| RF15 | `standIn` no resumo | **Given** `draft.standIn === true` **When** no resumo **Then** o painel pode omitir callout de amostra (nota já vista na revisão); se `standIn` e revisão foi pulada (análise vazia), callout info de amostra opcional igual Lote E |

### Cenários de teste (0015)

#### Happy path
- [ ] **Given** revisão com ≥1 sim **When** chego ao resumo e salvo **Then** `ready` → `contracts/new` lista o novo Template (RF08, RF12 + RF20 US 0016).
- [ ] **Given** análise vazia **When** marco um Campo adicional manual e salvo **Then** 201 com só `additional_field` (RF08, RF09 + correção backend).

#### Edge cases
- [ ] **Given** duas extras no mesmo trecho (snippet igual) **Then** política: segunda edição atualiza a mesma entrada se mesmo `snippet` normalizado, senão duas entradas (P2).
- [ ] **Given** Demo como provider **When** sugestão de trecho **Then** 200 sem chave externa (RF03–RF04).

#### Failure cases
- [ ] **Given** `provider_unavailable` na sugestão **When** preencho manual e salvo **Then** Template confirmado (RF05).
- [ ] **Given** só fixos na revisão, zero extras **Then** salvar desabilitado (RF07).

---

## US 0016 — F05

### Requisitos funcionais

| # | Requisito | Critérios de aceitação (BDD) |
|---|---|---|
| RF16 | Persistência após reinício (CA01) | **Given** confirmei Template com Título `Lakewood concrete` **When** reinicio o container ou recarrego o navegador **And** abro `#/contracts/new` **Then** um card mostra `Lakewood concrete` **And** cadastros abandonados antes do 201 não aparecem |
| RF17 | Lista só confirmados (CA02) | **Given** `GET /templates` retorna `[]` **When** abro `#/contracts/new` **Then** estado vazio `No template yet.` com cópia do protótipo e botão `Set up a template` → `#/templates/new` **And** sem cards fantasmas |
| RF18 | Remover da escolha (CA03) | **Given** card de Template `id` **When** clico `Remove` **Then** `DELETE /templates/{id}` **And** HTTP `204` **And** o card some sem recarregar a página inteira **And** o Título deixa de aparecer na lista local **And** posso confirmar novo Template com o mesmo Título |
| RF19 | Card — conteúdo (CA04) | **Given** dois Templates confirmados **When** abro `#/contracts/new` **Then** cada um tem card próprio com ícone arquivo, Título em destaque, linha `Category · N blanks to fill` (omitir categoria se null; `1 blank to fill` no singular) **And** ações `Remove` (text) e `Choose` (primário, stub até US 0017) **And** layout em coluna (`library`), não três documentos lado a lado |
| RF20 | Atualizar lista após salvar | **Given** acabei de confirmar na US 0015 **When** entro em `#/contracts/new` pela ready ou pelo modo **Then** `GET /templates` é chamado e o novo item aparece |
| RF21 | Limite 100 | **Given** >100 Templates no SQLite (teste) **When** listo na UI **Then** mostro no máximo 100 retornados pela API, ordem `confirmedAt` desc (US 0007); sem paginação no MVP |
| RF22 | Falha de remoção | **Given** `DELETE` retorna `404` **When** removo **Then** mensagem humana em inglês e lista reconciliada com novo `GET` |

### Cenários de teste (0016)

- [ ] **Given** Template A e B **When** removo A **Then** só B permanece; confirmar A de novo com mesmo título funciona (RF18).
- [ ] **Given** `Choose` **Then** permanece desabilitado ou navega para stub `#/contracts/new/fill` somente se US 0017 estiver entregue; neste lote, `Choose` pode ser `disabled` com `Coming soon` **ou** navegar ao stub vazio — ver P4.

---

## Requisitos não-funcionais

- **Performance**: uma SuperDoc no resumo; `GET /templates` no mount de `contracts/new` e após confirmar/remover; `suggest-field` no máximo uma chamada por abertura de diálogo de Campo adicional; debounce de seleção 300 ms antes de sugerir.
- **Segurança**: trecho enviado à sugestão ≤ 8 mil caracteres; allow-list ADR 0005; sem log de snippet completo.
- **Acessibilidade**: contadores lidos por leitores de tela; botão salvar `disabled` com `aria-disabled`; modal com foco preso e `aria-labelledby`; erros `role="alert"`.
- **Transação**: confirmar já é transacional (US 0007).

## Contratos

Erro padrão: `{ "error": { "code": string, "message": string } }` em inglês.

### `POST /templates` (existe; validação **ajustada**)

Request inalterado: `multipart` `file`, `title`, `category?`, `mergeFields` (JSON array).

**Regra de negócio (alinhada à US 0015)**

- O array deve ter **≥ 1** item.
- Todo item representa blank **variável** persistido (`accepted_suggestion` para sim na revisão, `additional_field` para Campo adicional).
- Remover a exigência atual de “ao menos um `accepted_suggestion`” quando houver apenas `additional_field` (correção de `parseConfirmMultipartFields` + mensagem `no_accepted_field` → texto humano alinhado ao painel: *at least one blank that changes*).

Respostas: `201` corpo `{ id, title, category, confirmedAt, mergeFieldCount }`; `422 title_taken`; `422 no_accepted_field`; `422 validation_error`; `422 file_unreadable`.

### `GET /templates` / `DELETE /templates/:id` (existe, sem mudança de schema)

Ver [US 0006-lote-c/spec.md](../US0006-lote-c/spec.md#us-0007--confirmar-listar-e-remover-template).

### `POST /templates/suggest-field` (**novo**)

Sugere nome e descrição para um trecho marcado à mão. Uma chamada por ação (ADR 0003).

**Request** `application/json`

```json
{
  "snippet": "string, non-empty, max 8000 chars after trim",
  "provider": "gemini | groq | demo"
}
```

**Response `200`**

```json
{
  "name": "string",
  "description": "string"
}
```

Sem `uncertainName`; sem tipo.

| Código | `error.code` | Condição |
|---|---|---|
| 422 | `validation_error` | `snippet` vazio; `provider` inválido |
| 422 | `provider_unavailable` | Gemini/Groq/Demo falha, timeout, Zod, snippet > 8k |
| 500 | `internal_error` | Erro não mapeado |

**Nota**: o Document Service valida na borda e delega ao `suggestFieldFacade` in-process → `POST /internal/ai/suggest-field` (loopback, ADR 0008). O navegador **não** chama `/internal/*`.

### `POST /internal/ai/suggest-field` (**novo**, só loopback)

**Request**

```json
{
  "snippet": "string"
}
```

**Response `200`**: mesmo par `name`/`description` validado em Zod (`suggestFieldOutputSchema`). Contexto: instrução fixa + catálogo publicado + trecho marcado como dado (ADR 0005).

### Rascunho no cliente (**estendido**)

Campos novos além de [Lote E/F](../US0014-lote-f/spec.md):

```ts
type AdditionalField = {
  id: `e-${number}`
  snippet: string
  name: string
  description: string
  sourceValue?: string
}

type TemplateDraft = {
  // …campos Lote E/F…
  phase: 'holding' | 'reading' | 'failed' | 'review' | 'summary' | 'ready'
  extras: AdditionalField[]
  summaryError: 'title' | 'title-taken' | 'none'
}

type LastSavedTemplate = {
  id: string
  title: string
  category: string | null
}
```

`lastSavedTemplate` vive no módulo de sessão (não SQLite), só para guarda de `#/templates/new/ready`.

### Rotas e guardas

| Hash | Guarda |
|---|---|
| `#/templates/new/summary` | Sem draft ou `phase` não em `summary`/`review` incompleto → redirecionar conforme Lote E/F |
| `#/templates/new/ready` | Sem `lastSavedTemplate` → `#/templates/new` |
| `#/contracts/new` | Nenhuma; `ModeTabs` ativa “Create a subcontract” |

## Testes exigidos

| Nível | O que cobre | RF |
|---|---|---|
| Unitário backend | `parseConfirmMultipartFields` aceita só `additional_field`; Zod suggest-field | RF08, RF09 |
| Integração HTTP | `POST /templates/suggest-field` Demo 200; snippet vazio 422; mock IA falha → `provider_unavailable`; confirmar só additional | RF03–RF05, RF08 |
| Integração HTTP | Regressão US 0007 list/delete; remover libera título | RF18 |
| Componente Vue | `TemplateSummaryView`: contadores, salvar disabled, title_taken preserva draft; modal extra | RF01–RF11 |
| Componente Vue | `ContractsChooseView`: empty, cards, remove atualiza lista | RF16–RF22 |
| Roteador | Guardas summary/ready | RF14 |
| Manual QA | Screenshots vs `prototypes/` em `:8080` | design-spec |

## Dependências

- **US 0012–0014 (specs Lote E/F)**: rascunho, revisão, análise vazia → summary.
- **US 0007**: persistência confirmar/listar/remover.
- **US 0017**: ação `Choose` no card (opcional stub neste lote).

## Perguntas em aberto

- [ ] **P1 (não bloqueante)** — `UNIQUE(title)` sensível a maiúsculas no SQLite vs aviso casefold no cliente: migração `COLLATE NOCASE` neste lote ou só documentar? Proposta: alinhar servidor neste lote se esforço baixo (Lote E P2). Responsável: humano.
- [ ] **P2 (não bloqueante)** — Dois Campos adicionais no mesmo `snippet` normalizado: fundir ou permitir duplicata? Proposta: uma entrada por `snippet` normalizado (editar reabre). Responsável: humano.
- [ ] **P3 (não bloqueante)** — Diálogo “Leave before saving?” ao trocar de modo com rascunho em summary: protótipo tem; CA06 só exige descarte. Proposta: fora deste lote; descarte silencioso igual Lote E RF11. Responsável: humano.
- [ ] **P4 (não bloqueante)** — Botão `Choose` em F05: `disabled` até US 0017 ou stub navegável? Proposta: **habilitado** navegando para `#/contracts/new/fill` stub que só mostra “Coming soon” sem chamar API. Responsável: humano.

Nenhuma pergunta bloqueante.

## Decision Log

| # | Data | Decisão | Justificativa | Alternativas rejeitadas |
|---|------|---------|---------------|-------------------------|
| D1 | 2026-12-10 | Rotas públicas `POST /templates/suggest-field` + internal espelho | ADR 0008; uma chamada por marcação; architecture já prevê | Sugestão só no cliente para Demo (viola CA02 com Gemini/Groq) |
| D2 | 2026-12-10 | Confirmar exige ≥1 merge field variável; `additional_field`-only válido | CA03 e glossário | Manter só `accepted_suggestion` (código atual; bloqueia análise vazia + manual) |
| D3 | 2026-12-10 | `extras[]` separado de `decisions` até o `POST` | Protótipo `draft.extras`; revisão US 0014 intocada | Fundir extras em `decisions` com ids sintéticos |
| D4 | 2026-12-10 | Limpar rascunho só após `201`; `lastSavedTemplate` para rota `ready` | CA06; evita ready órfã | Manter draft após salvar (confundiria segundo cadastro) |
| D5 | 2026-12-10 | Lista em `#/contracts/new` sempre via `GET /templates` no mount e após mutação | Persistência F05; limite 100 já no backend | Cache sem revalidar (risco após reinício) |

## Soluções

### Solução 1: Seleção SuperDoc + contagem de ocorrências no cliente (recomendada)

#### Descrição

No resumo, reutiliza o viewer SuperDoc com decoração: marcas de revisão (variável/fixo) + `extras` como variáveis. Trecho não marcado: o usuário **seleciona texto** no documento (ou clica em botão “Add blank from selection” quando `selection` não vazia). O cliente normaliza o texto, chama `suggest-field`, abre modal, grava em `extras`. No salvar, `buildMergeFields()` percorre decisões variáveis e extras e usa o mesmo helper de busca de ocorrências (`decorate-snippets` / contador) para preencher `bodyOccurrences` etc., com fallback `1/0/0` se busca falhar.

#### Implementação (esboço)

**Backend** (`src/backend/`):
- `modules/ai/schemas/suggest-field.ts`, `services/suggest-field.ts`, rota internal
- `modules/ai/providers/*`: método `suggestFieldName(snippet)`; Demo heurístico/catalógico
- `modules/documents/routes/templates.ts`: handler `POST /suggest-field`
- `schemas/confirm-multipart.ts`: validação D2 + testes

**Frontend** (`src/frontend/src/`):
- `views/TemplateSummaryView.vue`, `TemplateReadyView.vue`, `ContractsChooseView.vue`
- `components/summary/*` (painel, contadores, modal `AdditionalBlankDialog.vue`)
- `lib/review/occurrence-count.ts` compartilhado com revisão
- `api/templates.ts`: confirm, list, delete, suggest
- `drafts/useTemplateDraft.ts`: `extras`, `summaryError`, `lastSavedTemplate`
- `router.ts`: rotas e guardas

**Dados**: sem migração.

#### Tradeoffs

| | |
|---|---|
| ✅ Prós | Alinhado ao PRD e ao protótipo; ocorrências consistentes com geração futura; contrato explícito para sugestão |
| ❌ Contras | Seleção em SuperDoc pode ser frágil em DOCX complexo; duas features grandes no mesmo lote |

#### Avaliação de risco

| Fator | Avaliação |
|---|---|
| Sistemas envolvidos | Vue, Document, AI facade |
| Impacto em produção | `BAIXO` |
| Risco de regressão | `MÉDIO` — toca validação confirmar e novo endpoint IA |
| Migração de dados | `NENHUMA` |

#### Esforço estimado

`MÉDIO`–`ALTO`

#### Recomendação

`✅ RECOMENDADA`

**Justificativa**: única abordagem que cumpre CA02 com provider ao vivo e prepara merge fields para US 0008.

---

### Solução 2: Modal com snippet colado manualmente (sem seleção no viewer)

#### Descrição

O documento no resumo é somente leitura sem interação de seleção. O painel traz `Paste a passage from the document` + textarea; o usuário copia/cola o trecho, dispara sugestão e confirma Campo adicional. Contagens de ocorrência fixas `1/0/0`.

#### Implementação (esboço)

**Frontend**: summary sem `selection` listeners; mesmo backend da Solução 1.

#### Tradeoffs

| | |
|---|---|
| ✅ Prós | Menor risco com SuperDoc |
| ❌ Contras | Diverge de CA02 (“clico um trecho”) e do protótipo; UX pior; ocorrências imprecisas |

#### Avaliação de risco

| Fator | Avaliação |
|---|---|
| Risco de regressão | `BAIXO` |
| Migração | `NENHUMA` |

#### Esforço estimado

`MÉDIO`

#### Recomendação

`❌ NÃO RECOMENDADA`

**Justificativa**: não atende o critério de clique/seleção no documento visível sem variação aprovada pelo humano.

## ADRs propostos

Nenhum. D1–D5 operacionalizam ADR 0003, 0005, 0007 e 0008 já aceitos.

## Implementation Plan

→ [`plan.md`](./plan.md) _(gerado após aprovação da spec e escolha da solução; não escrito nesta fase)_