---
status: implemented
us: "0019"
project: contracts-connected
---

# Spec: Refactor do backend em camadas com orientação a objetos

> **US #0019** · Projeto: `contracts-connected` · Fonte: [`.ai/backlog/US0019-backend-layered-refactor/US0019-backend-layered-refactor.md`](../../../../backlog/US0019-backend-layered-refactor/US0019-backend-layered-refactor.md)

---

## Contexto

O backend já entrega o contrato que o cliente consome: Templates, análise, sugestão de nome, geração do Contrato gerado e as rotas internas de teste da IA. A regra está em funções que devolvem `{ ok, status, body }`, o SQL abre um singleton `getDb()` dentro do caso de uso, e o erro HTTP é escrito no handler da rota.

A US pede o miolo em camadas, sem regra nova de produto: controller fino, service, repository, portas e erro de domínio, com injeção no construtor. O plano aceito em 2026-12-10 (`.ai/product/architecture/backend-layered-refactor.md`) é restrição desta spec. ADR 0001, ADR 0007 e ADR 0008 não se reabrem.

Complexidade: **complexa**. O refactor atravessa os dois módulos, a suíte HTTP inteira e o mock global do SuperDoc. Há três soluções. O estado final e a ordem das fatias não são escolha.

## Problema

Cada rota escolhe status, repete o JSON de erro e chama função que abre o SQLite. Trocar uma regra exige achar o ternário `outcome.ok` e o `res.status()`. O teste mora ao lado do código de produção e o `tsconfig` não exclui um diretório único de teste.

## Referências do produto

- PRD: fora do escopo funcional. Esta US não entrega F01–F07.
- Protótipo: nenhum. Sem `design-spec.md` e sem `prototypes/`.
- System Design: não se aplica. Não há tela.
- Arquitetura: [Padrões de desenvolvimento](../../../../product/architecture/architecture.md) e [plano aceito](../../../../product/architecture/backend-layered-refactor.md). `architecture.md` não é reescrito. Onde ele ainda fala em porta 3002 ou em layout “orientativo”, valem o ADR 0007, o ADR 0008 e o plano aceito.
- ADRs: [0001](../../../../product/adr/0001-dois-services-no-monorepo.md) (módulos separados), [0007](../../../../product/adr/0007-um-express.md) (um Express na 8080), [0008](../../../../product/adr/0008-rotas-internas-ai-e-facade.md) (rota interna de teste; documentos importam `modules/ai/index.ts`, sem `fetch` e sem `AI_SERVICE_URL`). Também permanecem 0002, 0003, 0004, 0005 e 0006.
- Glossário: Template, Merge field, Título, Sugestão, Campo adicional, Contrato gerado, Valor por extenso.
- Orientação do humano para esta spec: nenhuma além de abrir a US. Dependências 0008 e 0012–0018 estão fechadas pelo merge do PR #5 (`76fa5e09b40eee99599c2a26f4b6ce824d9bdb84`).

## Estado atual do código

Checkout lido: `fix/0017-gemini-preview-highlight` (main mais commits posteriores). Sem troca de branch.

Um Express em `src/backend/app.ts` escuta `0.0.0.0:8080`, monta `documentsRouter` e `aiRouter`, responde `GET /health` e serve o estático ou o proxy do Vite. Não há error handler global. `bootstrapServices()` chama `initDocuments()` (guard de ambiente + migrations) e `initAi()` (catálogo `published.json`). O shutdown fecha o servidor HTTP e não fecha o SQLite. `ensureSuperDocReady()` corre no callback de `listen` e não entra no health.

Documentos (`modules/documents/`): rotas com handler inline em `routes/templates.ts`; services em função (`confirm-template`, `list-templates`, `get-template-detail`, `get-template-docx`, `delete-template`, `generate-docx`, `analyze-upload`, `suggest-snippet`); SQL via `getDb()`; erros como fábricas em `errors.ts` que devolvem o JSON, não uma classe. `analyze-upload.ts` reescreve `validation_error` vindo da facade de IA como `provider_unavailable`. `load-template-for-generation.ts` lê blob e merge fields juntos; o download usa essa função. Confirmar rejeita buffer vazio e buffer acima de 2 MB; não olha o magic `PK`. `noAcceptedFieldError` não tem caller. `mergeFields: []` responde `validation_error`. Nomes de Merge field repetidos são gravados (não há `UNIQUE` em `merge_field.name`).

IA (`modules/ai/`): `analyze.ts` e `suggest-field.ts` são funções que devolvem `status` 400 ou 422. `registry.ts` é um `switch`. `index.ts` exporta `analyzeDocumentFacade` e `suggestFieldFacade`. `contextHasNoToolsOrHistory` só sustenta um assert em `builder.test.ts`. Providers `GeminiProvider`, `GroqProvider` e `DemoProvider` implementam `AIProvider` com `analyze` e `suggestField`.

Persistência: `modules/documents/db/` (`connection.ts` singleton, `env-guard.ts`, `migrate.ts`, `migrations/0001_initial.sql`). `APP_ENV=test` com caminho em `/data` faz `process.exit(1)`. `better-sqlite3` é importado em `connection.ts`. O build copia as migrations de `modules/documents/db/migrations` para `dist/`.

Testes: 28 arquivos `*.test.ts` ao lado do código, helpers em `src/backend/test/` e `modules/documents/test-helpers/`. `vitest.config.ts` usa `setupFiles: src/backend/test/setup-mocks.ts`, inclui `src/backend/**/*.test.ts` e exclui `**/*.superdoc.test.ts`. `generate-docx.superdoc.test.ts` só entra em `vitest.superdoc.config.ts`. `tsconfig.json` inclui `express.d.ts` (stub local de tipos), `types: ["node"]`, e exclui `**/*.test.ts` e `test/**`, não `**/__test__/**`. `setup-mocks.ts` faz `vi.mock('@superdoc/sdk')` e mocka `withSuperDocTextFromBuffer` e `withSuperDocDocumentFromBuffer`.

`modules/contracts/` guarda a geração do DOCX. O cadastro do template continua em `modules/documents/`.

O que o cliente envia, e que o corpo não muda: `multipart/form-data` em `POST /templates/analyze` e `POST /templates` (campo de arquivo `file`); `application/json` `{ snippet, provider }` em `POST /templates/suggest-field`; `application/json` `{ values }` sem `provider` em `POST /contracts/:templateId`. O caminho da geração deixa de ser `POST /contracts/:templateId`. O CA14 escreve “multipart” também na sugestão. A sugestão continua JSON. Vale o corpo que o cliente já envia.

