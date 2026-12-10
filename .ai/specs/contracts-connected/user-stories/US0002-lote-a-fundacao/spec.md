---
status: draft
us: "0002"
us_ids: ["0002", "0003", "0004"]
project: contracts-connected
---

# Spec: Lote A — SQLite, AI Demo e ferramentas de qualidade

> **US #0002, #0003, #0004** · Projeto: `contracts-connected` · Fontes:
> [US0002](../../../../backlog/US0002-sqlite-migrations/US0002-sqlite-migrations.md),
> [US0003](../../../../backlog/US0003-ai-service-demo-catalog/US0003-ai-service-demo-catalog.md),
> [US0004](../../../../backlog/US0004-quality-eslint-vitest/US0004-quality-eslint-vitest.md)

Complexidade **média** no conjunto: três frentes técnicas no mesmo monorepo, contratos HTTP internos, migrações SQLite e toolchain de qualidade. Duas soluções no fim do documento cobrem o lote inteiro.

Sem `design-spec.md`: lote técnico, sem CA visual nem refs de protótipo.

---

## Contexto compartilhado

A US 0001 entregou monorepo, container único, Express na `8080`, routers vazios de `documents` e `ai`, e volume `document-data`. O Lote A fecha a base de dados, o módulo de IA com Demo e catálogo, e os comandos `npm test`, `npm run lint` e `npm run build` exigidos por `project.mdc` e pelo QA.

Document e AI continuam módulos separados no código ([ADR 0001](../../../../product/adr/0001-dois-services-no-monorepo.md), [ADR 0007](../../../../product/adr/0007-um-express.md)). Não há porta `3001`, `3002`, nem `AI_SERVICE_URL`. O backlog da US 0003 e trechos de `architecture.md` ainda citam `127.0.0.1:3002` ou `localhost:3001`; **esta spec não edita o backlog**. O contrato válido é: mesma origem `http://localhost:8080`, rotas internas do módulo `ai` montadas no mesmo Express, e chamada entre módulos futura (US 0005) **in-process**, sem `fetch` entre portas.

## Problema

Sem migrações SQLite e guarda de `APP_ENV`, não há onde persistir Template (US 0007). Sem `DemoProvider`, catálogo e schema Zod, não há análise exercitável sem chave (US 0005 e fluxo F02). Sem ESLint, Prettier e Vitest nos scripts da raiz, os comandos de verificação de `project.mdc` falham antes do primeiro QA formal.

## Referências do produto

