---
id: "0019"
title: "Refactor do backend em camadas com orientação a objetos"
type: technical
status: done
priority: alta
created: 2026-12-10
tags: [backend, refactor]
attachments: []
depends_on: ["0008", "0012", "0013", "0014", "0015", "0016", "0017", "0018"]
refs:
  - .ai/product/architecture/backend-layered-refactor.md
  - .ai/product/architecture/architecture.md#padrões-de-desenvolvimento
  - ADR 0001
  - ADR 0007
  - ADR 0008
---

# US 0019 — Refactor do backend em camadas com orientação a objetos

## Narrativa

**Como** time de desenvolvimento do backend
**Quero** documentos e IA em controller fino, service, repository, portas e erro de domínio, com injeção no construtor
**Para** manter o contrato HTTP que o frontend já consome e deixar cada regra num lugar só

## Critérios de aceitação

Os cenários CA01 a CA08 seguem a ordem das fatias do plano aceito. O aceite é o estado final: todos os cenários verdadeiros juntos. Quem implementa mantém a suíte verde ao fim de cada fatia; um cenário não pede para sobrar o estado temporário da fatia (rota de prova, teste de fronteira skipped, “ainda sem classe”).

Comando da suíte, o de `project.mdc`:

`docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test`

```gherkin
Scenario: CA01 — Fatia inicial: a suíte mora num diretório só
  Given o backend desta US
  When corro o comando de npm test de project.mdc
  And inspeciono a árvore de src/backend e o tsconfig do backend
  Then a suíte termina com sucesso
  And todo *.test.ts está em src/backend/__test__/
  And não há *.test.ts ao lado de controller, service, repository ou provider
  And src/backend/test/ e modules/documents/test-helpers/ não guardam mais teste
  And o tsconfig do backend exclui **/__test__/**
  And o include do Vitest continua achando src/backend/**/*.test.ts e **/*.superdoc.test.ts
  And setupFiles aponta para src/backend/__test__/setup-mocks.ts
  And generate-docx.superdoc.test.ts está em src/backend/__test__/documents/services/ e não entra no npm test
  And docker compose run --rm app npm run build não emite arquivo de __test__ em dist
```

```gherkin
Scenario: CA02 — Fatia 0: erro de domínio e um handler
  Given shared/errors.ts com FileUnreadableError, ValidationError, EmptyFieldError, TitleTakenError, NoAcceptedFieldError, ProviderUnavailableError e NotFoundError
  And cada classe carrega o code do contrato e o status que o handler escreve
  And shared/error-handler.ts está montado no createApp depois das rotas
  And express.d.ts não existe e o tsconfig enxerga @types/express
  When a suíte pede um template que não existe
  Then a resposta é HTTP 404 e o corpo é { "error": { "code": "not_found", "message": "<texto>" } }
  And só error-handler.ts escreve res.status().json({ error: { code, message } })
  And falha fora dessas classes vira HTTP 500 com log e sem stack no corpo
  And não resta rota temporária criada só para provar o handler
  And o comando de npm test de project.mdc termina com sucesso
```

```gherkin
Scenario: CA03 — Fatia 1: porta DocxEngine injetada na factory
  Given ports/docx-engine.ts e infrastructure/superdoc-engine.ts com o corpo que era de superdoc-runtime.ts
  And createDocumentsModule recebe docxEngine no construtor das classes que leem ou gravam DOCX
  When corro o comando de npm test de project.mdc
  Then templates.analyze e templates.generate passam sem mockar withSuperDocTextFromBuffer nem withSuperDocDocumentFromBuffer
  And setup-mocks.ts entrega um DocxEngine falso pela factory
  And o vi.mock('@superdoc/sdk') que recusa carregar o SDK no npm test continua
  And não há container de injeção por string
```

