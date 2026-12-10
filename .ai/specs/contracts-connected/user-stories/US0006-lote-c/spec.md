---
status: draft
us: "0006"
us_ids: ["0006", "0007", "0009"]
project: contracts-connected
---

# Spec: Lote C — Vue/SuperDoc, persistência de Template e providers Gemini/Groq

> **US #0006, #0007, #0009** · Projeto: `contracts-connected` · Fontes:
> [US0006](../../../../backlog/US0006-frontend-vue-superdoc/US0006-frontend-vue-superdoc.md),
> [US0007](../../../../backlog/US0007-template-persist-remove/US0007-template-persist-remove.md),
> [US0009](../../../../backlog/US0009-gemini-groq-providers/US0009-gemini-groq-providers.md)

Complexidade **média** no conjunto: shell Vue com SuperDoc, três rotas novas de persistência, e dois providers ao vivo com suíte sem rede. Três blocos de solução no fim do documento cobrem as decisões que ainda dependem de escolha humana.

Visual da US 0006: [`design-spec.md`](./design-spec.md) e [`prototypes/`](./prototypes/).

---

## Contexto compartilhado

A US 0005 (mergeada na `main`) entrega `POST /templates/analyze` com `multipart` (`file` + `provider`), extração SuperDoc no Document Service, facade in-process para o AI e erros `{ "error": { "code", "message" } }` sem gravar `template`. O Lote C fecha a experiência inicial da Renee no navegador (Vue, Tailwind 4, SuperDoc no cliente, select de provider sempre visível), a persistência de Template confirmado (confirmar, listar até 100, remover com blob), e os providers **Gemini** e **Groq** no módulo `ai` com `maxRetries: 0` e falha `provider_unavailable` quando a chave falta.

Tudo consome **uma origem**: `http://localhost:8080`. Não há `VITE_DOCUMENT_API`, portas `3001`/`3002`, nem chamada do navegador a `/internal/ai/*` ([ADR 0007](../../../../product/adr/0007-um-express.md), [ADR 0008](../../../../product/adr/0008-rotas-internas-ai-e-facade.md), `project.mdc`).

## Problema

| US | Lacuna |
|---|---|
| 0006 | `src/frontend` é placeholder; sem Tailwind 4, SuperDoc, chrome do protótipo nem chamada relativa a `/templates/analyze`. |
| 0007 | Só existe `POST /templates/analyze`; não há confirmar, listar nem remover em SQLite com `docx_blob` e `merge_field`. |
| 0009 | `resolveProvider` só registra `demo`; `gemini`/`groq` retornam `provider_unavailable` na análise mesmo com DOCX válido. |

## Referências do produto