## Goals

- [ ] A suíte `npm test` de `project.mdc` termina com sucesso, com todo `*.test.ts` em `src/backend/__test__/`, e o build não emite arquivo de `__test__`.
- [ ] Controller não contém SQL e não escolhe status de regra. Service lança erro de `shared/errors.ts` e não devolve status HTTP. Repository é o único SQL de `template` e `merge_field`.
- [ ] `DocxEngine` e `Analysis` entram pelo construtor, via factory tipada. Não há container de injeção por string.
- [ ] O navegador continua nos mesmos métodos, codes de sucesso e corpos. A geração passa a `POST /contracts/:templateId`, com o mesmo corpo, e segue sem `provider`. `/internal/*` segue fora do contrato do navegador.
- [ ] O JSON de erro de regra continua `{ "error": { "code", "message" } }`, com `message` humana, sem stack. Sucesso não vira `{ "status", "data" }`.
- [ ] `POST /templates` não grava linha quando o arquivo é vazio, passa de 2 MB ou não começa com os bytes `PK`.
- [ ] `POST /templates/analyze` não reescreve `validation_error` da porta `Analysis` como `provider_unavailable`.
- [ ] Lint, build e a suíte no SQLite de `/tmp` passam. A suíte não abre `/data/app.sqlite` nem o volume `document-data`.

## Non-Goals

- Login, papéis, Redis, Postgres, Mongo, cache e rate limit.
- Trocar o JSON de sucesso para `{ status, data }`.
- Fila do SuperDoc, índice novo em `merge_field.template_id` e `WAL`.
- Mudança de frontend, de payload ou de rota. Nenhum arquivo em `src/frontend/` muda por esta US.
- Fastify, JWT e container de injeção por string.
- US funcional e cobertura nova de PRD (F01–F07).
- Dockerfile, `docker-compose.yml`, reescrita de `architecture.md`, mudança de status de ADR e preenchimento de `project.mdc`.
- Pacote novo. `@types/express` já está nas devDependencies.
- Emitir `no_accepted_field` em algum request. `POST /templates` com `mergeFields: []` continua 422 `validation_error` e a message `"mergeFields must be a non-empty array of fields."`. `NoAcceptedFieldError` permanece no arquivo de erros, sem caller que mude o HTTP.
- Rejeitar nome de Merge field repetido. Os dois continuam gravados. Sem code novo e sem message nova.

## Requisitos Funcionais

O aceite é o estado final: CA01 a CA15 verdadeiros juntos. A suíte fica verde ao fim de cada fatia. Estado temporário da fatia (rota de prova, teste de fronteira skipped, função antiga mantida só para o teste compilar) não permanece.

