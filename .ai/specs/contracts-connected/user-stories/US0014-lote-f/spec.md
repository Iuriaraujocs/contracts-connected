---
status: draft
us: "0014"
project: contracts-connected
---

# Spec: Validar uma Sugestão por vez com sim ou não (F03)

> **US #0014** · Projeto: `contracts-connected` · Fonte: [`.ai/backlog/US0014-validar-sugestao-sim-nao/US0014-validar-sugestao-sim-nao.md`](../../../../backlog/US0014-validar-sugestao-sim-nao/US0014-validar-sugestao-sim-nao.md)

Complexidade **média**: fluxo com muitos estados no cliente, documento real (SuperDoc) com marcas sincronizadas às Sugestões, sem API nova, mas com decisão de como destacar trechos no viewer. Duas soluções no fim.

Visual: [`design-spec.md`](./design-spec.md) e [`prototypes/us0014-review.png`](./prototypes/us0014-review.png). Interface em **inglês**. Toda chamada HTTP do navegador é **relativa a `http://localhost:8080`** (ADR 0007). Nenhuma chamada a `:3001`, `:3002` ou `/internal/ai/*`.

Assume o rascunho e a análise descritos na spec do **Lote E** (US 0012 + 0013): `useTemplateDraft`, `POST /templates/analyze`, fase `review` ao chegar com `suggestions.length ≥ 1`, `standIn`, guardas de rota. Implementação do Lote E pode ainda não estar na `main`; esta spec descreve o comportamento sobre esse contrato aprovado.

---

## Contexto

Depois que o provider devolve Sugestões, a Renee precisa decidir, **uma por vez**, se cada trecho vira **Merge field** (sim) ou **Cláusula travada** (não), vendo o **Contrato de origem** e um painel que acompanha a frase da vez. Essa revisão é o F03 do PRD e desbloqueia o resumo e a confirmação do Template (US 0015).

## Problema

| Lacuna | Onde aparece |
|---|---|
| Não existe rota nem tela `#/templates/new/review` no cliente | US 0014 CA01–CA05 |
| `TemplateUploadView` ainda dispara análise na própria upload, sem rascunho entre rotas | Lote E fecha isso; US 0014 consome o resultado |
| `DocumentPreview` mostra o Word, mas sem marcas de Sugestão nem fluxo sim/não | CA01, CA02 |
| Decisões não são guardadas nem avançam automaticamente ao próximo campo | CA02, CA03 |
| Sugestão incerta sem edição de nome/descrição antes do clique | CA04 |
| Falha de provider ainda permite imaginar “revisão com sugestões” | CA06 |

## Referências do produto