```gherkin
Scenario: CA04 — Fatia 2: shared/db, TemplateRepository e TemplateService
  Given connection.ts, env-guard.ts, migrate.ts e migrations/ estão em src/backend/shared/db/
  And 0001_initial.sql mudou de pasta e não mudou de conteúdo
  And app.ts abre um SqliteDatabase, entrega a conexão a createDocumentsModule e chama close() no shutdown
  When corro o comando de npm test de project.mdc
  And inspeciono o SQL de template e merge_field
  Then TemplateRepository é o único lugar com SQL de template e de merge_field
  And a transação do insert está no repository
  And o repository devolve null quando não acha e não escolhe código HTTP
  And o método que antes era loadTemplateForGeneration é do repository
  And baixar o blob não carrega a lista de merge fields
  And TemplateService, com confirm, list, getDetail, getDocx e delete, lança erro de shared/errors.ts
  And nenhum método desses services devolve status HTTP
  And o model Template não cria tabela e não abre SQLite
  And o módulo ai não recebe a conexão e não importa shared/db
  And shared/db é a única pasta que importa better-sqlite3
  And APP_ENV=test com caminho em /data continua recusado por env-guard.ts
  And não existe load-template-for-generation.test.ts
  And o teste de confirm e o de detalhe constroem TemplateService com o repository real sobre o SQLite de teste
  And o assert continua sendo linha gravada, contagem de campos e title_taken
  And sumiu o ternário outcome.ok ? outcome.body : outcome.body nas rotas de template
```

```gherkin
Scenario: CA05 — Fatia 3: geração por GenerateDocxService
  Given GenerateDocxService recebe TemplateRepository, DocxEngine e as utils de valor efetivo no construtor
  And buildEffectiveValues continua função, chamada pelo service
  When corro o comando de npm test de project.mdc
  And inspeciono o teste HTTP de POST /contracts/:templateId
  Then template ausente chega como NotFoundError e o handler responde 404 not_found
  And campo vazio continua empty_field e campo desconhecido continua validation_error
  And falha do motor chega como FileUnreadableError, com a causa no log e sem stack no corpo
  And o controller só envia o buffer, o content-type e o Content-Disposition
  And GenerateDocxService não devolve status HTTP
  And o fake de Analysis não é chamado ao gerar
  And generate-docx.superdoc.test.ts, na config vitest.superdoc.config.ts, exerce SuperDocEngine
```

```gherkin
Scenario: CA06 — Fatia 4: análise e sugestão atrás da porta Analysis
  Given ports/analysis.ts e infrastructure/ai-analysis-adapter.ts
  And AnalyzeUploadService recebe DocxEngine e Analysis no construtor
  And SuggestSnippetService recebe Analysis no construtor
  And o adapter chama o módulo ai por modules/ai/index.ts
  When corro o comando de npm test de project.mdc
  Then arquivo acima de 2 MB ou extração que falha não chama Analysis
  And AnalyzeUploadService e SuggestSnippetService lançam erro de domínio e não devolvem status
  And o remap que transformava validation_error em provider_unavailable dentro de analyze-upload não existe
  And, se a porta Analysis devolve validation_error, POST /templates/analyze responde 422 com esse code
  And timeout, falha do provider, texto longo demais e provider sem chave continuam provider_unavailable em 422
  And os spies de templates.analyze e templates.suggest-field apontam para a porta Analysis, não para analyzeDocumentFacade
```

```gherkin
Scenario: CA07 — Fatia 5: IA em classes
  Given AnalyzeService, SuggestFieldService, ProviderRegistry e InternalAiController
  And o catálogo e o ProviderRegistry entram no construtor
  And AIProvider segue interface com analyze e suggestField
  When corro o comando de npm test de project.mdc
  And inspeciono modules/ai/routes/internal.routes.ts e modules/ai/index.ts
  Then a rota só registra POST /internal/ai/analyze e POST /internal/ai/suggest-field
  And InternalAiController cobre essas duas rotas, não contém SQL e não escolhe status de regra; passa next(error)
  And ProviderRegistry substitui o switch de registry.ts e devolve null quando a chave não existe
  And ai/index.ts exporta as classes e createAiModule, e não exporta provider concreto para documentos
  And documentos não importam provider concreto
  And não existe contextHasNoToolsOrHistory nem teste que só a sustentava
  And o teste do builder olha instruction, o catálogo e o marcador <<<UNTRUSTED_CONTRACT_TEXT>>> no valor que o provider recebe
  And internal.analyze e internal.suggest-field continuam provando o HTTP
  And o teste de analyze e o de suggest-field constroem a classe com um AIProvider falso
```