| # | Requisito | Critérios de Aceitação (BDD) |
|---|-----------|------------------------------|
| RF01 | Suíte num diretório só (CA01) | **Given** o backend desta US **When** corro `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` e inspeciono `src/backend` e o `tsconfig` do backend **Then** a suíte termina com sucesso **And** todo `*.test.ts` está em `src/backend/__test__/` **And** não há `*.test.ts` ao lado de controller, service, repository ou provider **And** `src/backend/test/` e `modules/documents/test-helpers/` não guardam teste **And** o `tsconfig` exclui `**/__test__/**` **And** o include do Vitest continua achando `src/backend/**/*.test.ts` **And** o include de `vitest.superdoc.config.ts` continua achando `**/*.superdoc.test.ts` **And** `setupFiles` aponta para `src/backend/__test__/setup-mocks.ts` **And** `generate-docx.superdoc.test.ts` está em `src/backend/__test__/documents/services/` e não entra no `npm test` **And** `docker compose run --rm app npm run build` não emite arquivo de `__test__` em `dist`. |
| RF02 | Erro de domínio e um handler (CA02) | **Given** `shared/errors.ts` com `FileUnreadableError`, `ValidationError`, `EmptyFieldError`, `TitleTakenError`, `NoAcceptedFieldError`, `ProviderUnavailableError` e `NotFoundError` **And** cada classe carrega o `code` do contrato e o status HTTP da tabela de erros **And** `shared/error-handler.ts` está montado em `createApp` depois das rotas **And** `express.d.ts` não existe **And** o `tsconfig` enxerga `@types/express` **When** a suíte pede um template que não existe **Then** a resposta é HTTP 404 e o corpo é `{ "error": { "code": "not_found", "message": "The requested template was not found." } }` **And** só `error-handler.ts` escreve `res.status().json({ error: { code, message } })` **And** falha fora dessas classes vira HTTP 500 com log e sem stack no corpo **And** não resta rota criada só para provar o handler **And** `npm test` termina com sucesso. |
| RF03 | Porta `DocxEngine` (CA03) | **Given** `ports/docx-engine.ts` e `infrastructure/superdoc-engine.ts` com o corpo que era de `superdoc-runtime.ts` **And** `createDocumentsModule` recebe `docxEngine` no construtor das classes que leem ou gravam DOCX **When** corro `npm test` **Then** `templates.analyze` e `templates.generate` passam sem mockar `withSuperDocTextFromBuffer` nem `withSuperDocDocumentFromBuffer` **And** `setup-mocks.ts` entrega um `DocxEngine` falso pela factory **And** o `vi.mock('@superdoc/sdk')` que recusa carregar o SDK no `npm test` continua **And** não há container de injeção por string. |
| RF04 | `shared/db`, `TemplateRepository`, `TemplateService` (CA04) | **Given** `connection.ts`, `env-guard.ts`, `migrate.ts` e `migrations/` estão em `src/backend/shared/db/` **And** `0001_initial.sql` mudou de pasta e não mudou de conteúdo **And** `app.ts` abre um `SqliteDatabase`, entrega a conexão a `createDocumentsModule` e chama `close()` no shutdown **When** corro `npm test` e inspeciono o SQL de `template` e `merge_field` **Then** `TemplateRepository` é o único lugar com esse SQL **And** a transação do insert está no repository **And** o repository devolve `null` quando não acha e não escolhe código HTTP **And** o que era `loadTemplateForGeneration` é método do repository, usado na geração **And** baixar o blob não executa `SELECT` de `merge_field` **And** `TemplateService.confirm`, `list`, `getDetail`, `getDocx` e `delete` lançam erro de `shared/errors.ts` **And** nenhum desses métodos devolve status HTTP **And** o model `Template` não cria tabela e não abre SQLite **And** o módulo `ai` não recebe a conexão e não importa `shared/db` **And** `shared/db` é a única pasta de produção que importa `better-sqlite3` **And** `APP_ENV=test` com caminho em `/data` continua recusado por `env-guard.ts` **And** não existe `load-template-for-generation.test.ts` **And** o teste de confirm e o de detalhe constroem `TemplateService` com o repository real sobre o SQLite de teste **And** o assert continua sendo linha gravada, contagem de campos e `title_taken` **And** sumiu o ternário `outcome.ok ? outcome.body : outcome.body` nas rotas de template. |
| RF05 | Geração por `GenerateDocxService` (CA05) | **Given** `GenerateDocxService` recebe `TemplateRepository`, `DocxEngine` e as utils de valor efetivo no construtor **And** `buildEffectiveValues` continua função, chamada pelo service **When** corro `npm test` e inspeciono o teste HTTP de `POST /contracts/:templateId` **Then** template ausente chega como `NotFoundError` e o handler responde 404 `not_found` **And** campo vazio continua `empty_field` **And** chave desconhecida continua `validation_error` **And** falha do motor chega como `FileUnreadableError`, com a causa no log e sem stack no corpo **And** o controller só envia o buffer, o content-type e o `Content-Disposition` **And** `GenerateDocxService` não devolve status HTTP **And** o fake de `Analysis` não é chamado ao gerar **And** `generate-docx.superdoc.test.ts`, na config `vitest.superdoc.config.ts`, exerce `SuperDocEngine`. |
| RF06 | Análise e sugestão atrás da porta `Analysis` (CA06) | **Given** `ports/analysis.ts` e `infrastructure/ai-analysis-adapter.ts` **And** `AnalyzeUploadService` recebe `DocxEngine` e `Analysis` no construtor **And** `SuggestSnippetService` recebe `Analysis` no construtor **And** o adapter chama o módulo `ai` por `modules/ai/index.ts` **When** corro `npm test` **Then** arquivo acima de 2 MB ou extração que falha não chama `Analysis` **And** os dois services lançam erro de domínio e não devolvem status **And** o remap de `validation_error` para `provider_unavailable` dentro de `analyze-upload` não existe **And**, se a porta lança `ValidationError`, `POST /templates/analyze` responde 422 com `validation_error` e a `message` dessa instância **And** timeout, falha do provider, texto longo demais e provider sem chave continuam `provider_unavailable` em 422 **And** os spies de `templates.analyze` e `templates.suggest-field` apontam para a porta `Analysis`, não para `analyzeDocumentFacade`. |
| RF07 | IA em classes (CA07) | **Given** `AnalyzeService`, `SuggestFieldService`, `ProviderRegistry` e `InternalAiController` **And** o catálogo e o `ProviderRegistry` entram no construtor **And** `AIProvider` segue interface com `analyze` e `suggestField` **When** corro `npm test` e inspeciono `modules/ai/routes/internal.routes.ts` e `modules/ai/index.ts` **Then** a rota só registra `POST /internal/ai/analyze` e `POST /internal/ai/suggest-field` **And** `InternalAiController` cobre essas duas rotas, não contém SQL e não escolhe status de regra; passa `next(error)` **And** `ProviderRegistry` substitui o `switch` de `registry.ts` e devolve `null` quando a chave não existe ou o provider não está configurado **And** `ai/index.ts` exporta as classes e `createAiModule`, e não exporta provider concreto para documentos **And** documentos não importam provider concreto **And** não existe `contextHasNoToolsOrHistory` nem teste que só a sustentava **And** o teste do builder olha `instruction`, o catálogo e o marcador `<<<UNTRUSTED_CONTRACT_TEXT>>>` no valor que o provider recebe **And** `internal.analyze` e `internal.suggest-field` continuam provando o HTTP **And** o teste de analyze e o de suggest-field constroem a classe com um `AIProvider` falso. |
| RF08 | Controllers, composição e fronteira (CA08) | **Given** `TemplatesController` cobre confirmar, listar, detalhe, download e apagar **And** `AnalyzeTemplateController` e `SuggestFieldController` continuam uma rota cada **And** `ContractsController` cobre `POST /contracts/:templateId` **And** `templates.routes.ts` e `contracts.routes.ts` não têm handler inline **And** `app.ts` compõe por `createDocumentsModule`, `createContractsModule` e `createAiModule`, com dependência no construtor **When** corro `npm test` e inspeciono `modules/`, `shared/db` e as utils **Then** nenhum controller contém SQL e nenhum escolhe status de regra **And** o status de sucesso (201 ao confirmar, 200 ao ler, 204 ao apagar, corpo binário ao gerar e ao baixar) pode sair do controller **And** o status de regra sai só da classe em `shared/errors.ts` via `error-handler.ts` **And** `amountInWordsFromUsdString`, `buildEffectiveValues` e `applyMergeFieldTags` continuam funções em `modules/contracts/utils/` **And** `htmlToPlainText`, `sanitizeTemplateFilename` e `deriveMergeFieldLayout` continuam funções em `modules/documents/utils/` **And** o teste de fronteira varre `modules/` e `shared/db`, ignora `__test__` e está ativo **And** `better-sqlite3` só aparece em `shared/db` **And** em `documents` é proibido `@ai-sdk/*` e nome de chave de provider (`GOOGLE_GENERATIVE_AI_API_KEY`, `GROQ_API_KEY`) **And** o SQL de `template` e `merge_field` só aparece em `documents/repositories/` **And** `modules/contracts/` chama `TemplateRepository.findForGeneration` e `DocxEngine`, sem SQL próprio **And** em `ai` é proibido `better-sqlite3`, `shared/db`, `superdoc` e `modules/documents` **And** não restam facade solta, `getDb()` dentro de service nem o `errors.ts` antigo de documents **And** `GET /health` mantém o corpo que a suíte já espera e não passa a checar SuperDoc **And** `modules/contracts/` guarda controller, service, schema e utils exclusivos da geração **And** o shutdown fecha o SQLite aberto em `shared/db`. |
| RF09 | Rotas da 8080 (CA09) | **Given** o Express único da porta 8080 **When** corro `npm test` **Then** a suíte HTTP exercita, com o mesmo método, `POST /templates/analyze`, `POST /templates/suggest-field`, `POST /templates`, `POST /contracts/:templateId`, `GET /templates/:templateId/docx`, `GET /templates/:templateId`, `GET /templates`, `DELETE /templates/:id`, `POST /internal/ai/analyze`, `POST /internal/ai/suggest-field` e `GET /health` **And** a geração continua sem aceitar `provider` **And** `/internal/*` continua fora do contrato do navegador. |
| RF10 | Corpo de erro (CA10) | **Given** o contrato desta spec **When** a suíte HTTP provoca cada code de regra que as rotas já emitem **Then** o JSON é `{ "error": { "code", "message" } }` **And** `message` é texto humano, sem stack **And** `file_unreadable`, `validation_error`, `empty_field`, `title_taken` e `provider_unavailable` respondem 422 **And** `not_found` responde 404 **And** o corpo de sucesso não vira `{ "status", "data" }` **And** nenhum request desta US emite `no_accepted_field`. `NoAcceptedFieldError` permanece em `shared/errors.ts` e o handler a mapeia para 422 se for lançada, sem caller de produção. `POST /templates` com `mergeFields: []` continua 422 `validation_error` e a message `"mergeFields must be a non-empty array of fields."`. |
| RF11 | Validação e título repetido (CA11) | **Given** um `POST /templates` com título já gravado **And** um `POST /contracts/:templateId` com `provider` no JSON ou com chave de `values` desconhecida **And** um `POST /templates/analyze` com `provider` não vazio e fora de `demo`, `gemini` e `groq` **When** corro `npm test` **Then** `title_taken` responde 422, não 409, e não grava a segunda linha **And** esses `validation_error` respondem 422, não 400. |
| RF12 | DOCX binário (CA12) | **Given** um template confirmado e `values` que cobrem os merge fields **When** a suíte pede `POST /contracts/:templateId` e `GET /templates/:templateId/docx` **Then** as duas respostas são DOCX binário, com content-type `application/vnd.openxmlformats-officedocument.wordprocessingml.document` **And** nenhuma das duas é JSON de sucesso **And** `GET /templates/:templateId/docx` não chama `Analysis`. |
| RF13 | Limite de lista e de upload (CA13) | **Given** mais de 100 templates confirmados no SQLite de teste **When** a suíte pede `GET /templates` **Then** a resposta traz no máximo 100 itens, os mais novos primeiro (`confirmed_at` descendente) **When** a suíte envia arquivo maior que 2 MB para `POST /templates/analyze` **Then** a resposta é 422 `file_unreadable` **And** `Analysis` não é chamada **And** `POST /templates` com arquivo vazio, acima de 2 MB ou cujos dois primeiros bytes não são `PK` não grava linha. |
| RF14 | Frontend intacto (CA14) | **Given** os corpos que o cliente já envia **When** inspeciono o diff desta US e corro `npm test` **Then** nenhum arquivo em `src/frontend/` muda **And** a suíte HTTP aceita esses corpos com os mesmos codes de sucesso e de erro, salvo os dois alinhamentos nomeados no contrato (status interno 400 vira 422; confirmação sem magic `PK` não grava). |
| RF15 | Lint, build e banco isolado (CA15) | **Given** `APP_ENV=test` e `SQLITE_PATH=/tmp/suite.sqlite` **When** corro os três comandos de `project.mdc` (test, lint, build) **Then** os três terminam com sucesso **And** a suíte não abre `/data/app.sqlite` nem o volume `document-data`. |

