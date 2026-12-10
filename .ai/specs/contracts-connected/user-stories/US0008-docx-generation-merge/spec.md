---
status: draft
us: "0008"
project: contracts-connected
---

# Spec: Lote D — Geração de DOCX por substituição de Merge fields

> **US #0008** · Projeto: `contracts-connected` · Fonte: [`.ai/backlog/US0008-docx-generation-merge/US0008-docx-generation-merge.md`](../../../../backlog/US0008-docx-generation-merge/US0008-docx-generation-merge.md)

Complexidade **média**: nova rota de produto, pipeline SuperDoc de escrita, regra pura de Valor por extenso, validação de campos vazios e garantia explícita de **não** chamar o módulo de IA. Duas soluções no fim do documento (engine de substituição e local da rota HTTP).

Esta US é **somente backend** (F06–F07 no servidor). Sem `design-spec.md` nem `prototypes/` — UI de geração fica nas US 0017/0018.

---

## Contexto

Com Templates confirmados no SQLite (US 0007, Lote C), a Renee precisa produzir um **Contrato gerado**: o mesmo DOCX aprovado, com **Merge fields** substituídos por valores informados, **Valor por extenso** derivado da moeda, cláusulas fora dos fields intocadas, **sem** modelo de linguagem ([ADR 0002](../../../../product/adr/0002-ia-nao-redige-clausula.md)). O Document Service já lê DOCX com SuperDoc na análise ([ADR 0004](../../../../product/adr/0004-superdoc-agpl-e-docx-engine.md)); falta a rota de geração que escreve o arquivo e devolve stream/download.

## Problema

| Lacuna | Impacto |
|---|---|
| Não existe rota HTTP de geração | US 0017/0018 não têm backend para conferência e download |
| `DocumentErrorCode` sem `empty_field` | CA02 do backlog não tem código estável |
| Sem serviço de substituição SuperDoc | Risco de runs partidos se mexer em OOXML manualmente |
| Sem regra de Valor por extenso no servidor | Cliente e servidor divergiriam do protótipo (`data.js`) |

## Referências do produto

