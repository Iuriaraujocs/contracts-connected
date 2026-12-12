# Refactor do backend para camadas com OO

Status: proposta. Não altera `architecture.md`, ADRs nem `project.mdc` até aprovação.

Fonte do padrão: skill `nodejs-backend-patterns` (layered architecture, controller fino, service, repository, erro de domínio, injeção no construtor). O que a skill também descreve e este plano deixa de fora: Fastify, JWT, Redis, Postgres, Mongo, cache e rate limit. O produto não tem login, o banco é SQLite e os ADR 0001, 0007 e 0008 continuam valendo.

Contrato que não muda, salvo o caminho da geração: JSON `{ "error": { "code", "message" } }`, códigos `file_unreadable`, `title_taken`, `provider_unavailable`, `no_accepted_field`, `empty_field`, `not_found`, `validation_error`, DOCX binário na geração e no download, limite de 100 na listagem, limite de 2 MB no upload. Validação continua 422, não 400. `title_taken` continua 422, não 409. A geração é `POST /contracts/:templateId`, com o mesmo corpo `{ values }` e a mesma resposta. O cliente chama esse caminho em `src/frontend/src/api/templates.ts`.

## Organização alvo

Dois módulos, como hoje. A novidade é o miolo de cada um. `app.ts` só compõe.

```text
src/backend/
  app.ts
  shared/
    errors.ts
    error-handler.ts
    health.ts
    db/
      connection.ts
      env-guard.ts
      migrate.ts
      migrations/
        0001_initial.sql
  modules/documents/
    index.ts
    routes/templates.routes.ts
    controllers/
      analyze-template.controller.ts
      suggest-field.controller.ts
      templates.controller.ts
    services/
      template.service.ts
      analyze-upload.service.ts
      suggest-snippet.service.ts
    repositories/template.repository.ts
    models/template.ts
    ports/
      docx-engine.ts
      analysis.ts
    infrastructure/
      superdoc-engine.ts
      ai-analysis-adapter.ts
    schemas/
    utils/
      html-to-plain-text.ts
      sanitize-template-filename.ts
      merge-field-layout.ts
  modules/contracts/
    index.ts
    routes/contracts.routes.ts
    controllers/contracts.controller.ts
    services/generate-docx.service.ts
    schemas/generate-body.ts
    utils/
      amount-in-words.ts
      build-effective-values.ts
      apply-merge-field-tags.ts
  modules/ai/
    index.ts
    routes/internal.routes.ts
    controllers/
      internal-ai.controller.ts
    services/
      analyze.service.ts
      suggest-field.service.ts
    providers/
    catalog/
    context/
    schemas/
```

`modules/contracts/` é a geração. Não abre SQLite e não tem SQL: `GenerateDocxService` recebe `TemplateRepository` (método `findForGeneration`) e `DocxEngine`. `sanitizeTemplateFilename` permanece em documents porque o detalhe do template também usa. `htmlToPlainText` permanece em documents porque o motor SuperDoc usa na leitura.

### Quem faz o quê

| Camada | Responsabilidade | Não faz |
|---|---|---|
| Route | Registra método e path. Entrega o método do controller. | Ler regra, SQL, status solto |
| Controller | Extrai params, arquivo e body já validado pelo schema. Chama um service. `next(error)` no resto. `TemplatesController` cobre as cinco rotas de cadastro. `AnalyzeTemplateController` e `SuggestFieldController` cobrem uma rota cada. `ContractsController` cobre `POST /contracts/:templateId`. `InternalAiController` cobre as duas rotas internas. | Escolher código HTTP de regra, abrir SQLite, conter regra de negócio |
| Schema Zod | Validar a borda. Fica onde já está. | Persistir |
| Service | Caso de uso. Devolve o resultado de domínio ou lança erro de `shared/errors.ts`. | Devolver `status: 422` |
| Model | `Template` e `MergeField`: título obrigatório, ao menos um campo, nomes únicos dentro do template. | SQL |
| `shared/db` | Abre o arquivo, aplica o pragma, roda o histórico único de migrations, fecha no shutdown. | SQL de template, regra de domínio |
| Repository | Único lugar com SQL de template e merge field. Transação no insert. `null` quando não acha. Recebe a conexão já aberta. | Abrir o arquivo, código de erro HTTP |
| Port | `DocxEngine` e `Analysis`. | Implementação |
| Infrastructure | SuperDoc e o adapter que chama o módulo `ai`. | Regra de template |
| Utils | Funções puras que já existem. Continuam funções. | Classe vazia em volta |
| `app.ts` | Liga repository, engines, services, controller e routers. Fecha SQLite no shutdown. | Regra |