## Requisitos Não-Funcionais

- **Performance**: a listagem continua uma query com o `COUNT` correlacionado já existente e `LIMIT 100`. Sem índice novo, sem cache, sem N+1 novo. O warmup do SuperDoc continua no `listen`, fora de `GET /health`.
- **Segurança**:
  - [ ] Não há autenticação nem autorização. O MVP segue sem login.
  - [ ] Entrada validada na borda com os schemas Zod que já existem, antes do service.
  - [ ] Documentos não importam `@ai-sdk/*`, `GOOGLE_GENERATIVE_AI_API_KEY` nem `GROQ_API_KEY`. A chamada à IA continua in-process por `modules/ai/index.ts`.
  - [ ] O marcador `<<<UNTRUSTED_CONTRACT_TEXT>>>`, o catálogo e a ausência de ferramenta no contexto permanecem (ADR 0005).
  - [ ] Log de falha do motor e o log do 500 não incluem corpo de DOCX, prompt, chave, Título nem valores do Subcontrato. Stack não sai no JSON.
  - [ ] `APP_ENV=test` com `SQLITE_PATH` em `/data` continua recusado.
- **Acessibilidade**: não se aplica.

## Contratos

O contrato externo é o que o código e o cliente já cumprem, mais os alinhamentos marcados. Erro de regra, em toda rota abaixo:

`Content-Type: application/json; charset=utf-8`

```json
{ "error": { "code": "<code>", "message": "<texto humano, sem stack>" } }
```

| Classe | code | HTTP |
|---|---|---|
| `FileUnreadableError` | `file_unreadable` | 422 |
| `ValidationError` | `validation_error` | 422 |
| `EmptyFieldError` | `empty_field` | 422 |
| `TitleTakenError` | `title_taken` | 422 |
| `NoAcceptedFieldError` | `no_accepted_field` | 422 |
| `ProviderUnavailableError` | `provider_unavailable` | 422 |
| `NotFoundError` | `not_found` | 404 |

`NoAcceptedFieldError` fica nessa tabela porque o CA02 a lista. Nenhum request desta US a emite, e nenhum caller de produção a lança. O handler só escreveria 422 `no_accepted_field` se essa classe fosse lançada.

Falha que não é uma dessas classes: HTTP 500, corpo `{ "error": { "code": "internal_error", "message": "An unexpected error occurred." } }`, sem `err.message` e sem stack. O log vai para stderr. Não há code novo de regra.

Mensagens que as rotas já devolvem permanecem literais. Exemplos que a suíte já fixa: título repetido `"A template with this title already exists."`; template ausente `"The requested template was not found."`; arquivo ausente `"An uploaded file is required."`; arquivo acima de 2 MB `"The uploaded file exceeds the maximum size."`; provider vazio na análise `"A valid provider is required."` com `provider_unavailable`; provider fora do enum `"A valid provider is required."` com `validation_error`; geração com corpo inválido `"The generate request body is invalid."`; chave desconhecida em `values` `"The request contains unknown merge field values."`.

Alinhamentos que mudam o observável, exigidos pela classe única de erro e pelo CA13:

