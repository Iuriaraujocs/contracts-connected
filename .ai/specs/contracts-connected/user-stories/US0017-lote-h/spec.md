---
status: draft
us: "0017"
us_ids: ["0017", "0018"]
project: contracts-connected
---

# Spec: Lote H — Escolher Template e preencher (F06) e conferir/baixar DOCX (F07)

> **US #0017, #0018** · Projeto: `contracts-connected` · Fontes:
> [US0017](../../../../backlog/US0017-escolher-template-preencher-campos/US0017-escolher-template-preencher-campos.md),
> [US0018](../../../../backlog/US0018-conferir-baixar-docx/US0018-conferir-baixar-docx.md)

Complexidade **média**: sessão de geração no cliente, formulário dinâmico por Template, preview SuperDoc com valores aplicados, download binário via **`POST /templates/:templateId/generate`** (Solução 1 aprovada no [Lote D](../US0008-docx-generation-merge/spec.md), ainda não implementada na `main`). Duas soluções no fim (motor de conferência visual).

Visual: [`design-spec.md`](./design-spec.md) e [`prototypes/`](./prototypes/). Interface em **inglês**. Toda chamada HTTP do navegador é **relativa a `http://localhost:8080`** ([ADR 0007](../../../../product/adr/0007-um-express.md)). A geração **não** envia `provider` nem chama Gemini, Groq ou Demo ([PRD F06](../../../../product/prd/prd.md#f06--escolher-o-template-em-card-e-preencher-os-merge-fields-juntos), [US 0008](../US0008-docx-generation-merge/spec.md)).

Assume Lotes **E–G** aprovados (podem não estar na `main`): cards em `#/contracts/new`, rascunho de Template, `sourceValue` no confirmar, `GET /templates` / `DELETE`. Este lote ativa `Choose`, entrega `fill` + `review` e consome a rota de geração do Lote D.

---

## Contexto

Depois de confirmar um Template, a Renee escolhe um card, ajusta os **Merge fields** daquele Template num formulário (já com valores do **Contrato de origem** gravados no confirmar) e só então confere o Subcontrato com os blanks substituídos e baixa o DOCX **Pronto para enviar** — sem modelo de linguagem e sem histórico interno de contratos gerados.

## Problema

| Lacuna | Onde aparece |
|---|---|
| `Choose` no card é stub ou desabilitado (Lote G) | US 0017 CA02 |
| Não existem rotas `#/contracts/new/fill` e `#/contracts/new/review` | US 0017–0018 |
| `GET /templates` não traz definições nem `sourceValue` dos merge fields | CA02 US 0017 (pré-preenchimento) |
| Não há blob do Template exposto ao cliente para SuperDoc na conferência | CA01 US 0018 |
| `POST /templates/:id/generate` specificado no Lote D, ausente no código | CA03–CA04 US 0018 |
| Modo gerar contrato sem sessão que descarte valores ao sair | CA05 US 0017–0018 |

## Referências do produto

- PRD: [F06](../../../../product/prd/prd.md#f06--escolher-o-template-em-card-e-preencher-os-merge-fields-juntos), [F07](../../../../product/prd/prd.md#f07--conferir-o-documento-preenchido-e-baixar-o-docx), [cenário Bayside](../../../../product/prd/prd.md#cenário-de-aceite)
- Protótipo: `prototype#/contracts/new/fill`, `#/contracts/new/review` — [`design-spec.md`](./design-spec.md)
- System Design: fluxo gerar contrato (passos 1–3), formulário, conferência, download
- Arquitetura: [`architecture.md#padrões-de-desenvolvimento`](../../../../product/architecture/architecture.md#padrões-de-desenvolvimento) (geração sem `provider`, `empty_field`), dados (Contrato gerado não persistido)
- ADRs: [0002](../../../../product/adr/0002-ia-nao-redige-clausula.md), [0004](../../../../product/adr/0004-superdoc-agpl-e-docx-engine.md), [0007](../../../../product/adr/0007-um-express.md)
- Contratos dependentes: [US 0008 spec — Solução 1](../US0008-docx-generation-merge/spec.md#post-templatestemplateidgenerate), [US 0015-lote-g](../US0015-lote-g/spec.md) (cards, `sourceValue` no `POST /templates`)
- Algoritmo de Valor por extenso (referência produto): [`.ai/product/prototype/data.js`](../../../../product/prototype/data.js) `amountInWords`
- Orientação do humano: **Lote H** US 0017+0018; UI = protótipo; API em **`:8080`**; documentar contrato **Lote D Sol 1** mesmo não implementado; **spec only**; sem `plan.md`

## Estado atual do código (`main`)

| Área | O que existe | O que este lote entrega |
|---|---|---|
| `#/contracts/new` | Ausente ou stub (Lote G spec) | Lista + `Choose` ativo → `fill` |
| Geração cliente | Ausente | `useGenerationSession`, rotas `fill` / `review`, guardas |
| `GET /templates` | Lista metadados (`mergeFieldCount`) | **`GET /templates/:id`** com merge fields + **`GET /templates/:id/docx`** |
| `POST /templates/:id/generate` | Ausente | Implementação conforme [US 0008](../US0008-docx-generation-merge/spec.md) (dependência de entrega; contrato fixo aqui) |
| SuperDoc no cliente | `DocumentPreview.vue` (upload) | Viewer de conferência com tags preenchidas (Solução 1) |
| Provider no header | Presente | Visível em gerar contrato; **nenhum** `fetch` de análise/sugestão na geração |

---

## Goals

- [ ] Em `#/contracts/new`, `Choose` carrega o Template escolhido e abre `#/contracts/new/fill` com um formulário só dos merge fields daquele Template, pré-preenchidos com `sourceValue` persistido (US 0017 CA02).
- [ ] Valor por extenso aparece derivado da moeda; não há input editável para `scope_amount_in_words` (CA03).
- [ ] `See my subcontract` leva a `#/contracts/new/review` sem chamar modelo; download só via `POST …/generate` (CA04 US 0017, CA03 US 0018).
- [ ] Conferência mostra DOCX com blanks substituídos (incl. header/footer quando existir no Template); voltar ao formulário preserva valores (US 0018 CA01–CA02).
- [ ] Download bloqueado com campo obrigatório vazio; mensagem em inglês nomeando o blank (CA04).
- [ ] Sair do fluxo de geração descarta valores da sessão; Template e origem intactos; sem lista de contratos gerados (CA05 US 0017–0018).
- [ ] Sem Template confirmado: redirect/orientação alinhada ao vazio do Lote G (CA06 US 0017).

## Non-Goals

- Alterar cadastro, revisão, resumo ou confirmar Template (Lotes E–G).
- Persistir Contrato gerado, histórico de downloads ou fila.
- Playwright E2E automatizado (US 0010).
- Enviar `provider` na geração ou reutilizar `analyzeDocumentFacade`.
- Duplicar implementação alternativa da Solução 2 do Lote D (`POST /contracts/generate`).

---

## US 0017 — F06

### Requisitos funcionais

| # | Requisito | Critérios de aceitação (BDD) |
|---|---|---|
| RF01 | Modos sem login (CA01) | **Given** app em `http://localhost:8080` **When** alterno `Set up a template` ↔ `Create a subcontract` **Then** não há login, avatar funcional nem ajuda como feature **And** o select `Read files with` permanece visível nos dois modos **And** nenhuma ação em `fill`/`review` dispara `POST /templates/analyze`, `/templates/suggest-field` nem usa o valor do select |
| RF02 | Choose → formulário (CA02) | **Given** ≥1 Template em `GET /templates` **When** clico `Choose` num card **Then** exatamente uma `GET /templates/{id}` **And** rota `#/contracts/new/fill` **And** o formulário lista **somente** os `mergeFields` retornados (aceitos naquele Template) **And** cada campo abre com `values[name] = sourceValue ?? ""` **And** campos do catálogo que não foram confirmados neste Template **não** aparecem |
| RF02b | Choose sem detalhe | **Given** `GET /templates/{id}` retorna `404` **When** escolho card órfão **Then** mensagem em inglês, lista reconciliada com novo `GET /templates`, permaneço em `#/contracts/new` |
| RF03 | Layout do formulário | **Given** `fill` com Template T **When** a tela renderiza **Then** `Step 2 of 3`, intro conforme [`design-spec.md`](./design-spec.md) **And** rótulo visível = `mergeField.description` **And** chave editada = `mergeField.name` **And** campos `long` usam `textarea`; `wide` ou `long` ocupam largura dupla na grade **And** ordem = ordem do array `mergeFields` (ordem de confirmação no servidor) |
| RF04 | Valor por extenso (CA03) | **Given** o Template inclui merge field `scope_amount_in_words` **When** estou em `fill` **Then** não há `<input>`/`<textarea>` para `scope_amount_in_words` **And** abaixo de `scope_amount` (quando presente) mostro hint `Written out as: {amountInWords(...)}. You don't type this.` atualizado ao digitar moeda **When** abro `review` ou chamo `generate` **Then** o payload **omite** `scope_amount_in_words` (servidor deriva; [US 0008](../US0008-docx-generation-merge/spec.md)) |
| RF05 | Avanço para conferência (CA04) | **Given** sessão de geração ativa **When** clico `See my subcontract` **Then** `#/contracts/new/review` **And** `generation.phase` ou equivalente marca que o formulário foi visitado **And** zero chamadas a rotas de IA **And** nenhum `POST …/generate` até o download em `review` |
| RF06 | Voltar aos cards | **Given** `fill` **When** clico `Back to templates` **Then** se `dirtyGeneration()` (qualquer `values[name] !== initialSourceValue` após trim) abro modal de confirmação estilo protótipo **When** confirmo sair **Then** `generation` é limpo e vou a `#/contracts/new` **When** não dirty **Then** saída imediata sem modal |
| RF07 | Descarte da sessão (CA05) | **Given** alterei valores em `fill` sem download concluído **When** navego para `#/templates/new`, recarrego a aba ou fecho o fluxo (`generation` limpo por guarda ao sair de `fill`/`review`) **Then** os valores digitados desta sessão se perdem **And** `GET /templates` e merge fields persistidos permanecem **And** nova geração repõe `sourceValue` |
| RF08 | Sem Template (CA06) | **Given** `GET /templates` retorna `templates: []` **When** entro em gerar contrato (`#/contracts/new`) **Then** estado vazio do Lote G (sem redirect forçado para `fill`) **Given** tento abrir `fill` ou `review` direto sem sessão **Then** redirect `#/contracts/new` |
| RF09 | Guardas de rota | **Given** sem `generation` válido (`templateId` + snapshot de merge fields) **When** URL é `fill` ou `review` **Then** redirect `#/contracts/new` **Given** card removido enquanto em `fill` **Then** tratamento RF02b ou limpeza de sessão |
| RF10 | Habilitar Choose (fecha Lote G P4) | **Given** card com Template confirmado **When** `Choose` **Then** não mostra `Coming soon` **And** comportamento RF02 |

### Cenários de teste (0017)

#### Happy path
- [ ] **Given** Template Palmetto confirmado com N merge fields **When** Choose → edito `scope_amount` para `$638,000.00` → See subcontract **Then** review abre com hint de extenso coerente e sem campo de extenso (RF04–RF05).
- [ ] **Given** valores iguais ao `sourceValue` **When** Back to templates **Then** sem modal (RF06).

#### Edge / failure
- [ ] **Given** Template só com um blank **Then** formulário com um controle (RF03).
- [ ] **Given** `sourceValue` null **Then** campo vazio editável (RF02).
- [ ] **Given** troca de modo para setup **Then** sessão de geração descartada (RF07).

---

## US 0018 — F07

### Requisitos funcionais

| # | Requisito | Critérios de aceitação (BDD) |
|---|---|---|
| RF11 | Conferência visual (CA01) | **Given** vim de `fill` com sessão válida **When** `#/contracts/new/review` **Then** `Step 3 of 3` e cópia conforme design-spec **And** viewer mostra DOCX do Template com cada tag `mergeField.name` preenchida com `values[name]` efetivo (incl. derivado de extenso **apenas** na geração/download; no viewer client-side aplicar mesma derivação para exibição quando o field existir) **And** trechos fora dos merge fields permanecem como no Template (cláusulas travadas) |
| RF12 | Voltar e preservar (CA02) | **Given** `review` com valores válidos **When** clico `Back and edit` **Then** `#/contracts/new/fill` com os mesmos `values` **When** corrijo e `See my subcontract` de novo **Then** `review` reflete alterações |
| RF13 | Download feliz (CA03) | **Given** todo merge field editável tem `trim(values[name]) !== ""` **And** `scope_amount` parseável quando Template tem `scope_amount_in_words` **When** clico `Download Word file` **Then** exatamente um `POST http://localhost:8080/templates/{templateId}/generate` com `Content-Type: application/json` e corpo `{ "values": { … } }` sem `provider` **Then** HTTP `200`, corpo binário DOCX (magic `PK`) **And** navegador salva ficheiro (filename de `Content-Disposition` ou fallback sanitizado do título) **And** opcionalmente status `Downloaded…` (design-spec) **And** nenhuma linha nova de contrato no SQLite |
| RF14 | Campo vazio (CA04) | **Given** ≥1 merge field obrigatório vazio após trim **When** `review` **Then** callout danger lista **descriptions** em inglês dos vazios + cópia do protótipo sobre extenso (`check-error`) **And** botão download `disabled` **When** volto, preencho e retorno **Then** download habilitado |
| RF15 | Abandono sem registro (CA05) | **Given** gerei sessão mas não baixei **When** abandono o fluxo **Then** não há UI nem API de “contratos gerados” **And** Template inalterado |
| RF16 | Aceite Bayside (CA06) | **Given** Template Lakewood/Palmetto e valores Bayside do brief no formulário **When** conferência antes do download **Then** visíveis na conferência: escopo concrete, `$638,000.00`, datas Jul 13 / Nov 20 2026, Luis Ferreira, `5100 Gandy Blvd` **And** Retenção e demais trechos não citados no enunciado mostram valor de origem ou edição no formulário **When** download **Then** DOCX reflete os mesmos valores (assert manual/integração com fixture) |
| RF17 | Erros de geração | **Given** download com payload válido **When** `POST …/generate` retorna `422 empty_field` **Then** mensagem humana em inglês no cliente **And** permaneço em `review` **When** `404 not_found` **Then** erro e redirect à escolha após reconciliar lista |
| RF18 | Duplo download | **Given** download bem-sucedido **When** clico download de novo **Then** nova `POST …/generate` permitida na mesma sessão (sem histórico server-side); ficheiro atualizado se valores mudaram após voltar ao form |

**Campos obrigatórios no cliente:** mesmo conjunto que [US 0008 — Campos obrigatórios](../US0008-docx-generation-merge/spec.md#campos-obrigatórios-para-geração): todos os `mergeField.name` do Template, exceto `scope_amount_in_words` (derivado). Campo vazio para extenso conta como moeda inválida/ausente quando o Template exige extenso.

### Cenários de teste (0018)

- [ ] RF14 — omitir `selling_company_name` → danger + download off.
- [ ] RF13 — spy: nenhuma rota `/internal/ai/*` durante download.
- [ ] RF12 — ida e volta fill/review três vezes preserva texto digitado.
- [ ] RF17 — mock `422 empty_field` → UI não salva ficheiro.

---

## Requisitos não-funcionais

- **Performance:** uma instância SuperDoc na conferência; `GET …/docx` cacheável em memória na sessão após primeiro load; debounce 150 ms no hint de extenso; `generate` síncrono (sem job).
- **Segurança:** sem auth (MVP); `generate` sem `provider`; não logar valores de subcontract no cliente além do necessário; sanitizar filename no download.
- **Acessibilidade:** erros `role="alert"`; download desabilitado com `aria-disabled` + `aria-describedby`; labels `for`/`id` em todos os inputs.
- **Licença:** SuperDoc AGPL só no frontend viewer e no módulo `documents` na geração ([ADR 0004](../../../../product/adr/0004-superdoc-agpl-e-docx-engine.md)).

## Contratos

Erro padrão: `{ "error": { "code": string, "message": string } }` em inglês.

### `GET /templates/:templateId` (**novo**)

Detalhe de Template confirmado para montar formulário e conferência. Não devolve bytes do DOCX.

**Response `200`**

```json
{
  "id": "uuid",
  "title": "Lakewood concrete",
  "category": "Schools",
  "sourceFileName": "subcontract-palmetto-drywall.docx",
  "confirmedAt": "2026-12-10T12:00:00.000Z",
  "mergeFields": [
    {
      "name": "selling_company_name",
      "description": "Legal name of the subcontractor.",
      "sourceValue": "Palmetto Drywall LLC",
      "definitionSource": "accepted_suggestion",
      "wide": false,
      "long": false
    }
  ]
}
```

| Campo | Regras |
|---|---|
| `mergeFields[].name` | Tag SuperDoc + chave em `values` no `generate` |
| `sourceValue` | Texto do Contrato de origem no confirmar; `null` → `""` no cliente |
| `wide` / `long` | Derivados no confirmar (comprimento do snippet / tipo money); opcionais, default `false` |

| HTTP | `code` | Condição |
|---|---|---|
| `404` | `not_found` | `templateId` inexistente |

**Nota:** campos do catálogo publicado ausentes do array **não** entram no formulário (CA02).

### `GET /templates/:templateId/docx` (**novo**)

Blob do Template para SuperDoc no cliente (mesmo ficheiro persistido no confirmar).

**Response `200`:** `Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document`, corpo binário.

| HTTP | `code` | Condição |
|---|---|---|
| `404` | `not_found` | Template inexistente |
| `422` | `file_unreadable` | Blob ilegível |

### `POST /templates/:templateId/generate` (Lote D — Solução 1 aprovada)

Contrato **canónico:** [US 0008 spec — `POST /templates/:templateId/generate`](../US0008-docx-generation-merge/spec.md#post-templatestemplateidgenerate).

Resumo para implementação deste lote (UI):

| Aspecto | Valor |
|---|---|
| URL | `POST http://localhost:8080/templates/{templateId}/generate` |
| Body | `{ "values": { "<mergeField.name>": "string", … } }` — **sem** `provider`; omitir `scope_amount_in_words` |
| Sucesso `200` | DOCX binário; `Content-Disposition: attachment; filename="….docx"` recomendado |
| Erros | `404 not_found`; `422 empty_field` (campo obrigatório vazio); `422 validation_error` (chave desconhecida, `provider` presente) |

O cliente monta `values` a partir da sessão antes do `fetch`, aplica `trim` e **não** inclui chaves fora de `mergeFields` retornados no `GET /templates/:id`.

### Sessão de geração (cliente, não HTTP)

```ts
type GenerationSession = {
  templateId: string
  title: string
  mergeFields: MergeFieldDetail[] // snapshot do GET
  values: Record<string, string> // key = name
  initialValues: Record<string, string> // sourceValue snapshot para dirty check
  visitedReview: boolean
  downloaded: boolean
}
```

Vive só em memória (composable Vue, padrão `useTemplateDraft`). **Não** `sessionStorage`/`localStorage` (CA05).

## Testes exigidos

| Nível | O que cobre | RF |
|---|---|---|
| Unitário | `amountInWords` no frontend (paridade com `data.js` / US 0008) | RF04, RF13 |
| Unitário | `buildGeneratePayload(session)` — omite extenso, trim, sem chaves extra | RF13, RF17 |
| Unitário | `emptyRequiredFields(mergeFields, values)` — descriptions para UI | RF14 |
| Componente (Vue) | `FillForm` render, money hint, sem input extenso | RF03–RF04 |
| Componente | `ReviewView` — disable download, alert copy | RF14 |
| Integração HTTP | `GET /templates/:id`, `GET …/docx`, `POST …/generate` com SQLite `/tmp` (pode ser tarefa backend US 0008; frontend mocka até existir) | RF02, RF13 |
| Integração | Spy: `fill`/`review`/`generate` não chamam facade de IA | RF01, RF05 |
| Manual QA | Jornada Bayside CA06 | RF16 |

## Dependências

| Dependência | Motivo |
|---|---|
| US 0016 / Lote G | Cards, vazio, `Choose` |
| US 0007 | Persistência `merge_field.source_value`, blob |
| US 0008 (Lote D Sol 1) | `POST …/generate`, `empty_field`, derivação extenso |
| US 0015 | `sourceValue` no confirmar |
| Lotes E–F | Modo gerar contrato navegável, provider visível |
| ADR 0002, 0004, 0007 | Sem IA na geração; SuperDoc; origem 8080 |

## Perguntas em aberto

- [ ] **bloqueante: não** — `wide`/`long` vêm persistidos no SQLite vs derivados só no cliente a partir de `snippet`: a implementação pode calcular no `GET /templates/:id` a partir de metadados já guardados no confirmar (Lote G RF09); se faltarem colunas, derivação client-side por heurística (`scope_description` → long).
- [ ] **bloqueante: não** — Modal ao sair do fluxo: recomendado pelo protótipo; não exigido explicitamente no CA05 — variação aprovada em [`design-spec.md`](./design-spec.md).

## Decision Log

| # | Data | Decisão | Justificativa | Alternativas rejeitadas |
|---|------|---------|---------------|-------------------------|
| D1 | 2026-12-10 | `GET /templates/:id` + `GET …/docx` antes do formulário | Lista não traz fields; SuperDoc precisa do blob; separar JSON e binário | Enriquecer `GET /templates` (payload pesado na escolha) |
| D2 | 2026-12-10 | Conferência com SuperDoc e tags no cliente | ADR 0004; CA01 header/footer real | HTML `renderDocument` estilo protótipo (Solução 2) |
| D3 | 2026-12-10 | Consumir **Solução 1** do Lote D para download | Spec aprovada; uma rota de geração | Solução 2 `POST /contracts/generate` |
| D4 | 2026-12-10 | Sessão `generation` só em memória | CA05 descarte; simetria com rascunho de Template | `sessionStorage` (sobreviveria recarregar, contraria CA05) |

## Implementation Plan

→ [`plan.md`](./plan.md) _(gerado após aprovação da spec e escolha da solução)_

---

## Solução 1: SuperDoc na conferência + `generate` no download (recomendada)

### Descrição

`useGenerationSession` gerencia a sessão. `Choose` chama `GET /templates/:id`, inicializa `values` com `sourceValue`, navega a `ContractFillView`. Hint de extenso via util compartilhada. `ContractReviewView` baixa `GET …/docx` uma vez, abre SuperDoc em modo leitura e aplica `setValue` por tag (mesmo `name` que o servidor) para preview. Download: `fetch` `POST …/generate` → `blob` + âncora.

### Implementação (esboço)

**Monorepo — `src/frontend`**

- `generation/useGenerationSession.ts`
- `views/ContractFillView.vue`, `views/ContractReviewView.vue`
- `components/generation/*` — grid, money hint, alerts
- `lib/amount-in-words.ts` + testes
- `lib/generation/apply-preview-values.ts` — SuperDoc tags
- `api/templates.ts` — `getTemplate(id)`, `getTemplateDocx(id)`, `generateTemplateDocx(id, values)`
- `router.ts` — rotas, guardas, `Choose` no card

**Monorepo — `src/backend`**

- `GET /templates/:templateId`, `GET …/docx` em `routes/templates.ts`
- `POST …/generate` conforme [US 0008](../US0008-docx-generation-merge/spec.md) (pode ser entregue no mesmo PR ou PR prévio Lote D)

**Dados:** opcional colunas `wide`/`long` em `merge_field`; senão heurística no GET.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | Alinha arquitetura, Lote D e CA01 F07; uma engine SuperDoc; download byte-a-byte igual ao servidor |
| ❌ Contras | Duplica lógica de aplicação de tags no cliente e no servidor; depende de DOCX com content controls |

### Avaliação de risco

| Fator | Avaliação |
|---|---|
| Sistemas | Cliente Vue, SuperDoc, Document Service |
| Impacto | `MÉDIO` — rotas novas + fluxo completo F06–F07 |
| Regressão | `MÉDIO` — `templates.ts`, router |
| Migração | `NENHUMA` ou additive opcional |

### Esforço estimado

`MÉDIO`–`ALTO`

### Recomendação

`✅ RECOMENDADA`

**Justificativa:** única abordagem que cumpre conferência no Word real e reusa o contrato aprovado de geração.

---

## Solução 2: Conferência HTML estilo protótipo; SuperDoc só no servidor

### Descrição

`review` renderiza HTML montado a partir de `mergeFields[].snippet` + `values` (como `.ai/product/prototype/app.js` `renderDocument`), sem abrir DOCX no cliente. Download continua `POST …/generate`. Opcionalmente elimina `GET …/docx` no MVP.

### Implementação (esboço)

**Frontend:** motor `renderGenerationPreview.ts` + CSS doc; sem SuperDoc na conferência.

**Backend:** igual Solução 1 no `generate`; `GET …/docx` opcional.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | Menor risco com viewer SuperDoc; mais rápido de iterar preview |
| ❌ Contras | CA01 header/footer e fidelidade visual frágeis; diverge System Design e arquitetura (“SuperDoc abre o Word na tela”) |

### Avaliação de risco

| Fator | Avaliação |
|---|---|
| Impacto | `BAIXO` no prazo |
| Regressão | `BAIXO` |
| Aceite produto | `ALTO` risco de reprovação visual/CA06 |

### Esforço estimado

`MÉDIO`

### Recomendação

`❌ NÃO RECOMENDADA` — salvo decisão humana explícita registrada como variação permanente no System Design.

---

## ADRs propostos

Nenhum. D1–D4 são reversíveis no âmbito do MVP; a rota `POST /templates/:id/generate` já está decidida no Lote D.