Injeção é construtor mais as factories `createDocumentsModule(deps)`, `createContractsModule(deps)` e `createAiModule()`. Sem container de string. A factory é o composition root tipado. Teste de rota passa um `DocxEngine` falso por essa factory. `createApp` aceita os routers já montados. O default de produção usa SuperDoc e o adapter de IA.

### Persistência

Um arquivo SQLite, um histórico de migrations. Por isso a conexão não fica dentro de `modules/documents`.

`shared/db` é infraestrutura: `SqliteDatabase` lê `SQLITE_PATH` (default `/data/app.sqlite`), liga `foreign_keys`, e `migrate.ts` aplica `migrations/*.sql` em ordem. `env-guard.ts` continua recusando `APP_ENV=test` com caminho em `/data`. `app.ts` abre uma instância, passa para `createDocumentsModule` e `createContractsModule`, e chama `close()` no shutdown. O módulo de IA não recebe a conexão e não importa `shared/db`. O módulo de contracts recebe a conexão já aberta e não importa `better-sqlite3` em runtime.

O schema versionado mora em `shared/db/migrations/`. `0001_initial.sql` muda de pasta e não muda de conteúdo. Tabela nova de outro módulo entra como `0002_....sql` nesse mesmo histórico. O catálogo da IA continua `published.json`, fora do banco.

O SQL de leitura e escrita de `template` e `merge_field` fica em `TemplateRepository`. O model `Template` não cria tabela. Quando `contracts` persistir, ganha o próprio repository e recebe a mesma conexão. Não ganha um segundo `open()`.

### Erros

`shared/errors.ts` substitui as fábricas soltas de `documents/errors.ts`. Cada classe carrega o `code` do contrato e o status que o handler escreve.

| Classe | code | HTTP |
|---|---|---|
| `FileUnreadableError` | `file_unreadable` | 422 |
| `ValidationError` | `validation_error` | 422 |
| `EmptyFieldError` | `empty_field` | 422 |
| `TitleTakenError` | `title_taken` | 422 |
| `NoAcceptedFieldError` | `no_accepted_field` | 422 |
| `ProviderUnavailableError` | `provider_unavailable` | 422 |
| `NotFoundError` | `not_found` | 404 |

`error-handler.ts` é o único lugar que faz `res.status().json({ error: { code, message } })`. Falha fora dessas classes vira 500 com log, sem vazar stack na resposta. Texto longo demais e provider sem chave são `ProviderUnavailableError`. Payload inválido na borda é `ValidationError`. O remap que hoje transforma `validation_error` em `provider_unavailable` dentro de `analyze-upload.ts` sai.

### Services de documentos

`TemplateService` recebe `TemplateRepository`. Métodos: `confirm`, `list`, `getDetail`, `getDocx`, `delete`. Confirm verifica o buffer (não vazio, até 2 MB, magic `PK`) e traduz violação de `UNIQUE(title)` em `TitleTakenError`.

`GenerateDocxService` recebe repository, `DocxEngine` e as utils de valor efetivo. Template ausente é `NotFoundError`. Campo vazio ou desconhecido continua `EmptyFieldError` / `ValidationError`. Falha do motor é `FileUnreadableError`, com a causa no log.

`AnalyzeUploadService` recebe `DocxEngine` e `Analysis`. Não chama provider se o arquivo passa de 2 MB ou se a extração falha.

`SuggestSnippetService` recebe `Analysis`.

`loadTemplateForGeneration` deixa de ser função pública. Vira método do repository usado por gerar e por baixar o DOCX. Baixar o blob não carrega a lista de campos.

### Módulo de IA

`AnalyzeService` e `SuggestFieldService` viram classes. O catálogo e o `ProviderRegistry` entram no construtor. O registry substitui o `switch` de `registry.ts` e continua devolvendo `null` quando a chave não existe. `AIProvider` segue interface com `analyze` e `suggestField`.