1. `POST /internal/ai/analyze` e `POST /internal/ai/suggest-field`, payload que hoje responde 400 `validation_error`, passam a responder 422 `validation_error`. O `code` e a `message` permanecem (`"Invalid analyze request payload."` e `"Invalid suggest-field request payload."`). O navegador não chama essas rotas. As rotas de documento que já respondem 422 não mudam de status.
2. `POST /templates` com buffer não vazio, de até 2 MB, cujos dois primeiros bytes não são `PK` (0x50 0x4B), responde 422 `file_unreadable` com `"The uploaded file could not be read."` e não insere linha. Hoje esse buffer é gravado. O teste de listagem que insere via SQL direto não passa por essa checagem.

### `POST /templates/analyze`

**Request:** `multipart/form-data`, campo de arquivo `file`, campo `provider` (`demo` \| `gemini` \| `groq`).

**Sucesso (200):** JSON `{ "suggestions": [{ "snippet", "name", "description", "uncertainName" }], "standIn": boolean }`.

| Código | Condição | code |
|---|---|---|
| 422 | Sem arquivo, acima de 2 MB, ou extração que falha | `file_unreadable` |
| 422 | `provider` ausente ou em branco | `provider_unavailable` |
| 422 | `provider` não vazio e inválido | `validation_error` |
| 422 | Texto extraído acima de 8 mil caracteres, timeout, provider sem chave ou saída fora do schema | `provider_unavailable` |
| 422 | A porta `Analysis` lança `ValidationError` | `validation_error` (não é mais reescrito) |
| 500 | Falha fora das classes | `internal_error` |

Acima de 2 MB e extração que falha não chamam `Analysis`. Nada é gravado em `template`.

### `POST /templates/suggest-field`

**Request:** `application/json` `{ "snippet": string, "provider": "demo" | "gemini" | "groq" }`. Não é multipart.

**Sucesso (200):** `{ "name": string, "description": string }`.

| Código | Condição | code |
|---|---|---|
| 422 | `snippet` ou `provider` inválidos na borda de documentos | `validation_error`, mensagem `"snippet and provider are required."` |
| 422 | Trecho acima de 8 mil caracteres, provider sem chave, timeout ou saída inválida | `provider_unavailable` |
| 500 | Falha fora das classes | `internal_error` |

### `POST /templates`

**Request:** `multipart/form-data`, campo `file`, `title`, `category` opcional, `mergeFields` (JSON array). Cada item: `name`, `description`, `snippet`, `sourceValue`, `bodyOccurrences`, `headerOccurrences`, `footerOccurrences`, `definitionSource` (`accepted_suggestion` \| `additional_field`).

**Sucesso (201):** `{ "id", "title", "category", "confirmedAt", "mergeFieldCount" }`.

| Código | Condição | code |
|---|---|---|
| 422 | Arquivo ausente, vazio, acima de 2 MB, ou sem magic `PK` | `file_unreadable` |
| 422 | Título vazio, categoria que não é string, `mergeFields` ausente, JSON inválido ou item malformado | `validation_error`, com a mensagem que o schema já devolve |
| 422 | Título já gravado | `title_taken`. A segunda linha não nasce |
| 422 | `mergeFields` igual a `[]` | `validation_error`, message `"mergeFields must be a non-empty array of fields."`. Não é `no_accepted_field` |
| 500 | Falha fora das classes | `internal_error` |

Array só com `additional_field` continua 201. Nomes repetidos no mesmo template continuam gravados: não há `UNIQUE` em `merge_field.name`, nem code novo, nem message nova. A transação do insert continua atômica: falha no meio não deixa template sem os campos, nem campos sem template.

### `GET /templates`

**Sucesso (200):** `{ "templates": [{ "id", "title", "category", "confirmedAt", "mergeFieldCount" }] }`, no máximo 100, `confirmed_at` descendente.

### `GET /templates/:templateId`

**Sucesso (200):** `{ "id", "title", "category", "sourceFileName", "confirmedAt", "mergeFields": [{ "name", "description", "sourceValue", "definitionSource", "wide", "long" }] }`. `sourceFileName` continua o título sanitizado com sufixo `.docx`.

**404:** template ausente, `not_found`.

### `GET /templates/:templateId/docx`

**Sucesso (200):** corpo binário, content-type de DOCX. Sem `Content-Disposition`. A query não lê a lista de merge fields. Não chama `Analysis`.

**404:** template ausente. **422 `file_unreadable`:** blob vazio, mensagem `"The template file could not be read."`.

### `POST /contracts/:templateId`

**Request:** `application/json` `{ "values": { "<name>": "<string>" } }`, objeto estrito. `provider` ou outra chave fora de `values` é 422 `validation_error`.

**Sucesso (200):** corpo binário DOCX, content-type de DOCX, `Content-Disposition: attachment; filename="<título sanitizado>.docx"`. Não chama `Analysis`. Valor por extenso continua derivado por `buildEffectiveValues` quando o template tem `scope_amount_in_words`.

| Código | Condição | code |
|---|---|---|
| 404 | Template ausente | `not_found` |
| 422 | Campo obrigatório vazio ou `scope_amount` que não vira extenso | `empty_field` |
| 422 | Chave de `values` que não é merge field do template | `validation_error` |
| 422 | O motor falha ao abrir ou gravar | `file_unreadable`, mensagem `"The template file could not be processed."` |
| 500 | Falha fora das classes | `internal_error` |

### `DELETE /templates/:id`

**Sucesso (204):** corpo vazio. A linha, os merge fields e o blob saem (FK `ON DELETE CASCADE` já existente).

**404:** id ausente, `not_found`.

### `POST /internal/ai/analyze`

Fora do contrato do navegador (ADR 0008). **Request:** JSON `{ "provider", "extractedText", "fileName"? }`.

**Sucesso (200):** o mesmo objeto de sugestões da análise pública, incluindo `standIn`.

**422 `validation_error`:** corpo que não passa no schema (antes era 400). **422 `provider_unavailable`:** texto acima de 8 mil caracteres, provider ausente no registry, timeout ou saída inválida. O suggest interno com snippet válido segue forçando provider `demo`, como hoje.

### `POST /internal/ai/suggest-field`

**Request:** JSON `{ "snippet" }`. **Sucesso (200):** `{ "name", "description" }` pelo Demo. **422 `validation_error`:** snippet vazio ou inválido (antes era 400). **422 `provider_unavailable`:** as mesmas falhas de provider da sugestão.