- PRD: [F03 — Validar uma Sugestão por vez](../../../../product/prd/prd.md#f03--validar-uma-sugestão-por-vez-com-sim-ou-não)
- Protótipo: `prototype#/templates/new/review` — [`design-spec.md`](./design-spec.md), [`prototypes/us0014-review.png`](./prototypes/us0014-review.png)
- System Design: Componentes (`Marca`, `Painel de decisão`, `Escolha sim/não`, `Sugestão incerta`), Padrões (`Um blank por vez`, layout revisão)
- Arquitetura: rascunho na tela; cliente com SuperDoc; sem chamada ao AI na revisão sim/não
- ADRs: [0007](../../../../product/adr/0007-um-express.md), [0008](../../../../product/adr/0008-rotas-internas-ai-e-facade.md)
- Contrato de rascunho e análise: [US 0012-lote-e/spec.md](../US0012-lote-e/spec.md) (`TemplateDraft`, `POST /templates/analyze`)
- Orientação do humano: specs D–H em ordem; UI alinhada ao protótipo + System Design; API em `:8080`; depende do Lote E (draft + Sugestões); **sem `plan.md` nesta fase**

## Estado atual do código (`main`)

| Área | O que existe | O que esta US entrega |
|---|---|---|
| `router.ts` | Só `/templates/new` | Rota `/templates/new/review` com guardas; stubs de `analysis`, `summary` (podem vir do Lote E) |
| `TemplateUploadView.vue` | Upload + `analyzeTemplate` inline | Fora do escopo desta US se o Lote E mover análise para `analysis` |
| `DocumentPreview.vue` | SuperDoc `viewing` sem marcas | Base para `ReviewDocument.vue` com decoração |
| `api/templates.ts` | `analyzeTemplate`, tipo `suggestions[]` | Sem mudança obrigatória; opcional alinhar `standIn` com Lote E |
| Backend | `POST /templates/analyze`, persistência só no confirmar (US 0007/0015) | **Nenhuma** rota nova; decisões ficam no rascunho até US 0015 |
| Rascunho | Ausente na `main` | `useTemplateDraft` (Lote E) + campos de revisão abaixo |

## Goals

- [ ] Em `#/templates/new/review`, com `M ≥ 1` Sugestões no rascunho, a Renee vê o Contrato de origem e o painel `Blank N of M` (inglês), um campo por vez, sem botão separado de confirmar revisão (CA01).
- [ ] `Yes, this changes` grava variável com nome/descrição visíveis e abre o seguinte; `No, keep it as written` grava fixo e abre o seguinte; no último campo, qualquer clique leva a `#/templates/new/summary` (CA02, CA03).
- [ ] Sugestão incerta: nome e descrição editáveis; o clique usa o texto da tela; não há tipo (CA04).
- [ ] Voltar entre blanks, `Back` para cadastro, e clique em marca preservam decisões já gravadas; clicar marca reabre aquele índice (CA05).
- [ ] Se a análise falhou por provider (`phase === 'failed'` ou sem `suggestions`), a revisão não abre (CA06).
- [ ] Trocar o select no canto **não** dispara nova análise (herda US 0013 / Lote E RF17).
- [ ] Com `standIn: true`, o callout de amostra aparece no painel (Lote E + protótipo).

## Non-Goals

- Resumo, contagem final, Campo adicional, edição de título no resumo, `POST /templates`, tela ready (US 0015).
- Cadastro, espera de análise, recuperação de provider (US 0012, 0013) — só guardas e consumo do rascunho.
- `Accept all blanks` (só existe na prévia do protótipo).
- Nova chamada ao modelo durante sim/não (inclui sugerir nome/descrição — isso é US 0015 para trecho marcado à mão).
- Diálogo `Leave without saving?` antes de sair do app ou trocar de modo (ver P3; não bloqueia F03).
- Persistência SQLite das decisões antes de confirmar o Template.

## Requisitos Funcionais

| # | Requisito | Critérios de Aceitação (BDD) |
|---|---|---|
| RF01 | Um campo por vez com contador (CA01) | **Given** rascunho com `suggestions.length = M > 0` e `phase = 'review'` **When** abro `#/templates/new/review` **Then** exatamente uma Sugestão é “da vez” com estilo `is-current` distinto de pendentes, variáveis e fixos **And** o painel mostra `Blank N of M` com `N = reviewIndex + 1` **And** o documento rola para deixar o trecho da vez visível **And** não existem controles `Confirm and continue`, `Finish review` nem equivalente |
| RF02 | Sim → variável; não → fixo; avanço imediato (CA02) | **Given** a Sugestão da vez tem nome fechado (`uncertainName === false`) **When** clico `Yes, this changes` **Then** `decisions[id].status = 'variable'` com `name` e `description` da Sugestão (ou editados se houve overrides) **And** a marca no documento passa a `is-variable` **And** `reviewIndex` incrementa e o painel mostra o próximo blank sem etapa extra **When** no próximo clico `No, keep it as written` **Then** `decisions[id].status = 'fixed'` **And** a marca fica `is-fixed` **And** avanço de novo sem etapa extra |
| RF03 | Último clique abre resumo (CA03) | **Given** falta decidir só a Sugestão no índice `M - 1` **When** clico sim ou não **Then** `router` navega para `#/templates/new/summary` **And** `draft.phase = 'summary'` **And** não há botão intermediário de concluir revisão |
| RF04 | Incerta editável (CA04) | **Given** a da vez tem `uncertainName === true` **When** edito nome e/ou descrição e clico sim ou não **Then** a decisão gravada usa os valores **no instante do clique** **And** não há seletor nem rótulo de tipo de campo em lugar nenhum da tela |
| RF05 | Validação mínima na incerta ao aceitar variável | **Given** incerta e clico `Yes, this changes` **When** nome ou descrição estão vazios (após `trim`) **Then** vejo `Give this blank a name and a short description.` no painel (`role="alert"`) **And** foco vai ao primeiro campo vazio **And** nenhuma decisão é gravada **And** permaneço no mesmo índice. **Given** clico `No, keep it as written` **Then** validação de nome/descrição **não** bloqueia (valores em branco gravam como fixo com strings vazias normalizadas para os defaults da Sugestão no clique — ver contrato de decisão) |
| RF06 | Voltar e reabrir por marca (CA05) | **Given** já decidi ≥ 2 Sugestões **When** uso o botão `Previous blank` **Then** `reviewIndex` decrementa e decisões anteriores permanecem **When** clico numa marca já decidida **Then** `reviewIndex` vai para aquela Sugestão e estados visuais refletem decisões existentes **When** clico `Back` no rodapé para `#/templates/new` **Then** título, categoria, arquivo e `decisions` permanecem no rascunho |
| RF07 | Provider sem resposta impede revisão (CA06) | **Given** `draft.phase = 'failed'` ou `suggestions.length === 0` após falha/aborto **When** tento `#/templates/new/review` direto **Then** sou redirecionada para `#/templates/new/analysis` (se falha com arquivo) ou `#/templates/new` (sem rascunho) **And** nunca vejo painel sim/não com lista do modelo |
| RF08 | Nota `standIn` | **Given** `draft.standIn === true` **When** estou em revisão **Then** o painel exibe callout info `This is a sample subcontract. The preview didn't open the words in your file.` **When** `standIn === false` **Then** o callout não aparece |
| RF09 | Select não reanalisa | **Given** ≥ 1 decisão gravada em revisão **When** mudo `Read files with` **Then** nenhum `fetch` a `/templates/analyze` ocorre **And** `decisions` inalterados |
| RF10 | Textos e a11y | **Given** a tela aberta **Then** todos os rótulos visíveis estão em inglês **And** a pergunta sim/não está em botões focáveis **And** marcas da vez têm `aria-current="true"` **And** erros de validação usam `role="alert"` |
| RF11 | Guarda de rota | **Given** sem rascunho em memória **When** abro `#/templates/new/review` **Then** redirect para `#/templates/new` **Given** análise vazia (`suggestions.length === 0` com sucesso) **When** chegaria à revisão **Then** redirect para `#/templates/new/summary` (comportamento Lote E RF18 — não é tela sim/não) |

### Cenários de Teste

#### Happy Path
- [ ] **Given** Demo + Palmetto, `M = 20` **When** chego à revisão e clico sim no 1º e não no 2º **Then** contador passa `Blank 1 of 20` → `2 of 20` → … com marcas coerentes (RF01, RF02).
- [ ] **Given** só resta o último blank **When** clico não **Then** URL é `summary` sem botão extra (RF03).

#### Edge Cases
- [ ] **Given** incerta com nome vazio e clico sim **Then** alerta e mesmo índice (RF05).
- [ ] **Given** incerta, edito descrição, clico não **Then** decisão fixa usa texto editado (RF04).
- [ ] **Given** `snippet` com espaços extras vs documento **When** decoro **Then** normalização colapsa whitespace na busca (Solução 1) ou painel ainda mostra frase (RF01 variação).
- [ ] **Given** `reviewIndex` no meio e recarrego a página **Then** rascunho some e guarda manda para `#/templates/new` (Lote E RF11).

#### Failure Cases
- [ ] **Given** `phase = 'failed'` **When** navego a `review` **Then** redirect para fluxo de recuperação (RF07).
- [ ] **Given** mock de SuperDoc que não monta **When** abro revisão **Then** painel e sim/não funcionam; callout de highlight opcional (design-spec variação).

## Requisitos Não-Funcionais

- **Performance**: uma instância SuperDoc na revisão; remount só se `file` mudar; decoração de marcas debounced ≤ 100 ms após layout; sem chamadas HTTP na digitação ou ao avançar blanks.
- **Segurança**: decisões só em memória; nenhum dado novo no servidor nesta US.
- **Acessibilidade**: painel antes do documento em viewport `< 900px`; scroll da frase da vez com `prefers-reduced-motion: reduce` → `behavior: auto`; foco visível `--focus`.

## Contratos

### HTTP (sem alteração nesta US)

Nenhum endpoint novo. O cliente **não** chama API ao gravar sim/não.

Referência existente: `POST /templates/analyze` e resposta com `suggestions[]` e `standIn` — ver [Lote E spec](../US0012-lote-e/spec.md).

### Rascunho no cliente (**estendido**)

Parte do contrato `TemplateDraft` do Lote E. Campos novos ou refinados para US 0014:

```ts
type SuggestionId = `s-${number}`

type DraftSuggestion = {
  id: SuggestionId           // atribuído ao receber analyze: s-0, s-1, … ordem estável
  snippet: string
  name: string
  description: string
  uncertainName: boolean
}

type FieldDecision = {
  status: 'variable' | 'fixed'
  name: string
  description: string
  decidedAt: number          // Date.now() no clique; para debug/testes
}

type TemplateDraft = {
  // … title, category, file, fileName, providerUsed, standIn, phase …
  suggestions: DraftSuggestion[]
  reviewIndex: number          // 0 … suggestions.length - 1 enquanto phase review
  decisions: Record<SuggestionId, FieldDecision>
  reviewNote: string | null    // validação incerta ou highlight; limpa ao decidir
}
```

**Regras**

- Ao persistir resultado de `analyze`, o cliente define `suggestions[i].id = \`s-${i}\`` e `reviewIndex = 0`, `decisions = {}`, `phase = 'review'`.
- No clique sim/não, `name`/`description` vêm dos inputs se `uncertainName`, senão da Sugestão (inputs ocultos mas ainda gravados iguais aos defaults).
- `choice === 'variable'` exige nome e descrição não vazios se `uncertainName` (RF05).
- Último índice decidido → `phase = 'summary'` + navegação (RF03).
- `decisions` é a fonte para marcas no documento e para US 0015 no resumo/confirmar.

### Rotas e guardas (`vue-router`)

| Hash | Guarda | Comportamento |
|---|---|---|
| `#/templates/new/review` | Sem draft | → `#/templates/new` |
| | `suggestions.length === 0` e não é caso “summary direto” | → `#/templates/new/summary` se veio de análise vazia com draft; senão → `#/templates/new` |
| | `phase === 'failed' \| 'reading'` | → `#/templates/new/analysis` ou upload conforme Lote E |
| | OK | `TemplateReviewView` |

### Eventos de UI (contrato componente)

| Ação | Efeito |
|---|---|
| `choose` + `variable` \| `fixed` | Grava decisão; avança índice ou vai ao summary |
| `prev-field` | `reviewIndex--` se `> 0` |
| `goto-suggestion` + `id` | `reviewIndex = indexOf(id)` |
| `back-upload` | `router.push('/templates/new')`, draft intacto |

## Testes exigidos

| Nível | O que cobre | Critérios |
|---|---|---|
| Unidade (Vitest) | Funções puras: `normalizeSnippet`, `nextReviewIndex`, merge de decisão, validação incerta | RF02, RF04, RF05 |
| Componente (Vue Test Utils + draft mock) | `TemplateReviewView`: contador, ausência de botões proibidos, cliques sim/não avançam, último → emite navegação summary, incerta valida, `standIn` callout | RF01–RF08 |
| Componente | `ReviewDocument`: aplica classes por `decisions` + índice (mock DOM ou harness) | RF01, RF02, RF06 |
| Roteador | Guardas RF07, RF11 | RF07, RF11 |
| Integração leve | Com draft injetado, trocar provider não chama `fetch` | RF09 |
| Manual QA (`localhost:8080`) | Jornada Demo até revisão; screenshot lado a lado com `prototypes/us0014-review.png` | RF01, design-spec |

## Dependências

- **US 0012 + 0013 (Lote E, spec aprovada)**: `useTemplateDraft`, rotas `analysis`/`review`/`summary`, `standIn`, fase `failed`, análise vazia → summary.
- **US 0006**: SuperDoc no cliente, shell, tokens.
- **US 0015**: consome `decisions` no resumo e no `POST /templates` (fora desta US).

## Perguntas em Aberto

- [ ] **P1 (não bloqueante)** — Se `snippet` não tiver match único no SuperDoc, basta callout + frase no painel (variação aprovada na design-spec)? Responsável: humano/PO.
- [ ] **P2 (não bloqueante)** — Em `No` com incerta e campos vazios, gravar defaults da Sugestão ou strings vazias? Proposta: defaults da Sugestão no instante do clique se o usuário apagou tudo. Responsável: humano.
- [ ] **P3 (não bloqueante)** — Diálogo `Leave without saving?` ao sair do fluxo (`ModeTabs` → create, fechar aba): esta US ou US 0015? Lote E atribuiu à 0014; protótipo não mostra. Proposta: fora do MVP desta entrega; só `Back` preserva rascunho. Responsável: humano.

Nenhuma pergunta bloqueante para uma solução honesta.

## Decision Log

| # | Data | Decisão | Justificativa | Alternativas Rejeitadas |
|---|------|---------|---------------|-------------------------|
| D1 | 2026-12-10 | Identificador estável `s-${index}` por Sugestão na ordem do `analyze` | `decisions` sobrevive a reordenação visual; sem API nova | Hash de `snippet` (colide se repetido); UUID aleatório (dificulta testes) |
| D2 | 2026-12-10 | Decisões só no rascunho até confirmar Template | PRD e US 0015; SQLite só no confirmar | `POST` intermediário de decisões (rota e migração desnecessárias) |
| D3 | 2026-12-10 | Validação nome/descrição só ao clicar **Yes** em incerta | Comportamento do protótipo `choose()` | Bloquear também em **No** (contradiz CA04 sem exigir preenchimento) |
| D4 | 2026-12-10 | Avanço automático; proibido botão de confirmar revisão | CA01, CA03, PRD F03 | Botão extra “Continue” (rejeitado pelo produto) |

## Soluções

### Solução 1: SuperDoc + decoração por busca de `snippet` (recomendada)

#### Descrição

`TemplateReviewView` compõe `ReviewPanel` e `ReviewDocument`: o mesmo `File` do rascunho monta SuperDoc em `viewing`. Após cada render/layout, um módulo `decorateSuggestions` normaliza whitespace, encontra todas as ocorrências de cada `snippet` no DOM do viewer e envolve com `<button class="mark …">` (ou overlay equivalente não editável), aplicando `is-current` / `is-pending` / `is-variable` / `is-fixed` a partir de `decisions` e `reviewIndex`. Clique na marca chama `goto-suggestion`. Scroll centraliza a marca da vez.

#### Implementação (esboço)

**Monorepo — frontend** (`src/frontend/src/`):
- `drafts/useTemplateDraft.ts` — estender com `reviewIndex`, `decisions`, helpers `recordDecision`, `currentSuggestion`
- `views/TemplateReviewView.vue` — layout workspace, wire painel + documento
- `components/review/*` — painel, choice buttons, legenda, callout standIn
- `lib/review/decorate-snippets.ts` — busca e marcação; testes unitários
- `router.ts` — rota + guardas
- `styles/tokens.css` — tokens `--color-pending-line`, `--color-variable-line`, `--color-fixed-line` (protótipo)
- Refatorar `DocumentPreview` para extrair mount SuperDoc compartilhado se reduzir duplicação

**Backend**: nenhuma mudança.

**Dados**: nenhuma migração.

#### Tradeoffs

| | |
|---|---|
| ✅ Prós | Contrato de origem real na tela; alinhado ao PRD e à US; reaproveita SuperDoc; sem API nova |
| ❌ Contras | Matching de `snippet` pode falhar em DOCX complexo; acoplamento ao DOM do viewer; testes de decoração mais trabalhosos |

#### Avaliação de Risco

| Fator | Avaliação |
|-------|-----------|
| Sistemas envolvidos | Cliente Vue, SuperDoc |
| Impacto em produção | `BAIXO` |
| Risco de regressão | `MÉDIO` — nova rota e componentes grandes |
| Migração de dados | `NENHUMA` |

#### Esforço estimado

`MÉDIO`

#### Recomendação

`✅ RECOMENDADA`

**Justificativa**: única abordagem que cumpre CA01 (documento + destaque distinto) com o Word real e o contrato atual de análise.

---

### Solução 2: Painel-first — SuperDoc só leitura, sem marcas in-doc confiáveis

#### Descrição

SuperDoc mostra o arquivo sem decoração (ou só um retângulo/overlay na primeira ocorrência encontrada). O painel carrega `Phrase in the document` como fonte principal da decisão; scroll opcional “Show in document” tenta `scrollIntoView` uma vez. Contador e sim/não iguais à Solução 1.

#### Implementação (esboço)

**Frontend**: mesma estrutura, sem `decorate-snippets`; botão secundário opcional no painel.

**Backend**: nenhuma.

#### Tradeoffs

| | |
|---|---|
| ✅ Prós | Menor risco com DOM do SuperDoc; implementação mais rápida |
| ❌ Contras | Falha visual CA01 se QA comparar marcas no documento; diverge do protótipo e do System Design |

#### Avaliação de Risco

| Fator | Avaliação |
|-------|-----------|
| Sistemas envolvidos | Cliente Vue |
| Impacto em produção | `BAIXO` |
| Risco de regressão | `BAIXO` |
| Migração de dados | `NENHUMA` |

#### Esforço estimado

`BAIXO`

#### Recomendação

`❌ NÃO RECOMENDADA`

**Justificativa**: sacrifícios de aceite visual; só aceitável como fallback temporário se Solução 1 bloquear no spike SuperDoc — nesse caso, registrar como variação explícita com aprovação humana.

## ADRs propostos

Nenhum. D1–D4 são detalhes de rascunho no cliente, reversíveis com a US 0015.

## Implementation Plan

→ [`plan.md`](./plan.md) _(gerado após aprovação da spec e escolha da solução; não escrito nesta fase)_