`InternalAnalyzeController` cobre `POST /internal/ai/analyze`. `InternalSuggestFieldController` cobre `POST /internal/ai/suggest-field`. O módulo `ai` exporta as classes de serviço para o adapter de documentos. Não exporta provider concreto para documentos.

Documentos importam só `modules/ai/index.ts`. IA não importa documentos, SQLite nem SuperDoc.

### O que permanece função

`amountInWordsFromUsdString`, `htmlToPlainText`, `sanitizeTemplateFilename`, `buildEffectiveValues`, `deriveMergeFieldLayout`, `applyMergeFieldTags`. Moram em `utils/`. Sem classe.

### Testes

Um diretório, `src/backend/__test__`. Nenhum `*.test.ts` ao lado de controller, service, repository ou provider. O teste continua na mesma leva que o código. Só muda o lugar do arquivo.

```text
src/backend/__test__/
  setup-mocks.ts
  helpers/
    extract-docx-text.ts
    build-docx.ts
    build-docx-with-content-controls.ts
  documents/
    boundary.test.ts
    routes/
    services/
    schemas/
  ai/
    boundary.test.ts
    routes/
    services/
    providers/
    context/
    catalog/
  db/
    migrate.test.ts
    env-guard.test.ts
```

`vitest.config.ts` aponta `setupFiles` para `src/backend/__test__/setup-mocks.ts`. O `include` atual (`src/backend/**/*.test.ts` e `**/*.superdoc.test.ts`) continua achando os arquivos. O `tsconfig` do backend exclui `**/__test__/**`, para helper de teste não ir para `dist/`.

O teste de fronteira varre `modules/` e `shared/db` e ignora `__test__`.

## Plano de migração

Uma fatia por vez. A suíte HTTP fica verde no fim de cada fatia. Comando: o de `project.mdc` (`docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test`).

Regra para quem for a IA: teste vermelho por import ou por função removida se corrige no teste. Não se recria o export antigo para o teste compilar.

### Fatia inicial. Juntar os testes

Só move arquivo e acerta import. Nenhuma classe nova.

Destino: a árvore de `__test__` acima. `src/backend/test/` e `modules/documents/test-helpers/` esvaziam. `generate-docx.superdoc.test.ts` vai para `__test__/contracts/services/` e segue fora do `npm test`, na config `vitest.superdoc.config.ts`.

Pronto quando: `npm test` verde, nenhum `*.test.ts` fora de `src/backend/__test__`, e o build não emite esses arquivos.

### Fatia 0. Tipos do Express e erro global

Tirar `express.d.ts`. Passar o `tsconfig` a enxergar `@types/express`. Criar `shared/errors.ts` e `shared/error-handler.ts`. Montar o handler no `createApp` depois das rotas. As rotas antigas continuam respondendo sozinhas. O handler só pega o que hoje cai em `next(err)` sem corpo JSON.

Pronto quando: `npm test` verde e um throw de `NotFoundError` numa rota temporária de teste devolve `{ error: { code: "not_found" } }` com 404.

### Fatia 1. Dobro do motor DOCX, antes de mover regra

Criar `ports/docx-engine.ts` e `infrastructure/superdoc-engine.ts` movendo o corpo de `superdoc-runtime.ts`. `createDocumentsModule({ docxEngine })` existe, mesmo que os services ainda sejam função.

`setup-mocks.ts` deixa de mockar `withSuperDocTextFromBuffer` e `withSuperDocDocumentFromBuffer`. Passa um fake de `DocxEngine` para a factory. O `vi.mock('@superdoc/sdk')` que recusa carregar o SDK no `npm test` fica.

`boundary.test.ts` dos dois módulos fica skipped nesta fatia e na seguinte. Volta na fatia 6, apontando para as pastas novas.

Pronto quando: `templates.analyze` e `templates.generate` passam sem mockar o caminho antigo do runtime.

### Fatia 2. Repository e TemplateService

Mover `connection.ts`, `env-guard.ts`, `migrate.ts` e `migrations/` para `shared/db`. A factory abre o `SqliteDatabase` e entrega a conexão ao `TemplateRepository`.

Extrair o SQL de `confirm-template`, `list-templates`, `get-template-detail`, `get-template-docx`, `delete-template` e `load-template-for-generation` para `TemplateRepository`.