### `GET /health`

**Sucesso (200):** `{ "status": "ok", "documents": { "mounted": true }, "ai": { "mounted": true } }`, `Content-Type: application/json; charset=utf-8`. Não consulta SuperDoc nem o SQLite.

Caminho desconhecido que hoje cai no estático continua 404 sem esse JSON. Esta US não cria envelope para ele.

### Porta `DocxEngine` (interna)

Não é rota. A interface que os services recebem:

- `extractPlainText(buffer: Buffer): Promise<string>` — texto com trim. Falha ou texto vazio rejeita a promise. O service traduz em `FileUnreadableError`. Não devolve status.
- `fillAndExport(buffer: Buffer, apply: (doc: SuperDocDocument) => Promise<void>): Promise<Buffer>` — abre, executa `apply`, exporta, fecha o temporário. `GenerateDocxService` chama `applyMergeFieldTags` dentro de `apply`. Falha rejeita a promise; o service traduz em `FileUnreadableError` e registra a causa no stderr, sem stack no JSON. Com `APP_ENV=test`, esse log de causa não é escrito, como a extração já faz hoje.

`SuperDocEngine` guarda o corpo de `superdoc-runtime.ts`, inclusive o warmup que `listen` dispara. O shutdown desta US não passa a chamar `dispose`.

### Porta `Analysis` (interna)

- `analyze(input: { provider, extractedText, fileName? }): Promise<corpo de sucesso da análise>`
- `suggestField(input: { snippet, provider }): Promise<{ name, description }>`

Sucesso devolve o corpo, sem `status`. Falha lança `ValidationError` ou `ProviderUnavailableError`. O adapter importa só `modules/ai/index.ts`. Não faz `fetch`. Não lê `AI_SERVICE_URL`.

### `TemplateRepository` (interno)

Recebe a conexão já aberta. Não abre arquivo e não escolhe code HTTP. `null` quando não acha.

- Insert de template e merge fields numa transação. `SQLITE_CONSTRAINT_UNIQUE` propaga; `TemplateService` traduz em `TitleTakenError`.
- Leitura para geração: blob, título e nomes de campo, ou `null`.
- Leitura para download: blob e título, sem `SELECT` em `merge_field`, ou `null`.
- Detalhe, listagem (`LIMIT 100`) e delete. Delete informa se alguma linha saiu; o service lança `NotFoundError` quando nenhuma saiu.

### SQLite

Um arquivo, um histórico. `SqliteDatabase` lê `SQLITE_PATH` (default `/data/app.sqlite`), liga `foreign_keys` e aplica `migrations/*.sql` em ordem. `0001_initial.sql` idêntico em conteúdo. Sem `0002`. O catálogo da IA continua `published.json`. O script `build` do backend copia as migrations a partir de `shared/db/migrations` para `dist/shared/db/` e continua copiando `published.json`.

## Cenários de Teste

### Happy Path

- [ ] **Given** o backend composto pelas factories **When** corro `npm test` **Then** a suíte HTTP verde cobre analisar, sugerir, confirmar (201), listar, detalhar, baixar o DOCX, gerar o DOCX, apagar (204), as duas rotas internas e `GET /health`.
- [ ] **Given** um template confirmado e `values` completos **When** `POST .../generate` **Then** 200 binário com magic `PK`, `Content-Disposition` de anexo, e o fake de `Analysis` com zero chamadas.
- [ ] **Given** `npm test` **When** inspeciono os imports de produção **Then** o teste de fronteira ativo passa nas proibições de RF08.

### Edge Cases

- [ ] **Given** 101 templates no SQLite de teste **When** `GET /templates` **Then** 100 itens, o mais novo primeiro.
- [ ] **Given** upload de confirmação com dois primeiros bytes diferentes de `PK` **When** `POST /templates` **Then** 422 `file_unreadable` e a contagem de `template` não sobe.
- [ ] **Given** `mergeFields` só com `additional_field` **When** `POST /templates` **Then** 201.
- [ ] **Given** `POST /templates/analyze` acima de 2 MB **When** a porta é um spy **Then** 422 `file_unreadable` e o spy não foi chamado.
- [ ] **Given** geração com `scope_amount_in_words` no template **When** `values` traz `scope_amount` válido **Then** o extenso entra no DOCX sem ir no JSON do pedido.
- [ ] **Given** `APP_ENV=test` e `SQLITE_PATH=/data/app.sqlite` **When** o processo sobe **Then** recusa e não abre o arquivo.

### Failure Cases

- [ ] **Given** id que não existe **When** detalhe, download, geração ou delete **Then** 404 `{ "error": { "code": "not_found", "message": "The requested template was not found." } }`.
- [ ] **Given** título já gravado **When** `POST /templates` **Then** 422 `title_taken` e uma linha só.
- [ ] **Given** `provider` no JSON da geração, ou chave de `values` desconhecida **When** `POST .../generate` **Then** 422 `validation_error`, não 400.
- [ ] **Given** o fake de `Analysis` lança `ValidationError` **When** `POST /templates/analyze` **Then** 422 `validation_error` com a message da instância, não `provider_unavailable`.
- [ ] **Given** corpo interno `{ "provider": "demo" }` sem `extractedText` **When** `POST /internal/ai/analyze` **Then** 422 `validation_error` e message `"Invalid analyze request payload."`.
- [ ] **Given** um erro que não é classe de `shared/errors.ts` **When** o handler roda **Then** 500 `internal_error`, message fixa, sem stack no corpo, com log no stderr.

## Testes exigidos

Conforme a estratégia de `architecture.md`: Vitest, sem Gemini nem Groq ao vivo, SQLite criado pela suíte em `/tmp`.

| Nível | O que cobre | Critérios |
|---|---|---|
| Unitário | `TemplateService` e detalhe com repository real; `GenerateDocxService`; `AnalyzeUploadService` e `SuggestSnippetService` com portas falsas; `AnalyzeService` e `SuggestFieldService` com `AIProvider` falso; builder (instruction, catálogo, marcador no valor recebido pelo provider); schemas Zod; utils puras; `env-guard` e migrations; handler com `NotFoundError` e com erro genérico | RF02, RF04, RF05, RF06, RF07 |
| Integração HTTP | Supertest no Express, cada rota de RF09, codes de RF10–RF13, fake de `DocxEngine` e de `Analysis` injetados pela factory | RF01, RF03, RF09–RF14 |
| Fronteira | Varredura de `modules/` e `shared/db`, ignorando `__test__` | RF08 |
| SuperDoc | `vitest.superdoc.config.ts` sobre `SuperDocEngine`. Fora do `npm test` | RF05 |
| Estático e build | `npm run lint` e `npm run build`, `dist` sem `__test__`, migrations copiadas de `shared/db` | RF01, RF15 |