```gherkin
Scenario: CA08 — Fatia 6: controllers, composição e fronteira
  Given TemplatesController cobre confirmar, listar, detalhe, download e apagar
  And AnalyzeTemplateController e SuggestFieldController continuam uma rota cada
  And ContractsController cobre POST /contracts/:templateId
  And templates.routes.ts e contracts.routes.ts não têm handler inline
  And app.ts compõe por createDocumentsModule, createContractsModule e createAiModule, com dependência no construtor
  When corro o comando de npm test de project.mdc
  And inspeciono modules/, shared/db e as utils
  Then nenhum controller contém SQL e nenhum escolhe status de regra
  And o status de sucesso (201 ao confirmar, 200 ao ler, corpo binário ao gerar e ao baixar) pode sair do controller
  And o status de regra sai só da classe em shared/errors.ts via error-handler.ts
  And amountInWordsFromUsdString, buildEffectiveValues e applyMergeFieldTags continuam funções, em modules/contracts/utils/
  And htmlToPlainText, sanitizeTemplateFilename e deriveMergeFieldLayout continuam funções em modules/documents/utils/
  And o teste de fronteira varre modules/ e shared/db, ignora __test__ e está ativo
  And better-sqlite3 só aparece em shared/db
  And em documents é proibido @ai-sdk/* e nome de chave de provider
  And o SQL de template e merge_field em documents só aparece em repositories/
  And em ai é proibido better-sqlite3, shared/db, superdoc e modules/documents
  And não restam facade solta, getDb() dentro de service nem o errors.ts antigo de documents
  And GET /health mantém o corpo que a suíte já espera e não passa a checar SuperDoc
  And modules/contracts/ guarda a geração: controller, service, schema e as utils exclusivas dela
  And o SQL de template continua só em documents/repositories/template.repository.ts
  And o shutdown fecha o SQLite aberto em shared/db
```

```gherkin
Scenario: CA09 — As rotas da porta 8080 continuam as mesmas
  Given o Express único da porta 8080, como no ADR 0007
  When corro o comando de npm test de project.mdc
  Then a suíte HTTP exercita, com o mesmo método, POST /templates/analyze
  And POST /templates/suggest-field
  And POST /templates
  And POST /contracts/:templateId
  And GET /templates/:templateId/docx
  And GET /templates/:templateId
  And GET /templates
  And DELETE /templates/:id
  And POST /internal/ai/analyze
  And POST /internal/ai/suggest-field
  And GET /health
  And a geração continua sem aceitar provider
  And /internal/* continua fora do contrato do navegador, como no ADR 0008
```

```gherkin
Scenario: CA10 — O corpo de erro e os codes não mudam
  Given o contrato de architecture.md, seção Padrões de desenvolvimento
  When a suíte HTTP provoca cada code de regra
  Then o JSON é { "error": { "code", "message" } }
  And message é texto humano, sem stack
  And file_unreadable, validation_error, empty_field, title_taken, no_accepted_field e provider_unavailable respondem 422
  And not_found responde 404
  And o corpo de sucesso não vira { "status", "data" }
```

```gherkin
Scenario: CA11 — Validação e título repetido continuam 422
  Given um POST /templates com título já gravado
  And um POST /contracts/:templateId com provider no JSON ou com chave de values desconhecida
  And um POST /templates/analyze com provider inválido
  When corro o comando de npm test de project.mdc
  Then title_taken responde 422, não 409, e não grava a segunda linha
  And esses validation_error respondem 422, não 400
```

```gherkin
Scenario: CA12 — Geração e download continuam DOCX binário
  Given um template confirmado e values que cobrem os merge fields
  When a suíte pede POST /contracts/:templateId e GET /templates/:templateId/docx
  Then as duas respostas são DOCX binário, com content-type de documento
  And nenhuma das duas é JSON de sucesso
  And GET /templates/:templateId/docx não chama Analysis
```