- PRD: F01–F02 (cadastro e análise), F05 (persistência — backend neste lote; UI de lista em US funcionais).
- Protótipo: [`.ai/product/prototype/index.html`](../../../../product/prototype/index.html) — `#/templates/new`, header com provider; decomposto em [`design-spec.md`](./design-spec.md).
- System Design: barra superior, modos, upload, tokens em [`system-design.md`](../../../../product/system-design/system-design.md).
- Arquitetura: [`architecture.md#dados`](../../../../product/architecture/architecture.md#dados), [`architecture.md#integrações-externas`](../../../../product/architecture/architecture.md#integrações-externas), schema de erro e limite de 100 templates.
- ADRs: [0001](../../../../product/adr/0001-dois-services-no-monorepo.md), [0003](../../../../product/adr/0003-chamada-unica-com-vercel-ai-sdk.md), [0004](../../../../product/adr/0004-superdoc-agpl-e-docx-engine.md), [0005](../../../../product/adr/0005-fronteira-do-prompt.md), [0007](../../../../product/adr/0007-um-express.md), [0008](../../../../product/adr/0008-rotas-internas-ai-e-facade.md).
- Orientação do humano para esta spec: desenvolvimento no **checkout principal do monorepo, sem worktree**; **UI o mais aderente possível ao protótipo**; **spec conjunta** (um `spec.md` com seções por US e RF rastreáveis); **não** gravar `plan.md` nesta etapa.

## Estado atual do código (`main` pós-US 0005)

| Área | O que existe | Lote C |
|---|---|---|
| `src/backend/app.ts` | Express `8080`, static `frontend/dist`, `/health` | Inalterado na montagem |
| `modules/documents` | Migrações `0001_initial.sql`, `POST /templates/analyze`, SuperDoc extração servidor, erros `file_unreadable` / `provider_unavailable` | Rotas confirmar/listar/remover + serviços SQLite |
| `modules/ai` | `DemoProvider`, `analyzeDocumentFacade`, `/internal/ai/analyze`, catálogo `published.json` | `GeminiProvider`, `GroqProvider`, registry |
| `src/frontend` | Vue 3 + Vite, `App.vue` placeholder, sem Tailwind/SuperDoc/router | Shell + upload + SuperDoc + analyze |
| Testes | Vitest: analyze HTTP, boundary AI/documents | Cobrir persistência, UI componente, providers mockados |

Pacote `ai` no lock atual está em série 4.x; o perfil do projeto declara Vercel AI SDK **7** — a implementação do Lote C alinha dependências ao `project.mdc` ao adicionar `@ai-sdk/google` e `@ai-sdk/groq`, sem alterar contratos HTTP.

## Goals (conjunto)

- [ ] Navegador em `http://localhost:8080` serve o cliente Vue construído; chamadas de produto usam paths relativos na mesma origem (sem env de API separada).
- [ ] US 0006: SuperDoc exibe DOCX escolhido na UI; select Gemini/Groq/Demo permanece visível; análise usa o provider selecionado no corpo de `/templates/analyze`.
- [ ] US 0007: Confirmar grava `template` + `merge_field` + blob; título único; listagem ≤ 100; remover apaga linhas e blob; erros `title_taken` e `no_accepted_field`.
- [ ] US 0009: Com chaves no container, análise via Document com `gemini` ou `groq` retorna JSON válido; sem chave, `provider_unavailable`; `maxRetries: 0`; suíte CI sem rede externa.

## Non-Goals (conjunto)

- Revisão sim/não campo a campo, resumo, Campo adicional, confirmação na UI (US 0014, 0015, 0016).
- Geração de contrato e merge DOCX (US 0008).
- Playwright E2E de jornada completa (US 0010).
- CORS, autenticação, fila ou orçamento em dólar.
- Título duplicado na **análise** (validação na confirmação e, opcionalmente, aviso só na UI — US funcionais).
- Implementar rodapé "Preview only" do HTML de protótipo.

---

# US 0006 — Cliente Vue, Tailwind e SuperDoc

## Problema (0006)

A Renee precisa ver o Word como no protótipo e escolher Demo/Gemini/Groq antes das US funcionais de revisão. O backend já analisa DOCX; falta o cliente.

## Correção de CA do backlog (0006)

| CA backlog | Redação desta spec |
|---|---|
| CA01 — `VITE_DOCUMENT_API` → `3001` | **Given** `docker compose up -d` **When** abro `http://localhost:8080` **Then** HTML do build Vue (não só "The service is running") **And** o cliente não lê `VITE_DOCUMENT_API` nem outra base URL de Document; `fetch`/XHR usam paths relativos (`/templates/analyze`, etc.). |
| CA04 — `localhost:3001` e não `3002` | **When** disparo análise na tela inicial **Then** `POST /templates/analyze` na **mesma origem** `8080` com `provider` do select **And** nenhuma requisição a host/porta diferentes para IA. |

## Requisitos funcionais (0006)

| ID | Requisito | Critérios de aceitação (BDD) |
|---|---|---|
| US0006-RF01 | App na origem única | **Given** container `app` com frontend buildado **When** `GET http://localhost:8080/` **Then** status `200` **And** resposta é `index.html` do Vite **And** `npm run build` na raiz não injeta URL absoluta de API document (sem `VITE_DOCUMENT_API` obrigatório). |
| US0006-RF02 | SuperDoc com DOCX de `docs/` | **Given** a tela de configurar template (`#/templates/new` ou equivalente) carregada **When** seleciono na UI um dos arquivos `docs/subcontract-*.docx` **Then** o SuperDoc renderiza conteúdo legível na área de inspeção (`DocumentPreview`) **And** textos de interface visíveis estão em **inglês** (labels, botões, erros). |
| US0006-RF03 | Select de provider persistente | **Given** a tela de upload ou qualquer rota do escopo desta US no cliente **When** inspeciono o DOM (teste de componente ou E2E unitário Vue) **Then** existem opções `gemini`, `groq`, `demo` no select do header **And** o controle permanece visível sem ser passo do wizard (não é "etapa 2 de 4"). |
| US0006-RF04 | Análise com provider do corpo | **Given** DOCX carregado no cliente e provider `demo` selecionado **When** aciono "Read my document" **Then** o cliente envia `POST /templates/analyze` com `multipart/form-data`, campos `file` e `provider=demo` **And** em sucesso recebo JSON com `suggestions` **And** não há request para `/internal/ai/*` nem outro host. |
| US0006-RF04b | Falha de análise na UI | **Given** backend retorna `422` com `provider_unavailable` **When** a ação de leitura termina **Then** a UI mostra mensagem em inglês alinhada ao protótipo (título/categoria/arquivo preservados nos campos) **And** não navega para fluxo de revisão. |
| US0006-RF05 | Aderência visual | **Given** [`design-spec.md`](./design-spec.md) e screenshot em `prototypes/us0006-template-upload.png` **When** comparo a tela de upload **Then** header, modos, cartão, campos e botão primário correspondem às regiões descritas (tolerância pequena de Tailwind vs protótipo CDN). |

## Requisitos não-funcionais (0006)

- **Stack**: Vue 3, TypeScript 5, Tailwind CSS 4, SuperDoc 2.x no cliente ([ADR 0004](../../../../product/adr/0004-superdoc-agpl-e-docx-engine.md)).
- **Segurança**: Bundle do frontend não importa `@ai-sdk/*`, não embute chaves; provider é apenas rótulo enviado ao Document.
- **Licença**: Dependência SuperDoc no cliente com mesma versão major do ecossistema já usada no backend (2.x).

## Testes exigidos (0006)

| Nível | O que cobre | RF |
|---|---|---|
| Unitário / componente (Vitest + Vue Test Utils ou mount leve) | Presença do select; opções gemini/groq/demo | RF03 |
| Integração cliente (mock `fetch`) | `POST /templates/analyze` com FormData e provider | RF04 |
| Manual / QA browser | SuperDoc render com fixture `docs/` | RF02 |

---

# US 0007 — Confirmar, listar e remover Template

## Problema (0007)

Sem rotas de persistência, F05 e as US funcionais de confirmação não têm backend. O schema SQLite já existe; faltam handlers e regras `title_taken` / `no_accepted_field`.

## Requisitos funcionais (0007)

| ID | Requisito | Critérios de aceitação (BDD) |
|---|---|---|
| US0007-RF01 | Confirmar persiste | **Given** payload de confirmação válido com ao menos um merge field `definition_source: accepted_suggestion` e DOCX ≤ 2 MB **When** `POST http://localhost:8080/templates` (ver contratos) **Then** HTTP `201` **And** corpo inclui `id` do template **And** existem linhas em `template` e `merge_field` no SQLite da suíte (`APP_ENV=test`, `/tmp/*.sqlite`) **And** `docx_blob` não é nulo. |
| US0007-RF02 | Título duplicado | **Given** template confirmado com título `Alpha` **When** `POST /templates` com título `Alpha` **Then** HTTP `422` **And** `error.code` = `title_taken` **And** `error.message` em inglês legível **And** contagem de templates inalterada. |
| US0007-RF03 | Listagem limitada | **Given** mais de 100 templates inseridos por teste em SQLite `/tmp` **When** `GET /templates` **Then** HTTP `200` **And** array `templates` tem comprimento ≤ 100 **And** ordenação documentada: `confirmed_at` descendente (mais recente primeiro). |
| US0007-RF04 | Remoção | **Given** template confirmado com `id` conhecido **When** `DELETE /templates/{id}` **Then** HTTP `204` **And** não restam linhas desse `id` em `template` nem `merge_field` associados **And** blob removido com a linha. |
| US0007-RF04b | Remover inexistente | **When** `DELETE /templates/{id-desconhecido}` **Then** HTTP `404` **And** `error.code` = `not_found`. |
| US0007-RF05 | Sem campo aceito | **Given** payload com zero fields `accepted_suggestion` (e zero `additional_field` se enviados) **When** `POST /templates` **Then** HTTP `422` **And** `error.code` = `no_accepted_field` **And** nenhuma linha nova em `template`. |
| US0007-RF06 | Análise não grava | **Given** qualquer falha ou sucesso em `POST /templates/analyze` **When** não chamei confirmar **Then** contagem em `template` permanece a mesma (regressão US 0005). |

## Requisitos não-funcionais (0007)

- Transação SQLite: insert template + merge_fields atômico; rollback em `title_taken` ou validação.
- IDs: UUID v4 ou ULID em string (consistente em todo insert).
- `confirmed_at`: ISO 8601 UTC.
- Upload DOCX na confirmação: mesmo teto **2 MB** que análise; acima → `file_unreadable`.

## Testes exigidos (0007)

| Nível | O que cobre | RF |
|---|---|---|
| Unitário | Validação "ao menos um accepted_suggestion"; normalização título | RF05 |
| Integração HTTP + SQLite `/tmp` | Confirmar, duplicar título, listar 101→100, DELETE | RF01–RF04b |

---

# US 0009 — Providers Gemini e Groq

## Problema (0009)

Análise com `provider=gemini|groq` falha hoje porque o registry só expõe `demo`. É preciso implementação ao vivo opt-in por chave, sem quebrar a suíte.

## Requisitos funcionais (0009)

| ID | Requisito | Critérios de aceitação (BDD) |
|---|---|---|
| US0009-RF01 | Providers na mesma rota de produto | **Given** `GOOGLE_GENERATIVE_AI_API_KEY` não vazia no ambiente do container **And** DOCX pequeno de `docs/` **When** `POST /templates/analyze` com `provider=gemini` **Then** HTTP `200` **And** corpo valida em `suggestionsOutputSchema` **And** teste manual equivalente com `GROQ_API_KEY` e `provider=groq` retorna `200` quando a chave está presente. |
| US0009-RF02 | Chave ausente | **Given** variável de chave vazia/ausente para o provider escolhido **When** `POST /templates/analyze` com esse `provider` e DOCX válido **Then** HTTP `422` **And** `error.code` = `provider_unavailable` **And** `SELECT COUNT(*) FROM template` inalterado. |
| US0009-RF03 | maxRetries zero | **Given** teste unitário com mock de `generateText` do SDK **When** `GeminiProvider` ou `GroqProvider` analisa **Then** chamada inclui `maxRetries: 0` **And** não há tentativa automática de fallback entre Gemini e Groq. |
| US0009-RF04 | Suíte sem rede | **Given** `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` **When** a suíte padrão roda **Then** nenhum teste chama Google ou Groq na internet **And** providers ao vivo ficam em testes manuais ou arquivo `*.live.test.ts` excluído do `vitest run` padrão. |
| US0009-RF05 | Fronteira de segredos | **Given** código em `modules/ai/providers/gemini.ts` e `groq.ts` **Then** chaves lidas só de `process.env` nesses módulos **And** `modules/documents` continua sem importar SDKs Google/Groq. |

## Requisitos não-funcionais (0009)

- Modelos padrão: `GEMINI_MODEL` default `gemini-2.5-flash`; `GROQ_MODEL` default `llama-3.3-70b-versatile`.
- Saída estruturada via `generateText` + schema Zod (`Output.object` ou equivalente do SDK alinhado ao `project.mdc`).
- Contexto: reutilizar `buildAnalysisContext`; allow-list [ADR 0005](../../../../product/adr/0005-fronteira-do-prompt.md).
- Falha de parse/schema do modelo → `provider_unavailable` (mesmo padrão do Demo).

## Testes exigidos (0009)

| Nível | O que cobre | RF |
|---|---|---|
| Unitário (mock SDK) | `maxRetries`, chave ausente, schema inválido | RF02, RF03 |
| Integração HTTP (mock registry ou mock generateText) | `POST /templates/analyze` gemini/groq sem rede | RF04 |
| Manual | Chaves reais no container de desenvolvimento | RF01 |

---

## Contratos (HTTP produto)

Base: `http://localhost:8080`. Erro padrão: `{ "error": { "code": string, "message": string } }` com `message` em inglês.

### `POST /templates/analyze` (existente — US 0005)

Sem mudança de contrato neste lote, exceto que `provider=gemini|groq` pode retornar `200` quando US 0009 estiver implementada e chave presente. Ver [spec US 0005](../US0005-document-analyze-api/spec.md).

### `POST /templates`

Confirma Template após revisão (neste lote consumido por testes HTTP; UI na US 0015).

**Request** — `multipart/form-data`:

| Campo | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `file` | arquivo | sim | DOCX original, ≤ 2 MB |
| `title` | string | sim | Título único entre confirmados |
| `category` | string | não | Categoria opcional |
| `mergeFields` | string (JSON) | sim | Array de objetos abaixo |

Objeto de merge field:

```json
{
  "name": "string",
  "description": "string",
  "snippet": "string",
  "sourceValue": "string | null",
  "bodyOccurrences": 0,
  "headerOccurrences": 0,
  "footerOccurrences": 0,
  "definitionSource": "accepted_suggestion | additional_field"
}
```

Regra: ao menos um item com `definitionSource: "accepted_suggestion"` ou HTTP `422` / `no_accepted_field`.

**Response — sucesso (`201`)**

```json
{
  "id": "string",
  "title": "string",
  "category": "string | null",
  "confirmedAt": "string (ISO 8601)",
  "mergeFieldCount": 0
}
```

**Erros**

| HTTP | `code` | Condição |
|---|---|---|
| `422` | `title_taken` | `UNIQUE(title)` violado |
| `422` | `no_accepted_field` | Array sem accepted_suggestion |
| `422` | `file_unreadable` | Arquivo ausente, > 2 MB, DOCX ilegível |
| `422` | `validation_error` | JSON `mergeFields` inválido (opcional; pode mapear para `no_accepted_field` se vazio) |

### `GET /templates`

Lista templates confirmados.

**Response (`200`)**

```json
{
  "templates": [
    {
      "id": "string",
      "title": "string",
      "category": "string | null",
      "confirmedAt": "string",
      "mergeFieldCount": 0
    }
  ]
}
```

- Máximo **100** itens; excedentes omitidos (não paginados neste MVP).
- Ordenação: `confirmed_at DESC`.

### `DELETE /templates/:id`

**Sucesso**: `204` sem corpo.

**Erro**

| HTTP | `code` |
|---|---|
| `404` | `not_found` |

### Cliente Vue (US 0006)

| Ação | Método | Path | Notas |
|---|---|---|---|
| Analisar | `POST` | `/templates/analyze` | `FormData`: `file`, `provider` do select |
| Confirmar | `POST` | `/templates` | Fora do escopo de UI neste lote; contrato para US 0007 |

Proibido no cliente: `/internal/ai/*`, hosts `3001`/`3002`, headers com chaves de API.

---

## Cenários de teste (resumo)

### Happy path

- [ ] US0006-RF01 + RF02 + RF04 com `demo` e fixture `docs/`
- [ ] US0007-RF01 confirmar + GET lista contém item + DELETE remove
- [ ] US0009-RF01 manual com chaves no docker de dev

### Edge / failure

- [ ] US0007-RF02 título duplicado; RF03 com 101 templates; RF05 sem accepted
- [ ] US0009-RF02 gemini sem `GOOGLE_GENERATIVE_AI_API_KEY`
- [ ] US0006-RF04b erro provider na UI

### Regressão

- [ ] US0007-RF06 analyze não persiste; `modules/ai/boundary.test.ts` e `documents/boundary.test.ts` verdes

## Dependências

- US 0002 — schema SQLite
- US 0005 — `POST /templates/analyze`
- US 0003 — schemas de sugestões, DemoProvider
- ADR 0007, 0008 — origem e facade
- Fixtures `docs/subcontract-*.docx`

## Perguntas em aberto

- [ ] **bloqueante: não** — Provider padrão no select: esta spec adota **Demo** selecionado (como protótipo). Trocar default para Gemini é ajuste de uma linha no plano.
- [ ] **bloqueante: não** — Path de confirmação `POST /templates` vs `POST /templates/confirm`: adotado `POST /templates` por alinhar a `GET`/`DELETE` na mesma coleção; renomear antes do plano se o humano preferir verbo explícito.

## Decision log (spec)

| # | Data | Decisão | Justificativa | Alternativas rejeitadas |
|---|------|---------|---------------|-------------------------|
| D1 | 2026-12-10 | Critérios 0006 usam origem **8080** sem `VITE_DOCUMENT_API` | ADR 0007/0008, demanda humana | Portas 3001/3002 do backlog |
| D2 | 2026-12-10 | Lote C não implementa UI de confirmação/lista/remoção | US 0006/0007/0009 técnicas; F04/F05 na UI em US 0015/0016 | Entregar resumo/ready no Vue agora |
| D3 | 2026-12-10 | Confirmação via `multipart` com DOCX + JSON `mergeFields` | Testável sem sessão servidor; compatível com US 0015 enviando estado completo | Só session `analysisId` sem reenviar blob |
| D4 | 2026-12-10 | SuperDoc no cliente na tela de upload após seleção | CA02 US 0006; design-spec registra variação vs protótipo estático | Adiar preview para rota de revisão |

## Implementation plan

→ [`plan.md`](./plan.md) _(gerado após aprovação da spec e escolha da solução)_

---

## Solução 1: Fatia vertical — upload + analyze + persistência stateless (recomendada)

### Descrição

**US 0006**: Vue com `vue-router` mínimo (`#/templates/new` como rota inicial), layout copiando protótipo (header, modos, upload), Tailwind 4 com variáveis de `prototype/styles.css`, SuperDoc em `DocumentPreview` ao selecionar arquivo, botão "Read my document" chama `/templates/analyze`. Modo "Create a subcontract" desabilitado ou stub.

**US 0007**: `POST /templates` multipart (contrato acima), serviço `confirm-template.ts` com transação SQLite, `GET /templates`, `DELETE /templates/:id`. Sem tabela de rascunho.

**US 0009**: `GeminiProvider` / `GroqProvider` com `generateText`, registry atualizado, testes com mock do SDK.

### Implementação (esboço)

**Monorepo `.` — `src/frontend`**:

- `src/styles/tokens.css` (port de variáveis do protótipo)
- `src/components/AppHeader.vue`, `ModeTabs.vue`, `TemplateUploadView.vue`, `DocumentPreview.vue`
- `src/api/templates.ts` (`analyzeTemplate(file, provider)`)
- `App.vue` + `router.ts`; dependências: `vue-router`, `tailwindcss@4`, `@superdoc/sdk` ou `superdoc` conforme bundle Vite
- Testes: mount do header (RF03); mock fetch (RF04)

**Monorepo `.` — `src/backend`**:

- `modules/documents/routes/templates.ts`: registrar GET, POST collection, DELETE
- `modules/documents/services/confirm-template.ts`, `list-templates.ts`, `delete-template.ts`
- `modules/documents/schemas/confirm-multipart.ts`
- `modules/ai/providers/gemini.ts`, `groq.ts`; `registry.ts`; testes mock SDK
- `package.json`: `@ai-sdk/google`, `@ai-sdk/groq`, alinhar `ai` ao 7.x se necessário

**Dados**: nenhuma migração nova (schema 0001 suficiente).

### Tradeoffs

| | |
|---|---|
| ✅ Prós | Entrega CAs do Lote C sem simular revisão; confirmação testável e alinhada à US 0015; menor superfície de estado servidor |
| ❌ Contras | UI ainda não mostra fluxo pós-análise; reenvio do DOCX na confirmação duplica bytes (aceitável ≤ 2 MB) |

### Avaliação de risco

| Fator | Avaliação |
|---|---|
| Sistemas | frontend, documents, ai, SQLite |
| Impacto produção | `BAIXO` — rotas novas + static |
| Regressão | `MÉDIO` — providers ao vivo; mitigar com mocks |
| Migração | `NENHUMA` |

### Esforço estimado

`MÉDIO`

### Recomendação

`✅ RECOMENDADA` — equilibra aderência ao protótipo, escopo técnico e preparação das US funcionais.

---

## Solução 2: Shell completo do protótipo + sessão de análise no servidor

### Descrição

**US 0006**: Mesmo stack, porém **todas** as rotas do protótipo existem com placeholders (analysis/review/summary/ready) para pixel-match do chrome; apenas upload e analysis chamam backend real.

**US 0007**: Após `POST /templates/analyze` bem-sucedido, servidor guarda blob + sugestões em tabela `analysis_staging` (nova migração `0002`) com `analysisId` TTL; `POST /templates/confirm` recebe `analysisId`, título, categoria e decisões de merge fields **sem** reenviar o arquivo.

**US 0009**: Igual à Solução 1.

### Implementação (esboço)

**Frontend**: rotas stub para 5 telas; mais componentes espelhando `app.js`.

**Backend**: migração `analysis_staging`; analyze retorna `{ analysisId, suggestions }`; confirm referencia id.

**Dados**: `ADDITIVE` — tabela staging + job de limpeza TTL opcional.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | Menos bytes na confirmação; `analysisId` liga analyze→confirm; shell visual mais próximo do protótipo multi-tela |
| ❌ Contras | Migração e expiração; risco de orphan blobs; **mais escopo** que o Lote C técnico exige; stubs de revisão confundem QA desta US |

### Avaliação de risco

| Fator | Avaliação |
|---|---|
| Impacto | `MÉDIO` — estado temporário em disco |
| Regressão | `MÉDIO` |
| Migração | `ADDITIVE` |

### Esforço estimado

`ALTO`

### Recomendação

`❌ NÃO RECOMENDADA` para este lote — sessão pode voltar na US 0015 se reenvio do DOCX na confirmação for problema real.

---

## Solução 3: Frontend mínimo sem router + providers só via env guard

### Descrição

**US 0006**: Tudo em `App.vue` (sem `vue-router`), só header + upload + SuperDoc — menos fiel ao protótipo de modos/etapas.

**US 0007**: Igual Solução 1.

**US 0009**: Registry registra Gemini/Groq apenas quando chave existe **no boot**; sem chave, provider nem aparece no código path (ainda retorna `provider_unavailable` se forçado no request).

### Tradeoffs

| | |
|---|---|
| ✅ Prós | Menor código Vue inicial |
| ❌ Contras | Quebra RF05/design-spec (modos e step counter); dívida antes das US funcionais com hash routing |

### Esforço estimado

`BAIXO` (frontend), `MÉDIO` (resto)

### Recomendação

`❌ NÃO RECOMENDADA` — contradiz orientação humana de aderência ao protótipo.