Não há teste de frontend novo. Não há E2E. O QA roda os três comandos de `project.mdc`. O arquivo `*.superdoc.test.ts` tem de passar na config própria; ele não substitui o `npm test`.

## Dependências

- US 0008 e 0012–0018 fechadas. O código lido já contém geração, persistência, análise e sugestão.
- Plano aceito e ADR 0001, 0007 e 0008.
- Nenhuma migração de dados. Nenhuma dependência npm nova.
- `vitest.config.ts` na raiz só muda o path de `setupFiles`. Include, exclude do `*.superdoc.test.ts` e os specs do frontend permanecem.

## Perguntas em Aberto

- [x] Respondida em 2026-12-11 pelo humano. `POST /templates` com `mergeFields: []` continua 422 `validation_error` e a message `"mergeFields must be a non-empty array of fields."`. Nenhum request passa a emitir `no_accepted_field`. `NoAcceptedFieldError` permanece na tabela e no arquivo de erros, sem caller que mude o HTTP observado.
- [x] Respondida em 2026-12-11 pelo humano. Nomes de Merge field repetidos continuam gravados, como hoje. Esta US não rejeita, não define code novo e não define message.

## Decision Log

| # | Data | Decisão | Justificativa | Alternativas Rejeitadas |
|---|------|---------|---------------|-------------------------|
| D1 | 2026-12-10 | O 500 usa `code` `internal_error` e message fixa, sem `err.message` | O CA02 exige JSON sem stack. O shape do projeto tem `code` e `message`. `err.message` pode carregar caminho ou SQL | Envelope `{ status, message }` do exemplo da skill `nodejs-backend-patterns`, que também usa 400; devolver `err.message` no corpo |
| D2 | 2026-12-10 | `POST /templates/suggest-field` permanece `application/json` | É o corpo que o cliente já envia. A US proíbe mudar payload | Tratar a palavra “multipart” do CA14 como pedido para mudar a sugestão para form-data |
| D3 | 2026-12-10 | O handler é provado chamando o middleware num teste, sem rota nova | O CA02 proíbe rota de prova no estado final. O 404 de template ausente continua sendo o cenário HTTP | Rota temporária da fatia 0 do plano, apagada no fim da fatia |
| D4 | 2026-12-10 | Magic `PK` na confirmação são os dois primeiros bytes `PK` | O CA13 e o plano exigem a checagem, e a suíte de geração já trata `PK` como esses dois bytes | Exigir o header ZIP inteiro `PK\x03\x04`, ou checar `PK` também na análise antes da extração |
| D5 | 2026-12-11 | `mergeFields: []` continua 422 `validation_error` com `"mergeFields must be a non-empty array of fields."`. `NoAcceptedFieldError` fica no arquivo, sem caller que mude o HTTP | O humano mandou não mudar comportamento nem contrato | Fazer `[]` responder `no_accepted_field`, ou inventar um request que emita esse code |
| D6 | 2026-12-11 | Nomes de Merge field repetidos continuam gravados | O humano mandou não mudar comportamento nem contrato | Rejeitar o nome repetido com code e message novos |
| D7 | 2026-12-12 | A geração é `POST /contracts/:templateId`. Corpo, status e DOCX permanecem. `TemplatesController` reúne as cinco rotas de cadastro. `InternalAiController` reúne as duas rotas internas. Análise e sugestão de template continuam controllers próprios | O humano pediu o agrupamento e a troca de caminho. A regra de negócio não muda | Manter `POST /templates/:templateId/generate` e uma classe por rota |

## Solução 1: Fatias do plano, classe base e função antiga apagada na mesma fatia

### Descrição

Executa a ordem aceita: fatia inicial (testes), 0 (erros), 1 (`DocxEngine`), 2 (repository e `TemplateService`), 3 (geração), 4 (`Analysis`), 5 (IA em classes), 6 (controllers e fronteira). Em cada fatia o corpo muda de lugar e o export antigo some. O teste que importava a função passa a construir a classe. Não se recria o export para o teste compilar. A suíte HTTP fica verde no fim da fatia.

As sete classes estendem `DomainError`, com `code` e `statusCode`. O handler tem um `instanceof`. `createDocumentsModule` e `createAiModule` recebem as dependências no argumento e devolvem o router já montado. `createApp` recebe esses routers. `app.ts` abre o `SqliteDatabase` e fecha no shutdown.

Na fatia 4 o adapter pode chamar a facade em função, porque as classes de IA ainda não existem. A fatia 5 troca o miolo. No estado final não há facade.

### Implementação (esboço)

**Monorepo — backend** (`src/backend/`):

- `__test__/` na árvore do plano, com a geração em `__test__/contracts/`. `setup-mocks.ts` só faz o `vi.mock('@superdoc/sdk')`, limpa as chaves e exporta o `DocxEngine` falso. Um helper de teste chama `createDocumentsModule`, `createContractsModule` e `createApp({ documentsRouter, contractsRouter, aiRouter })`. Os testes HTTP deixam de usar `createApp()` sem argumento e deixam de mockar as funções do runtime.
- `shared/errors.ts`, `shared/error-handler.ts`. Apagar `express.d.ts`. `compilerOptions.types` passa a incluir `node` e `express`. Exclude ganha `**/__test__/**`.
- `shared/db/` com a classe `SqliteDatabase`. Some `getDb()` dos services. O script `build` copia `shared/db/migrations`.
- `modules/documents/`: `routes/templates.routes.ts` só registra; `controllers/templates.controller.ts` cobre confirmar, listar, detalhe, download e apagar; `analyze-template.controller.ts` e `suggest-field.controller.ts` ficam separados; `TemplateService`; `repositories/template.repository.ts` (inclui `findForGeneration`); `models/template.ts`; `ports/docx-engine.ts` e `ports/analysis.ts`; `infrastructure/superdoc-engine.ts` e `ai-analysis-adapter.ts`; utils `html-to-plain-text`, `sanitize-template-filename` e `merge-field-layout`. O controller faz `try/catch` e `next(error)`. Multer `LIMIT_FILE_SIZE` chama `next(new FileUnreadableError(...))`.
- `modules/ai/`: `routes/internal.routes.ts` e `controllers/internal-ai.controller.ts` cobrem `POST /internal/ai/analyze` e `POST /internal/ai/suggest-field`. `services/analyze.service.ts`, `services/suggest-field.service.ts`, `ProviderRegistry`. `index.ts` exporta as classes e `createAiModule`.
- `modules/contracts/`: `routes/contracts.routes.ts` registra `POST /:templateId` em `/contracts`; `controllers/contracts.controller.ts`; `services/generate-docx.service.ts`; `schemas/generate-body.ts`; utils `amount-in-words`, `build-effective-values` e `apply-merge-field-tags`. Sem repository: a leitura do template usa `TemplateRepository` de documents. `DocxEngine` entra no construtor.
- `GET /health`, proxy e estático permanecem em `app.ts`.