- PRD: F02–F03 dependem indiretamente deste lote; nenhuma tela de produto entra aqui.
- Protótipo: não aplicável (orientação do humano: lote técnico).
- System Design: não aplicável neste lote.
- Arquitetura: [Dados](../../../../product/architecture/architecture.md#dados), [Ambientes](../../../../product/architecture/architecture.md#ambientes), [Integrações externas](../../../../product/architecture/architecture.md#integrações-externas), [Segurança / Limite de contexto](../../../../product/architecture/architecture.md#limite-de-contexto), [Estratégia de testes](../../../../product/architecture/architecture.md#estratégia-de-testes), [Qualidade e CI](../../../../product/architecture/architecture.md#qualidade-e-ci). Trechos que mandam `3001`/`3002` ficam atrás do [ADR 0007](../../../../product/adr/0007-um-express.md); esta spec segue o ADR.
- ADRs: [0001](../../../../product/adr/0001-dois-services-no-monorepo.md) (fronteira de módulos), [0002](../../../../product/adr/0002-ia-nao-redige-clausula.md), [0003](../../../../product/adr/0003-chamada-unica-com-vercel-ai-sdk.md) (Vercel AI SDK, `Output.object`, `DemoProvider`, `maxRetries` 0), [0005](../../../../product/adr/0005-fronteira-do-prompt.md) (allow-list, teto de 8 mil caracteres), [0007](../../../../product/adr/0007-um-express.md).
- Orientação do humano: spec conjunta 0002+0003+0004; protótipo só se CA/refs exigirem; corrigir CAs da 0003 que citam `3002` para `8080` ou in-process conforme arquitetura aprovada.

## Estado atual do código

Pós-US 0001 no `main`:

| Área | Estado |
|---|---|
| Raiz | `package.json` com workspaces `src/frontend` e `src/backend`, scripts `build` e `start` apenas. Sem `test` nem `lint`. |
| Backend | Express 5 em `src/backend/app.ts` escuta `0.0.0.0:8080`, monta `documentsRouter` e `aiRouter` (vazios), `GET /health`, estático de `src/frontend/dist`. Sem `better-sqlite3`, `zod`, `ai`, ESLint, Vitest. |
| Frontend | Vue 3 + Vite placeholder (`App.vue`). Sem Tailwind, SuperDoc, `vue-tsc` no lint. |
| Docker | Compose publica só `8080`, `SQLITE_PATH=/data/app.sqlite`, volume `document-data`. |
| Fixtures | Pastas `docs/` e catálogo publicado **ainda não existem** no repositório; a implementação deve adicionar os três DOCX referidos no backlog e `published.json` (~24 campos) derivado do catálogo do desafio. |

## Goals (lote)

- [ ] Migrações SQLite sobem banco vazio em desenvolvimento com tabelas `template` e `merge_field` e tabela de versão, sem seed de Template.
- [ ] `APP_ENV=test` com caminho de banco de desenvolvimento impede a subida do processo.
- [ ] Testes usam SQLite em `/tmp`, isolado de `/data/app.sqlite`.
- [ ] Catálogo em `src/backend/modules/ai/catalog/published.json` carregado na subida; ~24 entradas.
- [ ] `DemoProvider` devolve objeto válido no schema Zod de Sugestões para os três DOCX de `docs/`, sem rede externa.
- [ ] Texto extraído acima de 8 mil caracteres e resposta fora do schema resultam em `provider_unavailable` na borda HTTP do módulo `ai`.
- [ ] `docker compose run --rm app npm run lint` sai `0`.
- [ ] `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` sai `0` com Vitest.
- [ ] `docker compose run --rm app npm run build` sai `0` incluindo checagem TypeScript do cliente (`vue-tsc` ou equivalente no script de lint/build).

## Non-Goals (lote)

- Rotas de produto do Document Service (análise, confirmar Template, listar, gerar DOCX): US 0005–0008.
- `GeminiProvider` e `GroqProvider` ao vivo: US 0009.
- Cliente Vue de produto, Tailwind, SuperDoc, select de provider: US 0006+.
- Integração Document→AI na rota de produto: US 0005 (facade in-process, sem porta).
- Playwright (US 0010) e GitHub Actions (US 0011).
- Seed automático de Template ou linhas iniciais no SQLite.
- Pipeline de antimalware ou sandbox de DOCX.

---

# US 0002 — SQLite, migrações e guarda de ambiente de teste

## Problema (0002)

O Document Service precisa abrir o SQLite com schema versionado e recusar configuração de teste que aponte para o volume de desenvolvimento.

## Requisitos funcionais (0002)

| ID | Requisito | Critérios de aceitação (BDD) — rastreio backlog |
|---|---|---|
| US0002-RF01 | Migrações na subida em desenvolvimento | **CA01** — **Given** container `app` com volume `document-data` e `SQLITE_PATH=/data/app.sqlite` **When** o processo sobe (módulo `documents` inicializa o banco) **Then** existe `/data/app.sqlite` com tabela de versão de migração **And** existem tabelas `template` e `merge_field` conforme [architecture.md#dados](../../../../product/architecture/architecture.md#dados) **And** não há Template semeado automaticamente. |
| US0002-RF02 | Suíte de testes com SQLite em `/tmp` | **CA02** — **Given** `APP_ENV=test` e `SQLITE_PATH=/tmp/suite-migrations.sqlite` **When** `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite-migrations.sqlite app npm test` (com filtro `--grep sqlite` ou suíte equivalente de migração) **Then** os testes passam (exit `0`) **And** o arquivo em `/tmp` é criado pela suíte **And** não reutiliza `/data/app.sqlite`. |
| US0002-RF03 | Guarda `APP_ENV=test` vs banco de dev | **CA03** — **Given** `APP_ENV=test` e `SQLITE_PATH=/data/app.sqlite` **When** o processo tenta iniciar **Then** encerra com erro explícito em stderr (mensagem que cite teste e caminho proibido) **And** exit code ≠ `0` **And** nenhuma escrita ocorre em `/data/app.sqlite` (arquivo inexistente ou mtime/tamanho inalterados se já existir). |
| US0002-RF04 | Fronteira do driver | **Given** o código do backend **When** se busca imports de `better-sqlite3` **Then** só o módulo `documents` (e código sob `modules/documents/`) abre o banco; `modules/ai` não importa o driver. |

## Requisitos não-funcionais (0002)

- Migrações **additives** neste lote; banco novo sobe vazio.
- Abertura do banco e migrações rodam **antes** do `listen` em `8080` ou em inicialização síncrona que falha o processo se migração falhar.
- Guarda de ambiente: se `APP_ENV=test` e `SQLITE_PATH` for caminho absoluto sob `/data/`, ou igual a `/data/app.sqlite`, recusar subida (alinhado a `project.mdc`).

## Contratos — SQLite e ambiente (0002)

### Variáveis de ambiente

| Variável | Uso neste lote |
|---|---|
| `SQLITE_PATH` | Caminho do arquivo SQLite. Desenvolvimento: `/data/app.sqlite`. Testes: `/tmp/*.sqlite`. |
| `APP_ENV` | Quando `test`, ativa guarda de caminho e comportamento da suíte. Ausente ou outro valor: runtime de desenvolvimento/produção local. |

### Tabela `schema_migration`

| Coluna | Tipo | Notas |
|---|---|---|
| `version` | `INTEGER` | PK, número ordinal da migração aplicada |
| `applied_at` | `TEXT` | ISO 8601 UTC |

### Tabela `template`

| Coluna | Tipo | Notas |
|---|---|---|
| `id` | `TEXT` | PK (UUID ou ULID em US futuras) |
| `title` | `TEXT` | NOT NULL; único entre Templates confirmados |
| `category` | `TEXT` | NULL permitido |
| `docx_blob` | `BLOB` | DOCX original |
| `confirmed_at` | `TEXT` | NOT NULL, ISO 8601 |

Índice ou constraint: `UNIQUE(title)`.

### Tabela `merge_field`

| Coluna | Tipo | Notas |
|---|---|---|
| `id` | `TEXT` | PK |
| `template_id` | `TEXT` | NOT NULL, FK → `template(id)` ON DELETE CASCADE |
| `name` | `TEXT` | NOT NULL |
| `description` | `TEXT` | NOT NULL |
| `snippet` | `TEXT` | Trecho no documento |
| `source_value` | `TEXT` | Valor lido na origem; NULL se ausente |
| `body_occurrences` | `INTEGER` | NOT NULL, default `0` |
| `header_occurrences` | `INTEGER` | NOT NULL, default `0` |
| `footer_occurrences` | `INTEGER` | NOT NULL, default `0` |
| `definition_source` | `TEXT` | NOT NULL; valores permitidos: `accepted_suggestion`, `additional_field` |

### Script de migração

- Arquivos SQL versionados sob `src/backend/modules/documents/db/migrations/` (nomenclatura `NNNN_<slug>.sql`, `NNNN` monotônico).
- Runner aplica pendentes em transação, registra `schema_migration`.
- `0001_initial.sql` (ou equivalente) cria as três tabelas acima.

## Cenários de teste (0002)

### Happy path

- [ ] **Given** banco inexistente em `SQLITE_PATH` **When** sobe o app **Then** migrações aplicadas e tabelas presentes.
- [ ] **Given** `APP_ENV=test` e path `/tmp/...` **When** testes de migração rodam **Then** exit `0`.

### Edge / failure

- [ ] **Given** migração com SQL inválido **When** sobe o app **Then** processo não escuta em `8080`.
- [ ] **Given** `APP_ENV=test` + `/data/app.sqlite` **When** inicia **Then** exit ≠ `0`, stderr legível.

## Testes exigidos (0002)

| Nível | O que cobre | RF |
|---|---|---|
| Integração (Vitest + SQLite `/tmp`) | Aplicar migrações, idempotência (segunda subida não reaplica), guarda de `APP_ENV` | RF01–RF03 |
| Estático / import | `ai` não importa `better-sqlite3` | RF04 |

---

# US 0003 — AI Service com DemoProvider e catálogo publicado

## Problema (0003)

O módulo `ai` precisa catálogo estático, schema Zod de Sugestões, `DemoProvider` e rotas de análise na mesma origem `8080`, exercitáveis com os três DOCX de `docs/` sem chave de API.

## Correção de CA do backlog (0003)

| CA backlog | Redação desta spec |
|---|---|
| CA02 — rota em `127.0.0.1:3002` | **When** `POST http://localhost:8080/internal/ai/analyze` (mesmo container/host que publica `8080`) com `provider: "demo"` e texto extraído do fixture |
| CA03 — rota em AI Service | **When** `POST http://localhost:8080/internal/ai/analyze` com texto > 8000 caracteres |
| Demais | Catálogo e validação Zod inalterados em intenção |

A rota `/internal/ai/*` é contrato deste lote para testes de borda e integração do módulo `ai`. A US 0005 chamará a **facade TypeScript** exportada pelo módulo `ai` (mesmo processo, sem `fetch`). O cliente Vue nunca consome `/internal/ai` no produto.

## Requisitos funcionais (0003)

| ID | Requisito | Critérios de aceitação (BDD) |
|---|---|---|
| US0003-RF01 | Catálogo publicado | **CA01** — **Given** `src/backend/modules/ai/catalog/published.json` **When** leio o arquivo **Then** lista ~24 Merge fields (nome + descrição por entrada) **And** na subida do processo o módulo `ai` carrega esse JSON em memória **And** não há tabela SQLite para catálogo. |
| US0003-RF02 | Demo válido por fixture | **CA02** (corrigido) — **Given** `docs/subcontract-gulfstream-mechanical.docx`, `docs/subcontract-summit-ridge-electric.docx`, `docs/subcontract-palmetto-drywall.docx` **When** para cada arquivo a suíte obtém texto extraído (helper de teste ou pipeline documentado) e envia `POST /internal/ai/analyze` com `provider: "demo"` **Then** HTTP `200` **And** corpo valida no schema Zod de Sugestões **And** nenhuma chamada de rede externa (sem `fetch` a Gemini/Groq; `DemoProvider` não usa SDK ao vivo). |
| US0003-RF03 | Teto de 8 mil caracteres | **CA03** (corrigido) — **Given** payload com `extractedText` de comprimento **8001** ou mais **When** `POST /internal/ai/analyze` **Then** HTTP `4xx` com `{ "error": { "code": "provider_unavailable", "message": "<inglês>" } }` **And** Gemini e Groq não são invocados (`maxRetries` 0; na suíte, providers ao vivo ausentes ou mockados). |
| US0003-RF04 | Schema inválido → falha de provider | **CA04** — **Given** teste unitário que injeta corpo inválido do “modelo” **When** o serviço de análise processa **Then** desfecho `provider_unavailable` **And** o módulo `ai` não grava DOCX nem abre SQLite. |
| US0003-RF05 | Fronteira de módulo | **Given** `modules/ai` **Then** não importa `better-sqlite3`, `superdoc` nem `modules/documents`. |
| US0003-RF06 | Allow-list de contexto (esboço) | Na análise com provider que usaria modelo (futuro), o contexto montado inclui instrução fixa, catálogo e texto extraído marcado como dado ([ADR 0005](../../../../product/adr/0005-fronteira-do-prompt.md)). Neste lote, teste unitário verifica que o builder de contexto não inclui ferramentas nem histórico. |

## Requisitos não-funcionais (0003)

- Pacote `ai` (Vercel AI SDK 7) e `zod` 4 só no backend; chaves só lidas quando provider ≠ `demo` (neste lote, providers ao vivo podem ser stubs que falham se chamados).
- `maxRetries: 0` em qualquer uso futuro de `generateText` no módulo.
- Mensagens de erro humanas em **inglês**, código estável em `error.code`.
- Teto exato: texto com comprimento **≤ 8000** aceito; **> 8000** recusado.

## Contratos — HTTP interno AI (0003)

Base: `http://localhost:8080`. Schema de erro alinhado à arquitetura: `{ "error": { "code": string, "message": string } }`.

### `POST /internal/ai/analyze`

Rota montada em `aiRouter`. Não é rota de produto; sem autenticação no MVP.

**Request**

```json
{
  "provider": "demo | gemini | groq",
  "extractedText": "string — texto já extraído do DOCX, não bytes do arquivo"
}
```

Validação Zod na borda: `provider` enum; `extractedText` string não vazia para `demo` nos testes de fixture.

**Response — sucesso (`200`)**

```json
{
  "suggestions": [
    {
      "snippet": "string",
      "name": "string",
      "description": "string",
      "uncertainName": false
    }
  ]
}
```

- `suggestions` pode ser lista vazia se o Demo/modelo assim retornar com schema válido ([ADR 0002](../../../../product/adr/0002-ia-nao-redige-clausula.md): lista vazia ≠ falha de provider).
- Campos em inglês no JSON; sem campo `type` de merge field.

**Respostas de erro**

| Código HTTP | Condição | Body |
|---|---|---|
| `400` | JSON inválido ou falha Zod no request | `{ "error": { "code": "validation_error", "message": "..." } }` |
| `422` | `provider` não suportado neste lote (ex.: `gemini` sem implementação) | `{ "error": { "code": "provider_unavailable", "message": "..." } }` |
| `422` | `extractedText` > 8000 caracteres | `{ "error": { "code": "provider_unavailable", "message": "..." } }` |
| `422` | Resposta do provider não valida no schema de saída | `{ "error": { "code": "provider_unavailable", "message": "..." } }` |

### Catálogo `published.json`

```json
{
  "fields": [
    { "name": "string", "description": "string" }
  ]
}
```

- Entre **22 e 24** entradas em `fields` (meta do desafio: ~24). Implementação alinha nomes ao catálogo do brief First contract.
- Carregado uma vez na inicialização do módulo `ai`; falha de leitura impede subida do processo (exit ≠ `0`).

### Facade in-process (contrato para US 0005)

Export público do módulo `ai` (ex.: `analyzeDocument(input)`), mesmos tipos de entrada/saída que a rota HTTP, para chamada sem rede. A rota HTTP delega à mesma função.

### Interface `AIProvider`

```typescript
// Esboço — implementação em TypeScript no módulo ai
type AnalyzeInput = {
  extractedText: string
  catalog: PublishedCatalog
}
type AnalyzeResult =
  | { ok: true; suggestions: Suggestion[] }
  | { ok: false; code: 'provider_unavailable' }
```

`DemoProvider` implementa sem variável de chave e sem rede.

## Cenários de teste (0003)

### Happy path

- [ ] Catálogo com contagem esperada de campos.
- [ ] Três fixtures DOCX → `200` + Zod ok no Demo.
- [ ] Texto com exatamente 8000 caracteres → `200` ou erro não é por teto.

### Failure

- [ ] 8001 caracteres → `provider_unavailable`.
- [ ] Provider stub retornando objeto inválido → `provider_unavailable`.
- [ ] `gemini`/`groq` sem implementação → `provider_unavailable` ou `422` conforme tabela.

## Testes exigidos (0003)

| Nível | O que cobre | RF |
|---|---|---|
| Unitário | Zod entrada/saída, teto 8000, DemoProvider, simulação CA04 | RF03, RF04, RF06 |
| Integração HTTP | `POST /internal/ai/analyze` via supertest no Express de teste | RF02, RF03 |
| Estático | Sem imports proibidos | RF05 |

Suíte **não** chama Gemini nem Groq ao vivo.

---

# US 0004 — Ferramentas de qualidade e scripts npm

## Problema (0004)

QA e delivery precisam dos três comandos de `project.mdc` funcionando dentro do container `app`.

## Requisitos funcionais (0004)

| ID | Requisito | Critérios de aceitação (BDD) |
|---|---|---|
| US0004-RF01 | Lint no container | **CA01** — **Given** imagem `app` buildada **When** `docker compose run --rm app npm run lint` **Then** exit `0`. |
| US0004-RF02 | Testes com Vitest | **CA02** — **Given** `APP_ENV=test` e `SQLITE_PATH=/tmp/suite.sqlite` **When** `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` **Then** exit `0` **And** runner é Vitest (config ou dependência explícita). |
| US0004-RF03 | Build monorepo | **CA03** — **Given** monorepo na raiz **When** `docker compose run --rm app npm run build` **Then** exit `0` **And** cliente Vue compila **And** checagem TypeScript do cliente roda no fluxo de lint (ex.: `vue-tsc --noEmit` no script `lint` do frontend ou da raiz). |
| US0004-RF04 | Prettier e lockfile | **Given** repositório **When** desenvolvedor formata **Then** Prettier configurado na raiz ou workspaces **And** `package-lock.json` commitado após `npm ci` na imagem. |
| US0004-RF05 | Lint inclui backend | Script `lint` da raiz executa ESLint (TypeScript) no backend e no frontend. |

## Requisitos não-funcionais (0004)

- Ferramentas instaladas como `devDependencies` nos workspaces ou na raiz; imagem US 0001 já mantém devDependencies para este fim.
- `npm test` na raiz orquestra workspaces (Vitest backend + frontend ou projeto único na raiz).
- Testes do lote não dependem de chaves `GOOGLE_GENERATIVE_AI_API_KEY` / `GROQ_API_KEY`.

## Contratos — scripts npm (0004)

| Script (raiz) | Comportamento | Exit `0` quando |
|---|---|---|
| `npm run lint` | ESLint + `vue-tsc --noEmit` (frontend) + Prettier check opcional (`prettier --check`) | Sem violações |
| `npm test` | Vitest; propaga `APP_ENV` e `SQLITE_PATH` do ambiente | Todos os testes passam |
| `npm run build` | `build` frontend + `tsc` backend | Artefatos gerados |

Paths e nomes exatos ficam no `plan.md` após aprovação; esta spec exige que os comandos de `project.mdc` funcionem sem argumentos extras.

## Cenários de teste (0004)

- [ ] Lint falha se introduzir erro TypeScript óbvio no Vue (prova manual ou teste de fumaça na implementação).
- [ ] `npm test` sem env de teste ainda pode rodar testes que não sobem servidor; testes que abrem SQLite usam `APP_ENV=test` e `/tmp`.

## Testes exigidos (0004)

| Nível | O que cobre | RF |
|---|---|---|
| Comando | Os três comandos Docker acima | RF01–RF03 |

---

## Dependências entre US do lote

```mermaid
flowchart LR
  US0001[US 0001 scaffold] --> US0002[US 0002 SQLite]
  US0001 --> US0003[US 0003 AI Demo]
  US0001 --> US0004[US 0004 quality]
  US0004 --> US0002
  US0004 --> US0003
```

Ordem de implementação recomendada: toolchain mínima (0004 parcial) → SQLite (0002) → AI (0003) → fechar lint/test/build (0004). Tudo no mesmo PR do lote.

## Dependências externas

- US 0001 merged.
- Fixtures `docs/*.docx` e conteúdo do catálogo (fonte: material do desafio; paths fixos no backlog).
- `better-sqlite3` compilado na imagem `node:22-bookworm`.

## Perguntas em aberto

- [ ] **bloqueante: não** — Formato exato de cada entrada em `published.json` (só `name`/`description` vs campos extras do `catalog.json` externo): a implementação copia o catálogo do brief; nomes devem ser estáveis para o Demo.
- [ ] **bloqueante: sim** — Os três arquivos `docs/subcontract-*.docx` ainda não estão no repositório. **Quem commita os fixtures na branch do lote?** Sem eles, US0003-RF02 não é verificável. Alternativa: copiar do diretório local do desafio ignorado em `.gitignore` (`.ai/references/first-contract-challenge-v2/`) para `docs/` na implementação.

## Decision Log (spec)

| # | Data | Decisão | Justificativa | Alternativas rejeitadas |
|---|------|---------|---------------|-------------------------|
| D1 | 2026-12-10 | Rotas do módulo `ai` em `POST /internal/ai/analyze` na `8080` | Corrige CA02/CA03 da US 0003; testes HTTP sem segunda porta; ADR 0007 | Manter `3002` do backlog; só testes unitários sem rota HTTP |
| D2 | 2026-12-10 | Análise recebe `extractedText`, não upload DOCX no módulo `ai` | ADR 0001: AI não usa SuperDoc; extração fica no Document (US 0005) | Upload multipart na rota interna |
| D3 | 2026-12-10 | Migrações SQL numeradas em `modules/documents/db/migrations/` | Rastreável, idempotente, padrão da arquitetura | Schema único sem versão; ORM com migração opaca |
| D4 | 2026-12-10 | `provider_unavailable` para teto 8000 e schema inválido | Alinhado a `architecture.md` e ADR 0002/0003 | Código novo `text_too_long` só no AI interno |
| D5 | 2026-12-10 | Facade in-process compartilhada com o handler HTTP | ADR 0007 para Document→AI na US 0005 | `fetch` para `localhost:8080` dentro do container |

## Implementation Plan

→ [`plan.md`](./plan.md) _(gerado após aprovação da spec e escolha da solução)_

---

## Solução 1: Monólito modular alinhado à US 0001 (recomendada)

### Descrição

Um processo Express na `8080`. O módulo `documents` abre SQLite, aplica migrações numeradas e exporta repositório vazio de domínio (sem rotas de produto). O módulo `ai` carrega `published.json`, expõe facade + `POST /internal/ai/analyze`, e implementa `DemoProvider` com Zod. A raiz ganha ESLint 9 (flat config), Prettier, Vitest com projetos backend/frontend, e scripts `lint`, `test`, `build`.

### Implementação (esboço)

**`.` (monorepo)**:
- `package.json` raiz: `lint`, `test`, `build` orquestrando workspaces.
- `eslint.config.js` (ou `.mjs`) na raiz; `prettier` + ignore.
- `vitest.config.ts` na raiz ou por workspace com workspace projects.
- Adicionar `docs/` com os três DOCX e README curto de proveniência.

**`src/backend`**:
- Dependências: `better-sqlite3`, `zod`, `ai`, tipos Vitest/supertest para testes.
- `modules/documents/db/`: connection singleton, `migrate.ts`, SQL em `migrations/`.
- `modules/documents/index.ts`: chama migrate + env guard antes de exportar router; ainda sem rotas de produto.
- `app.ts`: import side-effect ou `initDocuments()` antes `listen`.
- `modules/ai/catalog/published.json`, loader, schemas Zod, `DemoProvider`, `analyzeService`, rota `POST /internal/ai/analyze`.
- Testes: `*.test.ts` para migrações, guard, AI, HTTP interno.

**`src/frontend`**:
- Script `lint` com `vue-tsc --noEmit`; Vitest smoke opcional (ex.: import de `App.vue`).

**Dados**:
- Migração `0001_initial.sql` additive; sem seed.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | Uma imagem, um processo, ADR 0007 respeitado; testes de borda HTTP reais; US 0005 pluga na facade; comandos QA prontos. |
| ❌ Contras | `app.ts` ganha ordem de boot crítica; fixtures DOCX aumentam o repo; devDependencies permanecem na imagem. |

### Avaliação de risco

| Fator | Avaliação |
|---|---|
| Sistemas envolvidos | Monorepo, SQLite, módulo AI |
| Impacto em produção | `BAIXO` — base técnica, sem usuário final |
| Risco de regressão | `MÉDIO` — boot do Express e Docker healthcheck |
| Migração de dados | `NENHUMA` |

### Esforço estimado

`MÉDIO`

### Recomendação

`✅ RECOMENDADA`

**Justificativa**: Continua o desenho aprovado na US 0001, corrige portas do backlog sem segundo listener, e entrega os três comandos de verificação no mesmo container.

---

## Solução 2: AI sem rota HTTP persistente + migração monolítica

### Descrição

SQLite sobe com um único arquivo `schema.sql` reaplicado por hash de versão (sem pasta de migrações numeradas). O módulo `ai` exporta apenas facade TypeScript; testes de integração montam `aiRouter` ad hoc no Vitest sem registrar `/internal/ai` em `app.ts` de produção. Toolchain igual à Solução 1.

### Implementação (esboço)

- `documents/db/schema.sql` + tabela `schema_migration` com um registro de versão global.
- `ai`: `DemoProvider` e Zod; **sem** rota em `aiRouter` no processo principal.
- Testes CA02 usam supertest no router isolado, não `localhost:8080` end-to-end.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | Menos rotas “internas” expostas no servidor de desenvolvimento; migração única simples no curto prazo. |
| ❌ Contras | **Diverge do CA02 corrigido** (que pede chamada à rota do serviço na origem publicada); US 0005 precisaria registrar rotas depois ou só facade; migração monolítica piora evolução quando US 0007 alterar schema. |

### Avaliação de risco

| Fator | Avaliação |
|---|---|
| Sistemas envolvidos | Igual à Solução 1 |
| Impacto em produção | `BAIXO` |
| Risco de regressão | `MÉDIO` — drift entre teste do router isolado e app real |
| Migração de dados | `NENHUMA` |

### Esforço estimado

`MÉDIO`

### Recomendação

`❌ NÃO RECOMENDADA`

**Justificativa**: A Solução 2 enfraquece o contrato HTTP interno que esta spec adota para rastrear os CAs da US 0003 na mesma origem `8080` e complica a evolução do schema SQLite.