- PRD: F06–F07 (preenchimento e download no produto; **esta US** cobre só a geração no Document Service)
- Arquitetura: [`architecture.md#dados`](../../../../product/architecture/architecture.md#dados) (Contrato gerado não persistido), [`architecture.md#padrões-de-desenvolvimento`](../../../../product/architecture/architecture.md#padrões-de-desenvolvimento) (rota de geração sem `provider`, código `empty_field`)
- ADRs: [0002](../../../../product/adr/0002-ia-nao-redige-clausula.md), [0004](../../../../product/adr/0004-superdoc-agpl-e-docx-engine.md), [0007](../../../../product/adr/0007-um-express.md), [0008](../../../../product/adr/0008-rotas-internas-ai-e-facade.md)
- Glossário: [Valor por extenso](../../../../product/GLOSSARY.md), [Merge field](../../../../product/GLOSSARY.md), [Contrato gerado](../../../../product/GLOSSARY.md)
- Algoritmo de referência para extenso (produto): [`.ai/product/prototype/data.js`](../../../../product/prototype/data.js) — função `amountInWords` (inglês, centavos em `xx/100 Dollars`)
- Orientação do humano para esta spec: **Lote D** spec única (US 0008); desenvolvimento depois; critérios que citarem `3001`/`3002`/`VITE_DOCUMENT_API` reescritos para **`http://localhost:8080`** e ADRs 0007/0008; base `main` pós Lote A, US 0005 e Lote C.

## Estado atual do código (`main`)

| Área | O que existe | US 0008 |
|---|---|---|
| `modules/documents` | Migrações, `POST/GET/DELETE /templates`, `POST /templates/analyze`, SuperDoc leitura (`superdoc-runtime.ts`, `extract-docx-text.ts`), erros sem `empty_field` | Rota `POST /templates/:templateId/generate`, serviço de merge, `amount-in-words.ts`, export DOCX |
| `modules/ai` | `analyzeDocumentFacade`, providers, `/internal/ai/analyze` | **Nenhuma** chamada na geração |
| `modules/contracts` | `index.ts` vazio (`export {}`) | Opcional montar router aqui (Solução 2) |
| `src/frontend` | Vue upload + analyze | Fora do escopo |
| Testes | `setup-mocks.ts` mocka `@superdoc/sdk` na suíte padrão; testes HTTP com spy na facade na análise | Testes de geração: unidade (extenso, Zod), integração HTTP + SQLite; teste que abre DOCX gerado com SuperDoc **fora** do mock global ou com mock dirigido |

Origem única: cliente e suíte usam **`http://localhost:8080`**. Geração **não** aceita `provider` no corpo ([arquitetura](../../../../product/architecture/architecture.md#padrões-de-desenvolvimento)).

## Goals

- [ ] `POST` de geração na origem `8080` substitui Merge fields do Template confirmado e devolve DOCX binário sem gravar Contrato gerado
- [ ] CA01: corpo com `provider` é rejeitado no schema Zod; `analyzeDocumentFacade` / providers nunca invocados (spy na suíte)
- [ ] CA02: valor em branco em campo exigido → HTTP `422`, `error.code` = `empty_field`, sem corpo DOCX
- [ ] CA03: campo presente em corpo **e** cabeçalho/rodapé → todas as ocorrências substituídas; teste abre o DOCX com SuperDoc e asserta texto
- [ ] CA04: Valor por extenso em inglês derivado de `scope_amount` sem IA
- [ ] CA05: após geração bem-sucedida, SQLite sem nova tabela/linha de contrato; contagem de `template` inalterada

## Non-Goals

- Formulário, cards de Template, conferência visual ou download na UI (US 0017, 0018)
- Persistir Contrato gerado, histórico de downloads ou fila
- Validar campo vazio **no cliente** (backlog F07 — US 0018); esta US valida na borda HTTP para suportar testes e a futura UI
- Sugestão de nome/descrição, análise, confirmar ou remover Template (rotas existentes)
- Autenticação, CORS além do modelo atual, antimalware

## Correção de critérios do backlog

Nenhum CA da US 0008 cita porta `3001`/`3002` ou `VITE_DOCUMENT_API`. Qualquer teste HTTP desta spec usa **`POST http://localhost:8080/templates/{id}/generate`** (ou path aprovado abaixo) na mesma origem do Express único ([ADR 0007](../../../../product/adr/0007-um-express.md)).

## Requisitos funcionais

| ID | Requisito | Critérios de aceitação (BDD) | Backlog |
|---|---|---|---|
| US0008-RF01 | Geração sem provider | **Given** um Template confirmado válido com `id` conhecido **When** `POST http://localhost:8080/templates/{id}/generate` com `Content-Type: application/json` e corpo que inclua `provider` (ex.: `"demo"`) junto com `values` **Then** HTTP `422` **And** `error.code` = `validation_error` (ou equivalente documentado no contrato) **And** `analyzeDocumentFacade` não foi chamada (spy) **And** nenhum handler de `/internal/ai/*` participa do fluxo **And** resposta não é `application/vnd.openxmlformats-officedocument.wordprocessingml.document`. | CA01 |
| US0008-RF01b | Geração feliz não chama IA | **Given** Template confirmado e payload `values` completo **When** `POST /templates/{id}/generate` válido **Then** HTTP `200` **And** spy em `analyzeDocumentFacade` permanece sem chamadas **And** módulo `documents` não importa `@ai-sdk/*` nem chaves de provider (regressão `boundary.test.ts`). | CA01 |
| US0008-RF02 | Campo vazio | **Given** Template com merge fields obrigatórios para geração (todos os `merge_field` daquele template, exceto derivação de `scope_amount_in_words`) **When** envio geração com pelo menos um campo exigido ausente, `null`, string só com espaços ou `""` **Then** HTTP `422` **And** `error.code` = `empty_field` **And** `error.message` em inglês indica campo obrigatório **And** corpo não é DOCX. | CA02 |
| US0008-RF03 | Substituição corpo, cabeçalho e rodapé | **Given** fixture de Template (confirmado na suíte) cujo merge field de teste aparece no corpo e no header/footer (ver testes exigidos) **When** gero com valores distintos por field **Then** o buffer DOCX retornado, ao ser aberto com SuperDoc no Document Service, contém os valores substituídos em **todas** as ocorrências mapeadas no banco (`body_occurrences`, `header_occurrences`, `footer_occurrences` > 0 na confirmação de teste) **And** texto de cláusula travada de controle (trecho fixo fora do field) permanece presente e inalterado em relação ao blob do template antes da substituição desse field. | CA03 |
| US0008-RF04 | Valor por extenso | **Given** payload com `values.scope_amount` monetário válido (ex.: `"$638,000.00"`) **And** o Template possui merge field `scope_amount_in_words` **When** `POST /templates/{id}/generate` **Then** o DOCX gerado contém o texto por extenso em inglês calculado pela regra do Document Service (mesmo resultado que `amountInWords` do protótipo para a mesma entrada) **And** o cliente **não** precisa enviar `scope_amount_in_words` no JSON; se enviar, o servidor **ignora** o valor enviado e usa o derivado. | CA04 |
| US0008-RF04b | Moeda inválida para extenso | **Given** Template com `scope_amount_in_words` **When** `scope_amount` ausente ou não parseável como moeda US **Then** HTTP `422` com `empty_field` referindo o valor monetário (ou `validation_error` se o campo vier malformado antes da derivação — escolha única no plano). | edge CA04 |
| US0008-RF05 | Sem persistir contrato | **Given** geração bem-sucedida com SQLite de suíte (`APP_ENV=test`, `/tmp/*.sqlite`) **When** consulto o banco após a resposta **Then** não existe tabela `generated_contract` nem equivalente **And** `SELECT COUNT(*) FROM template` e `FROM merge_field` iguais ao antes da requisição **And** o artefato é apenas o stream/binário da resposta HTTP. | CA05 |
| US0008-RF06 | Template inexistente | **When** `POST /templates/{id-desconhecido}/generate` **Then** HTTP `404` **And** `error.code` = `not_found`. | implícito |
| US0008-RF07 | Campos desconhecidos no payload | **Given** Template confirmado **When** `values` contém chave que **não** corresponde a nenhum `merge_field.name` daquele template (exceto `provider` já coberto) **Then** HTTP `422` com `validation_error` **And** sem DOCX. | segurança / schema |

### Campos obrigatórios para geração

Para um `templateId`, o conjunto obrigatório é **`{ merge_field.name }` de todas as linhas daquele template**, com exceção:

- `scope_amount_in_words`: **nunca** obrigatório no JSON; preenchido pelo servidor quando existir no template e `scope_amount` for válido.

Campos do catálogo publicado que **não** foram confirmados naquele Template **não** entram na validação.

## Requisitos não-funcionais

- **Engine**: leitura **e** escrita via `@superdoc/sdk` / runtime já usado no módulo `documents` ([ADR 0004](../../../../product/adr/0004-superdoc-agpl-e-docx-engine.md)); mesmo major 2.x que o cliente.
- **Identidade do field no DOCX**: `merge_field.name` mapeia para **tag** de content control SuperDoc (igual ao `name` no catálogo publicado). Atualizar **cada** ocorrência com `contentControls.selectByTag` + `text.setValue` (ou API equivalente documentada na versão fixada do SDK).
- **Performance**: geração síncrona em memória; blob template já ≤ 2 MB; resposta dentro do mesmo request (sem job assíncrono).
- **Segurança**: sem autenticação (MVP); log sem valores de Subcontrato nem bytes do DOCX gerado; entrada validada com Zod na borda.
- **Mensagens**: `error.message` em inglês; códigos alinhados à arquitetura + `empty_field` novo.
- **Licença**: SuperDoc só em `documents`; `ai` continua sem SuperDoc.

## Contratos

Base: `http://localhost:8080`. Erro JSON: `{ "error": { "code": string, "message": string } }`.

### `POST /templates/:templateId/generate`

Gera **Contrato gerado** a partir de um Template confirmado. **Não** aceita `provider`. **Não** persiste resultado.

**Request**

- `Content-Type`: `application/json`
- Path: `templateId` — `id` da tabela `template` (string UUID/ULID).

```json
{
  "values": {
    "scope_amount": "$638,000.00",
    "buying_company_name": "Harborline Builders Inc.",
    "project_name": "Bayside Logistics Hub"
  }
}
```

| Campo | Tipo | Obrigatório | Regras |
|---|---|---|---|
| `values` | objeto | sim | Chaves = `merge_field.name` do template. Valores = string não vazia (trim) para campos obrigatórios. |
| `provider` | — | proibido | Presença no JSON → `422` / `validation_error` (Zod `.strict()` no corpo raiz). |
| `scope_amount_in_words` | — | ignorado se enviado | Servidor deriva quando o field existe no template. |

**Response — sucesso (`200`)**

- `Content-Type`: `application/vnd.openxmlformats-officedocument.wordprocessingml.document`
- Corpo: bytes do DOCX gerado (stream/binary).
- `Content-Disposition` (recomendado): `attachment; filename="{sanitizedTitle}.docx"` onde `sanitizedTitle` deriva do `title` do template (ASCII seguro, sem path traversal).

**Respostas de erro**

| HTTP | `code` | Condição |
|---|---|---|
| `404` | `not_found` | `templateId` inexistente |
| `422` | `empty_field` | Campo obrigatório ausente/vazio após derivação; ou moeda inválida quando há `scope_amount_in_words` no template |
| `422` | `validation_error` | JSON inválido; chave proibida (`provider`); chave desconhecida em `values`; tipos errados |
| `422` | `file_unreadable` | Blob do template corrompido ou SuperDoc não abre/grava |

**Derivação `scope_amount_in_words`**

- Entrada: `values.scope_amount` (string, formato aceito: opcional `$`, vírgulas de milhar, opcional `.cc` com até 2 decimais — mesma limpeza que `amountInWords` no protótipo).
- Saída: string em inglês, formato `"<words> and <cc>/100 Dollars"` (ex.: `Six Hundred Thirty-Eight Thousand and 00/100 Dollars` para `$638,000.00`).
- Implementação: função pura `amountInWordsFromUsdString` em `modules/documents/` com testes unitários espelhando [`.ai/product/prototype/data.js`](../../../../product/prototype/data.js).

**Mapeamento interno SuperDoc (referência)**

1. Carregar `docx_blob` do SQLite.
2. `client.open` → para cada `merge_field.name`, `selectByTag({ tag: name })` → para cada controle texto, `setValue` com valor efetivo (incluindo derivado).
3. `save` para arquivo temporário ou API de bytes → retornar buffer.
4. Fechar documento com `discard: true` no template fonte.

## Cenários de teste

### Happy path

- [ ] Confirmar template de teste + `POST /templates/{id}/generate` com todos os fields → `200`, magic bytes ZIP (`PK`), tamanho > 0
- [ ] RF04 — caso numérico conhecido vs string esperada do protótipo
- [ ] Fixture `docs/subcontract-*.docx` confirmada na suíte (subconjunto de fields) gera sem IA

### Edge / failure

- [ ] RF01 — corpo `{ "provider": "demo", "values": {} }` → `validation_error`
- [ ] RF02 — omitir field obrigatório → `empty_field`
- [ ] RF06 — id aleatório → `not_found`
- [ ] RF07 — chave extra em `values` → `validation_error`

### Regressão

- [ ] RF05 — contagem SQLite antes/depois
- [ ] RF01b — spy `analyzeDocumentFacade` em teste dedicado de geração
- [ ] `modules/ai/boundary.test.ts` e `modules/documents/boundary.test.ts` verdes

## Testes exigidos

| Nível | O que cobre | RF |
|---|---|---|
| Unitário (Vitest) | `amountInWordsFromUsdString` — happy, vazio, > 999M, centavos; validação Zod do body (`provider` proibido, chaves extras) | RF04, RF01, RF07 |
| Unitário | Montagem do mapa de valores efetivos (`scope_amount_in_words` derivado) | RF04 |
| Integração HTTP + SQLite `/tmp` | Confirmar template → generate → status e headers; `empty_field`; `not_found`; spy sem facade | RF01–RF06 |
| Integração SuperDoc | CA03 — fixture com field no body + header/footer; após generate, `getText` (ou API de story/header/footer) contém valores; teste em arquivo `*.superdoc.test.ts` **excluído** do mock global de `setup-mocks.ts` ou com `vi.unmock` local | RF03 |
| Estático | `documents` sem imports de facade na rota de geração além de injeção testável; sem SDK AI | RF01b |

## Dependências

- US 0007 (Lote C) — Template e `merge_field` persistidos
- US 0002 — schema SQLite
- US 0005 — fronteira Document/AI estabelecida (geração não reutiliza)
- ADR 0002, 0004, 0007, 0008
- Fixtures `docs/` e helper de DOCX de teste (estender `test-helpers/` para header/footer com tags SuperDoc se os três arquivos de `docs/` não cobrirem CA03 isoladamente)

## Perguntas em aberto

- [ ] **bloqueante: não** — Os três DOCX em `docs/` já usam content controls com `tag` = `name` do catálogo? A implementação valida no plano com um spike SuperDoc; se algum fixture real não tiver tags, a suíte usa fixture sintética commitada só para RF03 sem mudar contrato HTTP.
- [ ] **bloqueante: não** — `empty_field` vs `validation_error` quando `scope_amount` é ilegível mas `scope_amount_in_words` está no template: esta spec permite `empty_field` (tratar como campo monetário não preenchido) para alinhar à UI futura.

## Decision log (spec)

| # | Data | Decisão | Justificativa | Alternativas rejeitadas |
|---|------|---------|---------------|-------------------------|
| D1 | 2026-12-10 | Rota `POST /templates/:templateId/generate` | Coleção REST já usada em Lote C; `templateId` explícito; origem 8080 | `POST /contracts/generate` (domínio mais puro, ver Solução 2) |
| D2 | 2026-12-10 | Substituir por **tag** SuperDoc = `merge_field.name` | ADR 0004, docs SuperDoc “fill template”, mitiga runs partidos | Replace por `snippet` livre com `query.match` (risco em cláusula travada) |
| D3 | 2026-12-10 | Rejeitar `provider` no JSON (`validation_error`) | CA01 mais testável que “ignorar” silenciosamente | Strip de `provider` sem erro |
| D4 | 2026-12-10 | Resposta de sucesso binária, sem JSON wrapper | Download direto; US 0018 | Resposta JSON com base64 (maior e duplicado) |

## Implementation plan

→ [`plan.md`](./plan.md) _(gerado após aprovação da spec e escolha da solução)_

---

## Solução 1: SuperDoc content controls por tag (recomendada)

### Descrição

Serviço `generate-docx-from-template.ts` no módulo `documents`: carrega template + merge fields, valida `values`, deriva `scope_amount_in_words`, abre blob no `@superdoc/sdk`, atualiza cada tag, exporta bytes. Rota em `routes/templates.ts` (ou `routes/generate.ts` montada sob `/templates`). Erro `empty_field` em `errors.ts`. Dependência injetável para spy na facade (padrão `AnalyzeUploadDeps`).

### Implementação (esboço)

**Monorepo `.` — `src/backend`**:

- `modules/documents/services/amount-in-words.ts` + `amount-in-words.test.ts`
- `modules/documents/services/generate-docx.ts` — pipeline SuperDoc + validação
- `modules/documents/services/load-template-for-generation.ts` — query SQLite
- `modules/documents/schemas/generate-body.ts` — Zod strict
- `modules/documents/routes/templates.ts` — `POST /:templateId/generate`
- `modules/documents/routes/templates.generate.test.ts` — HTTP + spy `analyzeDocumentFacade`
- `modules/documents/errors.ts` — `empty_field`
- `superdoc-runtime.ts` — helpers `withSuperDocDocumentFromBuffer` + save to buffer (extensão do padrão atual)
- Teste SuperDoc real: `generate-docx.superdoc.test.ts` excluído do mock em `vitest.config` ou `describe` com unmock

**Dados**: nenhuma migração.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | Alinhado ADR 0004 e CA03; mesma engine leitura/escrita; substitui todas as ocorrências por tag; testes de regressão claros |
| ❌ Contras | Exige DOCX com controls tagueados; spike nos fixtures; teste SuperDoc real mais lento (isolar arquivo) |

### Avaliação de risco

| Fator | Avaliação |
|---|---|
| Sistemas | `documents`, SQLite, SuperDoc SDK |
| Impacto produção | `BAIXO` — rota nova |
| Regressão | `MÉDIO` — alterar `templates.ts` e runtime SuperDoc |
| Migração | `NENHUMA` |

### Esforço estimado

`MÉDIO`

### Recomendação

`✅ RECOMENDADA` — única abordagem coerente com “mesmo engine SuperDoc” na nota da US e com o produto de content controls.

---

## Solução 2: Rota em `modules/contracts` + mesma engine SuperDoc

### Descrição

Igual à Solução 1 no pipeline SuperDoc e nas regras, mas expõe **`POST /contracts/generate`** (body inclui `templateId` + `values`) montado via `modules/contracts/index.ts` → `documentsRouter` ou `app.ts`. Separa o verbo de domínio “Contrato gerado” do CRUD de Template.

**Request alternativo**

```json
{
  "templateId": "uuid",
  "values": { "scope_amount": "$1.00" }
}
```

Mesmas respostas, mesmas regras de erro e sucesso binário.

### Implementação (esboço)

**Backend**:

- `modules/contracts/routes/generate.ts` — fino, delega a serviço compartilhado em `modules/documents/services/generate-docx.ts`
- `app.ts` ou `documentsRouter`: `app.use('/contracts', contractsRouter)`
- Testes espelhados em `contracts/generate.test.ts`

**Dados**: nenhuma.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | URL alinhada ao glossário “Contrato gerado”; pasta `contracts/` deixa de ser vazia |
| ❌ Contras | US 0017/0018 ainda falam em fluxo `/contracts/new` na UI mas API seria `/contracts/generate` (não `/contracts/new`); mais uma montagem em `app.ts` |

### Avaliação de risco

| Fator | Avaliação |
|---|---|
| Impacto | `BAIXO` |
| Regressão | `BAIXO` se serviço único compartilhado |
| Migração | `NENHUMA` |

### Esforço estimado

`MÉDIO` (ligeiramente acima pela nova superfície de roteamento)

### Recomendação

`⚠️ CONDICIONAL` — preferir se o humano quiser API de domínio “contracts” antes das US funcionais; caso contrário Solução 1 é mais simples para o cliente (`/templates/:id/generate` após escolha do card).

---

## Solução 3 (descartada neste lote): substituição por texto `snippet` com `query.match`

### Descrição

Para cada `merge_field`, localizar `snippet` armazenado no SQLite via `doc.query.match({ pattern })` e `doc.replace` em todas as stories.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | Não depende de content control tag no Word |
| ❌ Contras | `snippet` pode ser substring de cláusula travada; altera nota da US sobre runs; falso positivo em repetições legais |

### Recomendação

`❌ NÃO RECOMENDADA` — conflita com mitigação de runs e com risco jurídico de substituir trecho errado.