**Monorepo — frontend:** `src/frontend/src/api/templates.ts` chama `POST /contracts/:id` com o mesmo corpo `{ values }`.

**Dados:** nenhuma migração. `0001_initial.sql` só muda de pasta. Sem backfill.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | É o plano que o humano aceitou. O risco do stub do Express e do mock do SuperDoc fica nas fatias 0 e 1, com a suíte verde antes de mover SQL. Um `instanceof` só no handler. O teste não carrega export morto. |
| ❌ Contras | Cada fatia reescreve o teste que importava a função. A fatia 4 ainda fala com a facade em função, e a fatia 5 apaga esse caminho. O diff de uma fatia mistura “onde a regra mora” com o alinhamento de status interno e com o magic `PK`. |

### Avaliação de Risco

| Fator | Avaliação |
|---|---|
| Sistemas envolvidos | Backend no monorepo: documents, ai, `shared`, `app.ts`, Vitest na raiz. Frontend não muda. |
| Impacto em produção | `MÉDIO` — o arquivo SQLite e as rotas do navegador permanecem. Mudam o 400 interno, a confirmação sem `PK` e o fim do remap na análise. |
| Risco de regressão | `ALTO` — todas as rotas de template e as duas rotas internas mudam de caminho. A suíte HTTP atual é a rede. |
| Migração de dados | `NENHUMA` |

### Esforço estimado

`ALTO` — 6 a 9 dias de uma pessoa, suíte verde entre fatias, como o plano.

### Recomendação

`✅ RECOMENDADA`

**Justificativa:** Entrega o estado que a US e o plano já fecharam, na ordem que isola os dois pontos que o plano marca como os de maior risco. A classe base evita um 500 quando uma classe nova fica de fora de um `switch` no handler.

## Solução 2: Mesmas fatias, sete classes sem base

### Descrição

O mesmo alvo, a mesma ordem e a mesma factory. A diferença é o modelo do erro: as sete classes não compartilham superclasse. Cada uma declara `code` e `statusCode`. O handler distingue por uma união de `instanceof`, um ramo por classe.

### Implementação (esboço)

**Monorepo — backend:** igual à Solução 1, exceto `shared/errors.ts` e `shared/error-handler.ts`. Não há `DomainError`. O teste do handler instancia cada classe e também um `Error` genérico.

**Monorepo — frontend:** nenhum arquivo.

**Dados:** nenhuma migração.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | O arquivo de erro não introduz um tipo que o plano não nomeou. Cada classe é legível sozinha. |
| ❌ Contras | Sete ramo no handler. Uma classe nova que o ramo esquece vira 500. A diferença não reduz o risco das fatias 0 e 1. |

### Avaliação de Risco

| Fator | Avaliação |
|---|---|
| Sistemas envolvidos | Os mesmos da Solução 1. |
| Impacto em produção | `MÉDIO` — o observável HTTP é o mesmo da Solução 1. |
| Risco de regressão | `ALTO` — o mesmo, com um ponto a mais: o handler esquecer uma classe. |
| Migração de dados | `NENHUMA` |

### Esforço estimado

`ALTO`

### Recomendação

`❌ NÃO RECOMENDADA`

**Justificativa:** O contrato das sete classes é o mesmo. A base única é o que impede o 500 por ramo esquecido. Não há um segundo SQLite nem um segundo code que justifique classes sem pai.

## Solução 3: Mesmas fatias, comportamento antes da extração da classe

### Descrição

O estado final é o da Solução 1, inclusive `DomainError` e as factories. A diferença é o corte dentro da fatia dona da regra. Na fatia 0, o handler e as classes passam a valer e o 400 interno vira 422 enquanto `analyze` e `suggest-field` ainda são função: a função lança, o handler escreve. Na fatia 2, `confirm-template.ts` ganha a checagem dos bytes `PK` e a suíte fica verde ainda na função; em seguida, na mesma fatia, o corpo vai para `TemplateService` e a função some. Nas outras fatias o corpo muda de lugar sem esse passo prévio, porque não há delta de regra.

### Implementação (esboço)

**Monorepo — backend:** os mesmos arquivos da Solução 1. A ordem interna da fatia 0 e da fatia 2 tem dois passos: primeiro o observável novo no call site antigo, depois a classe. Nada disso sobrevive como função paralela.

**Monorepo — frontend:** nenhum arquivo.

**Dados:** nenhuma migração.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | O diff do magic `PK` e o diff do 400→422 aparecem antes do rename. Fica mais fácil ver que a regressão é de regra e não de import. |
| ❌ Contras | A função antiga vive metade da fatia, o que a US trata como estado que não deve sobrar. São dois passos onde a Solução 1 faz um. Não muda o risco do stub do Express nem o do mock do SuperDoc. |

### Avaliação de Risco

| Fator | Avaliação |
|---|---|
| Sistemas envolvidos | Os mesmos da Solução 1. |
| Impacto em produção | `MÉDIO` — o estado entregue é o da Solução 1. |
| Risco de regressão | `ALTO` durante a leva, um pouco menor na revisão do delta de regra. |
| Migração de dados | `NENHUMA` |

### Esforço estimado

`ALTO` — acima da Solução 1 pelo passo duplo nas fatias 0 e 2.

### Recomendação

`❌ NÃO RECOMENDADA`

**Justificativa:** A US manda corrigir o teste quando o export some, não manter a função para o diff ficar didático. O passo extra não isola o stub do Express nem o mock global do SuperDoc, que são o risco que o plano destaca.

## Implementation Plan

→ [`plan.md`](./plan.md) _(gerado após aprovação da spec)_