`TemplateService` assume confirm, list, detail, docx e delete. Lança as classes da fatia 0. Os handlers em `templates.ts` passam a chamar o service e a deixar o error handler escrever o JSON. Apagar o ternário `outcome.ok ? outcome.body : outcome.body`.

Apagar `load-template-for-generation.test.ts`. O efeito fica em `templates.persist` e `templates.generate`. Reescrever `confirm-template.test.ts` e `get-template-detail.test.ts` para construir `TemplateService` com o repository real sobre SQLite de teste. Assert continua sendo linha gravada, contagem de campos e `title_taken`.

Pronto quando: listar, detalhe, docx, apagar e confirmar passam pela classe, e nenhum desses services devolve `status`.

### Fatia 3. Geração

`GenerateDocxService` com repository e `DocxEngine`. `buildEffectiveValues` continua função, chamada pelo service. Controller só envia o buffer, o content-type e o `Content-Disposition`.

`generate-docx.test.ts` constrói o service em `__test__/contracts/services/`. `generate-docx.superdoc.test.ts` continua na suíte `test:superdoc`, agora contra `SuperDocEngine`. O teste HTTP é `__test__/contracts/routes/contracts.generate.test.ts`: o fake de `Analysis` não é chamado. A afirmação “gerar não chama IA” permanece.

### Fatia 4. Análise e sugestão na borda de documentos

`ports/analysis.ts` e `infrastructure/ai-analysis-adapter.ts`. O adapter chama as classes do módulo `ai` (ainda funções até a fatia 5, se a ordem apertar: o adapter pode chamar a facade atual e a fatia 5 troca o miolo).

`AnalyzeUploadService` e `SuggestSnippetService`. Some o remap de `validation_error` para `provider_unavailable`. `analyze-upload.test.ts` passa a injetar `DocxEngine` e `Analysis` no construtor. O caso “arquivo acima de 2 MB não chama análise” fica. O assert deixa de exigir `outcome.status`.

Spies de `templates.analyze.test.ts` e `templates.suggest-field.test.ts` apontam para o port, não para `analyzeDocumentFacade`.

### Fatia 5. IA em classes

`AnalyzeService`, `SuggestFieldService`, `ProviderRegistry`, `InternalAnalyzeController` e `InternalSuggestFieldController`. `routes/internal.routes.ts` só registra. `ai/index.ts` exporta as classes e a factory. Some `contextHasNoToolsOrHistory` e o teste que só a sustenta. `builder.test.ts` passa a olhar `instruction`, catálogo e o marcador `<<<UNTRUSTED_CONTRACT_TEXT>>>` no valor que o provider realmente recebe.

`internal.analyze.test.ts` e `internal.suggest-field.test.ts` ficam como estão no HTTP. Testes de `analyze.ts` e `suggest-field.ts` constroem a classe com um `AIProvider` falso, como já fazem via deps.

### Fatia 6. Fechar

`templates.routes.ts` só registra. `TemplatesController` reúne confirmar, listar, detalhe, download e apagar. Análise e sugestão ficam em controllers próprios. A geração sai para `modules/contracts/` em `POST /contracts/:templateId`. `InternalAiController` reúne as duas rotas internas. `express.d.ts` já foi. Shutdown chama `closeDb()`. Health continua o corpo atual. Não promete checar SuperDoc nesta leva.

Reativar os testes de fronteira: `better-sqlite3` só em `shared/db`. Em `documents`, proibido `@ai-sdk/*` e nome de chave; o SQL de template só em `repositories/`. Em `ai`, proibido `better-sqlite3`, `shared/db`, `superdoc` e `modules/documents`.

Apagar funções que não têm mais caller: facades soltas, `getDb()` dentro de service, `errors.ts` antigo.

### Fora desta leva

Login, papéis, Redis, troca de banco, mudar o JSON de sucesso para `{ status, data }`, fila no SuperDoc, índice em `merge_field.template_id`, `WAL`. Fila do SuperDoc é risco conhecido de concorrência. Não entra aqui para a migração não misturar comportamento com estrutura.

## Esforço

6 a 9 dias de uma pessoa, suíte verde entre fatias. A fatia 0 e a fatia 1 são as que mais estouram, por causa do stub de tipos do Express e do mock global do SuperDoc.