```gherkin
Scenario: CA13 — Listagem limitada a 100 e upload limitado a 2 MB
  Given mais de 100 templates confirmados no SQLite de teste
  When a suíte pede GET /templates
  Then a resposta traz no máximo 100 itens, os mais novos primeiro
  When a suíte envia arquivo maior que 2 MB para POST /templates/analyze
  Then a resposta é 422 file_unreadable
  And Analysis não é chamada
  And POST /templates com arquivo vazio, acima de 2 MB ou sem magic PK não grava linha
```

```gherkin
Scenario: CA14 — O frontend não muda de payload
  Given os corpos que o cliente já envia: multipart em analyze, suggest-field e confirm; JSON de values na geração, sem provider
  When inspeciono o diff desta US e corro o comando de npm test de project.mdc
  Then nenhum arquivo em src/frontend/ muda por esta US
  And a suíte HTTP aceita esses corpos com os mesmos codes de sucesso e de erro
```

```gherkin
Scenario: CA15 — Lint, build e suíte no banco isolado
  Given APP_ENV=test e SQLITE_PATH=/tmp/suite.sqlite
  When corro docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test
  And docker compose run --rm app npm run lint
  And docker compose run --rm app npm run build
  Then os três comandos terminam com sucesso
  And a suíte não abre /data/app.sqlite nem o volume document-data
```

## Regras de negócio

Nenhuma regra nova. As regras abaixo já valem no contrato HTTP e só mudam de lugar: saem de função solta e passam para service, model ou classe de erro.

- Upload vazio, acima de 2 MB ou sem magic `PK` não grava e responde `file_unreadable`.
- Título já usado responde `title_taken` e não grava a segunda linha.
- Confirmar sem campo aceito responde `no_accepted_field`. Nomes de campo repetidos no mesmo template continuam inválidos.
- Na geração, campo vazio é `empty_field`, chave desconhecida é `validation_error`, template ausente é `not_found`, motor que falha é `file_unreadable`.
- A listagem devolve no máximo 100 templates.
- A geração não aceita `provider`.
- Falha de provider, timeout, texto longo demais e provider sem chave são `provider_unavailable`.

O plano aceito tira uma tradução, sem criar code: `POST /templates/analyze` deixa de reescrever `validation_error` vindo da porta Analysis como `provider_unavailable`. Os dois codes seguem no contrato e seguem 422.

## Fora desta US

- Login, papéis, Redis, Postgres, Mongo, cache e rate limit.
- Trocar o JSON de sucesso para `{ status, data }`.
- Fila do SuperDoc, índice novo em `merge_field.template_id` e `WAL`.
- Mudança de frontend, de payload ou de rota.
- Fastify, JWT e container de injeção por string. A factory tipada é o composition root.
- US funcional e cobertura nova de PRD. Esta US não entrega F01–F07.
- Dockerfile, `docker-compose.yml`, reescrita de `architecture.md`, mudança de status de ADR e preenchimento de `project.mdc`.

## Anexos

- [Plano aceito](../../product/architecture/backend-layered-refactor.md)

## Notas

- Plano aceito pelo humano em 2026-12-10. Não reabre ADR 0001 (módulos separados), ADR 0007 (um Express na 8080) nem ADR 0008 (rota interna de teste e chamada in-process; documentos importam `modules/ai/index.ts`, sem `fetch` e sem `AI_SERVICE_URL`).
- A fonte de camadas é a skill `nodejs-backend-patterns`: controller fino, service, repository, erro de domínio, injeção no construtor. O que a skill também descreve e este trabalho deixa de fora está em Fora desta US.
- Ordem de implementação: CA01, CA02, CA03, CA04, CA05, CA06, CA07, CA08. Nas fatias 1 e 2 o teste de fronteira fica skipped; no estado aceito (CA08) ele volta ativo. A rota temporária da fatia 0 não permanece.
- Teste vermelho por import ou função removida se corrige no teste. Não se recria o export antigo para o teste compilar.
- O catálogo da IA continua `published.json`, fora do banco. Tabela nova de outro módulo, quando existir, entra como `0002_....sql` no mesmo histórico. Não nesta US.
- Esforço indicado no plano: 6 a 9 dias de uma pessoa, com a suíte verde entre fatias. A fatia 0 e a fatia 1 são as de maior risco, pelo stub de tipos do Express e pelo mock global do SuperDoc.
