---
status: draft
us: "0019"
project: contracts-connected
solution: 1
---

# Plano: US 0019 — Backend em camadas

Solução aprovada: **Solução 1 — fatias do plano, classe base `DomainError`, função antiga apagada na mesma fatia** ([spec.md](./spec.md), [decisions.md](./decisions.md)). A ordem é a do [plano de arquitetura aceito](../../../../product/architecture/backend-layered-refactor.md): fatia inicial, 0, 1, 2, 3, 4, 5, 6. O aceite é o estado final. A suíte fica verde no fim de cada fatia. Rota de prova, teste de fronteira skipped e função antiga mantida só para o teste compilar não permanecem.

Escopo do plano original: backend (`src/backend`) e o path de `setupFiles` em `vitest.config.ts`. Sem `design-spec.md` e sem `prototypes/`.

Ajuste de 2026-12-12, pedido pelo humano depois do fechamento: `TemplatesController` reúne as cinco rotas de cadastro; `AnalyzeTemplateController` e `SuggestFieldController` permanecem; a geração vai para `modules/contracts/` em `POST /contracts/:templateId`, com o mesmo corpo e a mesma resposta; `src/frontend/src/api/templates.ts` troca só esse caminho; `InternalAiController` reúne as duas rotas internas. O que só a geração usa vai junto: `GenerateDocxService`, `generate-body`, `buildEffectiveValues`, `amountInWordsFromUsdString` e `applyMergeFieldTags`. `TemplateRepository`, `DocxEngine` e `sanitizeTemplateFilename` ficam em documents. O estado alvo está na spec e no plano de arquitetura.

Este plano não edita `spec.md`, `demand.md`, `decisions.md`, `lessons.md` nem o backlog. Não implementa código.

## Repositório

| Path | Papel | Agente | Branch de integração | Branch da demanda |
|---|---|---|---|---|
| `.` | backend e frontend; esta US só altera backend e `vitest.config.ts` | `developer` | `main` | `feature/0019-backend-layered-refactor` |

**Git:** o desenvolvedor cria a branch. Este plano não troca o checkout atual. Seguir [git.md](../../../../../.cursor/skills/demand-flow/references/git.md): se o HEAD não for `main` ou a árvore não estiver limpa, usar worktree a partir de `origin/main`. Não fazer stash e não trocar a branch de um checkout sujo. Commits ficam com o `delivery-engineer` depois do QA. Durante o desenvolvimento, uma entrada em `changes.md` ao fim de cada fatia.

```bash
git fetch origin main
git status --porcelain
git rev-parse --abbrev-ref HEAD
```

Worktree, quando o checkout não puder mudar:

```bash
git worktree add -b feature/0019-backend-layered-refactor <raiz>/.worktrees/US0019-backend-layered-refactor/. origin/main
```

Se `feature/0019-backend-layered-refactor` já existir, continuar nela. Não recriar e não dar reset.

## Restrições já fechadas

- Um Express na 8080 (ADR 0007). Documentos e IA continuam módulos separados (ADR 0001). Documentos importam só `modules/ai/index.ts`, sem `fetch` e sem `AI_SERVICE_URL` (ADR 0008).
- Injeção por construtor e factories `createDocumentsModule` / `createAiModule`. `createApp` recebe os routers já montados. Sem container de injeção por string.
- `DomainError` com `code` e `statusCode`. As sete subclasses: `FileUnreadableError`, `ValidationError`, `EmptyFieldError`, `TitleTakenError`, `NoAcceptedFieldError`, `ProviderUnavailableError`, `NotFoundError`. O handler é o único que escreve `res.status().json({ error: { code, message } })` no estado final.
- HTTP 500: `{ "error": { "code": "internal_error", "message": "An unexpected error occurred." } }`, sem `err.message` e sem stack. Log no stderr.
- `POST /templates/suggest-field` continua `application/json`.
- Magic `PK` na confirmação: os dois primeiros bytes `PK`. Mensagem `"The uploaded file could not be read."`. Não exige `PK\x03\x04`. Não antecipa essa checagem na análise.
- `mergeFields: []` continua 422 `validation_error` com `"mergeFields must be a non-empty array of fields."`. `NoAcceptedFieldError` existe e não tem caller de produção. O teste do handler pode lançá-la; nenhuma rota passa a emiti-la.
- Nomes de merge field repetidos continuam gravados. Sem `UNIQUE` novo, sem code novo, sem message nova.
- Payload inválido de `POST /internal/ai/analyze` e `POST /internal/ai/suggest-field` passa de 400 para 422 na fatia 5. `code` e `message` permanecem (`"Invalid analyze request payload."`, `"Invalid suggest-field request payload."`).
- O remap de `validation_error` para `provider_unavailable` em `analyze-upload` sai na fatia 4.
- Mensagens humanas que as rotas já devolvem permanecem literais. Sucesso não vira `{ status, data }`.
- `GET /health` permanece `{ status: "ok", documents: { mounted: true }, ai: { mounted: true } }` e não consulta SuperDoc.
- `0001_initial.sql` muda de pasta e não muda de conteúdo. Sem `0002`. Catálogo continua `published.json`.
- `APP_ENV=test` com caminho em `/data` continua recusado. Suíte em `/tmp`. Nunca `/data/app.sqlite`.
- Teste vermelho por import ou função removida se corrige no teste. Não se recria o export antigo.
- Utils continuam funções, em `utils/`, sem classe: `amountInWordsFromUsdString`, `htmlToPlainText`, `sanitizeTemplateFilename`, `buildEffectiveValues`, `deriveMergeFieldLayout`, `applyMergeFieldTags`.
- Sem pacote npm novo. Sem mudança em Dockerfile, `docker-compose.yml`, `architecture.md`, ADR ou `project.mdc`.
- `modules/contracts/` não ganha arquivo.

## Comandos

No fim de **cada** fatia (T1–T8):

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test
```

Build, quando a tarefa pedir:

```bash
docker compose run --rm app npm run build
```

Lint, no fechamento:

```bash
docker compose run --rm app npm run lint
```

SuperDoc, na fatia 3 e no fechamento. Fica fora do `npm test`:

```bash
docker compose run --rm app npm run test:superdoc --workspace src/backend
```

## Ordem

```
T0 → T1 → T2 → T3 → T4 → T5 → T6 → T7 → T8 → T9
```

| Tarefa | Fatia | Foco | Destrava |
|---|---|---|---|
| T0 | — | Branch `feature/0019-backend-layered-refactor` | T1 |
| T1 | inicial | Testes em `src/backend/__test__/` | T2 |
| T2 | 0 | `DomainError`, handler, tipos do Express | T3 |
| T3 | 1 | Porta `DocxEngine` e factory | T4 |
| T4 | 2 | `shared/db`, `TemplateRepository`, `TemplateService`, magic `PK` | T5 |
| T5 | 3 | `GenerateDocxService` | T6 |
| T6 | 4 | Porta `Analysis`; some o remap | T7 |
| T7 | 5 | IA em classes; 400 interno vira 422 | T8 |
| T8 | 6 | Controller único, utils, fronteira ativa, shutdown | T9 |
| T9 | — | Lint, build, `npm test`, SuperDoc, `changes.md` | QA |

Não paralelizar fatias. Não pular para o controller antes da T8.

---

## T0 — Branch

**Depende de:** `origin/main`.

**Repositório `.`**

1. Criar ou continuar `feature/0019-backend-layered-refactor` como na seção Git.
2. Não alterar `src/frontend/`.

**Validação:** `git rev-parse --abbrev-ref HEAD` imprime `feature/0019-backend-layered-refactor` no checkout ou no worktree em que o código vai ser escrito.

**Rastreio:** padrão `feature/<ID>-<slug>` de `project.mdc`.

---

## T1 — Fatia inicial: suíte num diretório só

**Depende de:** T0.

Só move arquivo e acerta import. Nenhuma classe nova. Nenhum comportamento HTTP novo.

**Repositório `.`**

| Origem | Destino |
|---|---|
| `src/backend/test/setup-mocks.ts` | `src/backend/__test__/setup-mocks.ts` |
| `src/backend/test/helpers/extract-docx-text.ts` | `src/backend/__test__/helpers/extract-docx-text.ts` |
| `src/backend/modules/documents/test-helpers/build-docx.ts` | `src/backend/__test__/helpers/build-docx.ts` |
| `src/backend/modules/documents/test-helpers/build-docx-with-content-controls.ts` | `src/backend/__test__/helpers/build-docx-with-content-controls.ts` |
| `modules/documents/boundary.test.ts` | `__test__/documents/boundary.test.ts` |
| `modules/documents/routes/*.test.ts` | `__test__/documents/routes/` |
| `modules/documents/schemas/generate-body.test.ts` | `__test__/documents/schemas/` |
| `modules/documents/services/*.test.ts` | `__test__/documents/services/` |
| `modules/ai/boundary.test.ts` | `__test__/ai/boundary.test.ts` |
| `modules/ai/routes/*.test.ts` | `__test__/ai/routes/` |
| `modules/ai/services/*.test.ts` | `__test__/ai/services/` |
| `modules/ai/providers/*.test.ts` | `__test__/ai/providers/` |
| `modules/ai/context/builder.test.ts` | `__test__/ai/context/` |
| `modules/ai/catalog/load.test.ts` | `__test__/ai/catalog/` |
| `modules/documents/db/migrate.test.ts` | `__test__/db/migrate.test.ts` |
| `modules/documents/db/env-guard.test.ts` | `__test__/db/env-guard.test.ts` |

Os paths de `modules/` e `db/` acima são relativos a `src/backend/`. `generate-docx.superdoc.test.ts` vai para `__test__/documents/services/` e continua fora do `npm test`.

| Arquivo | Ação |
|---|---|
| `vitest.config.ts` | `setupFiles` passa a `src/backend/__test__/setup-mocks.ts`. Include e exclude não mudam: `src/backend/**/*.test.ts` continua; `**/*.superdoc.test.ts` continua excluído do `npm test`. Specs do frontend permanecem. |
| `vitest.superdoc.config.ts` | Include `src/backend/**/*.superdoc.test.ts` permanece. |
| `src/backend/tsconfig.json` | `exclude` ganha `**/__test__/**`. |
| `src/backend/test/` e `src/backend/modules/documents/test-helpers/` | Apagar depois que não restar arquivo. |

Atualizar imports relativos dos testes e helpers movidos. Não mudar asserção.

**Validação:** o comando de `npm test` da seção Comandos termina com sucesso. Não há `*.test.ts` fora de `src/backend/__test__/`. `docker compose run --rm app npm run build` termina com sucesso e `dist/` não contém `__test__`.

**Rastreio:** RF01.

---

## T2 — Fatia 0: erro de domínio e tipos do Express

**Depende de:** T1.

As rotas atuais continuam escrevendo o próprio JSON. O handler só recebe o que chegar em `next(err)`. Não criar rota de prova.

**Repositório `.`**

| Arquivo | Ação |
|---|---|
| `src/backend/shared/errors.ts` | Novo. `DomainError` com `code` e `statusCode`. Sete subclasses, com os codes e os HTTP da spec. `NoAcceptedFieldError` exportada e sem uso em rota ou service. |
| `src/backend/shared/error-handler.ts` | Novo. `instanceof DomainError` escreve `{ error: { code, message } }` com `Content-Type: application/json; charset=utf-8`. Qualquer outro erro: 500 `internal_error`, message fixa, log no stderr, sem stack no corpo. |
| `src/backend/__test__/shared/error-handler.test.ts` | Novo. Chama o middleware com `NotFoundError`, com `NoAcceptedFieldError` e com `Error` genérico. Não sobe servidor. |
| `src/backend/app.ts` | Monta o handler depois dos routers de documents e de ai. Não muda `GET /health`, proxy nem estático. |
| `src/backend/express.d.ts` | Apagar. |
| `src/backend/tsconfig.json` | Tira `express.d.ts` do `include`. `compilerOptions.types` inclui `node` e `express`. |

Corrigir os call sites que o stub local mascarava, contra `@types/express` e `@types/multer` já instalados. Não mudar status, code nem message das rotas.

**Validação:** `npm test` verde. O teste do handler vê 404 `not_found`, 422 `no_accepted_field` só nesse teste, e 500 `internal_error` sem stack. `npm run build` verde. `express.d.ts` não existe.

**Rastreio:** RF02, D1, D3, D5.

---

## T3 — Fatia 1: porta `DocxEngine`

**Depende de:** T2.

**Repositório `.`**

| Arquivo | Ação |
|---|---|
| `src/backend/modules/documents/ports/docx-engine.ts` | Novo. `extractPlainText(buffer)` e `fillAndExport(buffer, apply)`. Sem status HTTP. |
| `src/backend/modules/documents/infrastructure/superdoc-engine.ts` | Novo. Corpo de `superdoc-runtime.ts`, inclusive warmup. `listen` chama o warmup nessa classe. Shutdown não passa a dar `dispose`. |
| `src/backend/modules/documents/services/superdoc-runtime.ts` | Apagar quando não houver caller. |
| `src/backend/modules/documents/services/extract-docx-text.ts` | Passa a usar o `DocxEngine` injetado. A função some quando o service da fatia 4 absorver a extração; nesta fatia ela não devolve status. |
| `src/backend/modules/documents/index.ts` | `createDocumentsModule({ docxEngine })` entrega o router. Services ainda podem ser função, recebendo o engine por argumento. |
| `src/backend/app.ts` | Produção instancia `SuperDocEngine` e passa o router montado a `createApp`. |
| `src/backend/__test__/helpers/create-test-app.ts` | Novo. Monta o módulo com o `DocxEngine` falso e chama `createApp`. |
| `src/backend/__test__/setup-mocks.ts` | Mantém `vi.mock('@superdoc/sdk')` que recusa carregar o SDK, e a limpeza das chaves. Deixa de mockar `withSuperDocTextFromBuffer` e `withSuperDocDocumentFromBuffer`. Exporta o fake com o comportamento que esses mocks tinham: texto sintético na extração, buffer que começa com `PK` na geração. |
| Testes HTTP de documents e ai | Passam a obter o app pelo helper. Não chamam `createApp()` sem routers. |
| `__test__/documents/boundary.test.ts` e `__test__/ai/boundary.test.ts` | `describe.skip` até a T8. |

Não introduzir container por string. Não mudar o contrato de análise nem de geração.

**Validação:** `npm test` verde. `templates.analyze` e `templates.generate` passam sem mock das duas funções antigas. Os dois boundary tests estão skipped, não apagados.

**Rastreio:** RF03.

---

## T4 — Fatia 2: `shared/db`, repository e `TemplateService`

**Depende de:** T3.

**Repositório `.`**

| Arquivo | Ação |
|---|---|
| `src/backend/shared/db/connection.ts` | Novo. `SqliteDatabase` abre o arquivo, liga `foreign_keys`, expõe a conexão. Sem singleton usado por service. |
| `src/backend/shared/db/env-guard.ts` | Mover `env-guard.ts`. A recusa de `APP_ENV=test` com caminho em `/data` permanece, com o mesmo texto no stderr. |
| `src/backend/shared/db/migrate.ts` | Mover. Aplica `migrations/*.sql` na conexão recebida. |
| `src/backend/shared/db/migrations/0001_initial.sql` | Mover. Conteúdo idêntico. |
| `src/backend/modules/documents/db/` | Apagar quando não houver caller. |
| `src/backend/modules/documents/repositories/template.repository.ts` | Novo. Único SQL de `template` e `merge_field`. Transação no insert. `null` quando não acha. Não escolhe code HTTP. `SQLITE_CONSTRAINT_UNIQUE` propaga. Leitura de geração traz blob, título e campos. Leitura de download traz blob e título, sem `SELECT` em `merge_field`. Listagem `LIMIT 100`, `confirmed_at` descendente. |
| `src/backend/modules/documents/services/template.service.ts` | Novo. `confirm`, `list`, `getDetail`, `getDocx`, `delete`. Lança as classes de `shared/errors.ts`. Não devolve status. `confirm` rejeita vazio, acima de 2 MB e bytes iniciais diferentes de `PK` com `FileUnreadableError` e as messages já usadas. `UNIQUE(title)` vira `TitleTakenError`. |
| `src/backend/modules/documents/models/template.ts` | Novo. Tipos do template e do merge field. Não abre SQLite, não cria tabela, não rejeita nome repetido, não lança `NoAcceptedFieldError`. |
| `src/backend/modules/documents/schemas/confirm-multipart.ts` | Permanece a borda. `[]` continua `validation_error` com a message atual. |
| `src/backend/app.ts` | Abre um `SqliteDatabase`, passa a `createDocumentsModule`, chama `close()` no shutdown. O módulo `ai` não recebe a conexão. |
| `src/backend/package.json` | O `build` copia `shared/db/migrations` para `dist/shared/db/` e continua copiando `published.json`. |
| `src/backend/modules/documents/services/confirm-template.ts`, `list-templates.ts`, `get-template-detail.ts`, `get-template-docx.ts`, `delete-template.ts`, `load-template-for-generation.ts` | Apagar. Não deixar wrapper. |
| `__test__/documents/services/load-template-for-generation.test.ts` | Apagar. |
| `__test__/documents/services/confirm-template.test.ts` e `get-template-detail.test.ts` | Constroem `TemplateService` com o repository real no SQLite de teste. Assert de linha gravada, contagem de campos e `title_taken`. Não assertam `outcome.status`. |
| `__test__/documents/routes/templates.persist.test.ts` | Acrescenta o caso sem magic `PK`: 422 `file_unreadable`, contagem de `template` estável. O insert direto de SQL do caso dos 100 itens permanece. |
| `src/backend/modules/documents/routes/templates.ts` | Confirm, list, detail, docx e delete chamam `TemplateService` e `next(error)`. Some o ternário `outcome.ok ? outcome.body : outcome.body` nesses caminhos. Status de sucesso (201, 200, 204, binário do download) ainda pode sair da rota até a T8. |

O módulo `ai` não importa `shared/db`. `better-sqlite3` em produção só em `shared/db`. Os boundary tests continuam skipped.

**Validação:** `npm test` verde, inclusive título repetido 422 sem segunda linha, lista no máximo 100, e confirmação sem `PK` sem gravar. `npm run build` verde e `dist/shared/db/migrations/0001_initial.sql` existe. `rg "getDb\\(" src/backend/modules` não acha chamada em service.

**Rastreio:** RF04, RF11, RF13, D4, D5, D6.

---

## T5 — Fatia 3: `GenerateDocxService`

**Depende de:** T4.

**Repositório `.`**

| Arquivo | Ação |
|---|---|
| `src/backend/modules/documents/services/generate-docx.service.ts` | Novo. Recebe `TemplateRepository`, `DocxEngine` e `buildEffectiveValues` no construtor. Template ausente: `NotFoundError`. Campo vazio: `EmptyFieldError`. Chave desconhecida: `ValidationError`. Falha do motor: `FileUnreadableError` com a message `"The template file could not be processed."`. A causa vai ao stderr, exceto com `APP_ENV=test`. Não devolve status. Não chama `Analysis`. |
| `src/backend/modules/documents/services/build-effective-values.ts` | Continua função. O service a chama. Valor por extenso permanece aqui. |
| `src/backend/modules/documents/services/generate-docx.ts` | Apagar. |
| `src/backend/modules/documents/routes/templates.ts` | O handler de geração só envia buffer, content-type OOXML e `Content-Disposition: attachment; filename="..."`. Erro vai em `next(error)`. |
| `__test__/documents/services/generate-docx.test.ts` | Constrói o service. |
| `__test__/documents/routes/templates.generate.test.ts` | O fake de `Analysis` não é chamado. `provider` no JSON e chave desconhecida continuam 422 `validation_error`. |
| `__test__/documents/services/generate-docx.superdoc.test.ts` | Exerce `SuperDocEngine` na config `vitest.superdoc.config.ts`. |

**Validação:** `npm test` verde. `npm run test:superdoc --workspace src/backend` verde. Geração e download de teste continuam binário com content-type de DOCX. Download não chama análise.

**Rastreio:** RF05, RF11, RF12.

---

## T6 — Fatia 4: porta `Analysis`

**Depende de:** T5.

O adapter chama as funções ainda exportadas por `modules/ai/index.ts`. A T7 troca o miolo. No fim desta fatia o remap já não existe.

**Repositório `.`**

| Arquivo | Ação |
|---|---|
| `src/backend/modules/documents/ports/analysis.ts` | Novo. `analyze` e `suggestField` devolvem o corpo de sucesso ou lançam `ValidationError` / `ProviderUnavailableError`. Sem `status`. |
| `src/backend/modules/documents/infrastructure/ai-analysis-adapter.ts` | Novo. Importa só `modules/ai/index.ts`. Sem `fetch`. Sem `AI_SERVICE_URL`. |
| `src/backend/modules/documents/services/analyze-upload.service.ts` | Novo. Recebe `DocxEngine` e `Analysis`. Acima de 2 MB ou extração que falha: `FileUnreadableError`, e `Analysis` não é chamada. |
| `src/backend/modules/documents/services/suggest-snippet.service.ts` | Novo. Recebe `Analysis`. Lança erro de domínio. A borda de documentos continua respondendo `"snippet and provider are required."` em 422 `validation_error`. |
| `src/backend/modules/documents/services/analyze-upload.ts` e `suggest-snippet.ts` | Apagar, inclusive o remap `validation_error` → `provider_unavailable`. |
| `src/backend/modules/documents/routes/templates.ts` | Analyze e suggest-field chamam os services e `next(error)`. |
| `__test__/documents/services/analyze-upload.test.ts` | Injeta `DocxEngine` e `Analysis`. Não asserta `outcome.status`. O caso acima de 2 MB não chama `Analysis`. |
| `__test__/documents/routes/templates.analyze.test.ts` e `templates.suggest-field.test.ts` | Spies na porta `Analysis`, não em `analyzeDocumentFacade`. Um fake que lança `ValidationError` faz `POST /templates/analyze` responder 422 `validation_error` com a message da instância. Timeout, texto longo, provider sem chave e saída inválida continuam `provider_unavailable`. |

**Validação:** `npm test` verde. Busca em `src/backend/modules/documents` não acha o remap antigo.

**Rastreio:** RF06, D2.

---

## T7 — Fatia 5: IA em classes

**Depende de:** T6.

**Repositório `.`**

| Arquivo | Ação |
|---|---|
| `src/backend/modules/ai/services/analyze.service.ts` | Novo. Catálogo e `ProviderRegistry` no construtor. Não devolve status. Payload inválido lança `ValidationError` com `"Invalid analyze request payload."`. Texto acima de 8 mil caracteres, provider ausente, timeout e saída inválida: `ProviderUnavailableError`. |
| `src/backend/modules/ai/services/suggest-field.service.ts` | Novo. Mesma regra. Snippet inválido: `"Invalid suggest-field request payload."`. O caminho interno com snippet válido continua forçando provider `demo`. |
| `src/backend/modules/ai/providers/provider-registry.ts` | Novo. `ProviderRegistry` substitui o `switch` de `registry.ts` e devolve `null` quando a chave não existe ou o provider não está configurado. |
| `src/backend/modules/ai/providers/registry.ts` | Apagar. |
| `src/backend/modules/ai/providers/types.ts` | `AIProvider` permanece com `analyze` e `suggestField`. |
| `src/backend/modules/ai/controllers/internal-analyze.controller.ts` | Uma rota: `POST /analyze`. Sem SQL. Não escolhe status de regra. `next(error)`. |
| `src/backend/modules/ai/controllers/internal-suggest-field.controller.ts` | Uma rota: `POST /suggest-field`. Sem SQL. Não escolhe status de regra. `next(error)`. |
| `src/backend/modules/ai/routes/internal.routes.ts` | Só registra `POST /internal/ai/analyze` e `POST /internal/ai/suggest-field`. Substitui `routes/internal.ts`. |
| `src/backend/modules/ai/index.ts` | Exporta as classes e `createAiModule`. Não exporta provider concreto nem as facades. |
| `src/backend/modules/documents/infrastructure/ai-analysis-adapter.ts` | Passa a chamar as classes. Continua importando só `modules/ai/index.ts`. |
| `src/backend/modules/ai/services/analyze.ts` e `suggest-field.ts` | Apagar. |
| `src/backend/modules/ai/context/builder.ts` | Apagar `contextHasNoToolsOrHistory`. O marcador `<<<UNTRUSTED_CONTRACT_TEXT>>>` permanece. |
| `__test__/ai/context/builder.test.ts` | Olha `instruction`, o catálogo e o marcador no valor que o `AIProvider` falso recebe. Não resta teste que só chamava `contextHasNoToolsOrHistory`. |
| `__test__/ai/services/analyze.test.ts` e `suggest-field.test.ts` | Constroem a classe com um `AIProvider` falso. |
| `__test__/ai/routes/internal.analyze.test.ts` e `internal.suggest-field.test.ts` | Continuam provando o HTTP. O caso que esperava 400 passa a esperar 422, com o mesmo `code` e a mesma `message`. |

Documentos não importam `gemini.ts`, `groq.ts`, `demo.ts` nem `@ai-sdk/*`.

**Validação:** `npm test` verde. `rg "analyzeDocumentFacade|suggestFieldFacade|contextHasNoToolsOrHistory" src/backend` não acha produção nem teste.

**Rastreio:** RF07, RF10. Alinhamento 400 → 422.

---

## T8 — Fatia 6: controllers, composição e fronteira

**Depende de:** T7.

**Repositório `.`**

| Arquivo | Ação |
|---|---|
| `src/backend/modules/documents/controllers/*.controller.ts` | Uma classe por rota registrada em `templates.routes.ts`: analisar, sugerir, confirmar, listar, detalhe, docx, gerar e apagar. Cada uma extrai a entrada da sua rota, chama um service, faz `try/catch` e `next(error)`. Status de sucesso: 201 ao confirmar, 200 ao ler, 204 ao apagar, binário ao gerar e ao baixar. Não contém SQL e não escolhe status de regra. |
| `src/backend/modules/documents/routes/templates.routes.ts` | Só registra método e path. Substitui `routes/templates.ts`. Multer `LIMIT_FILE_SIZE` faz `next(new FileUnreadableError("The uploaded file exceeds the maximum size."))`. |
| `src/backend/modules/documents/utils/` | Mover as seis funções listadas nas restrições, sem classe em volta. Atualizar imports. |
| `src/backend/modules/documents/errors.ts` | Apagar. |
| `src/backend/app.ts` | Compõe `createDocumentsModule` e `createAiModule`. Fecha o `SqliteDatabase` no shutdown. Health, proxy e estático iguais. |
| `__test__/documents/boundary.test.ts` e `__test__/ai/boundary.test.ts` | Tirar o `skip`. A varredura cobre `modules/` e `shared/db`, ignora `__test__`. `better-sqlite3` só em `shared/db`. Em `documents`: proibido `@ai-sdk/*`, `GOOGLE_GENERATIVE_AI_API_KEY` e `GROQ_API_KEY`; SQL de `template` e `merge_field` só em `repositories/`. Em `ai`: proibido `better-sqlite3`, `shared/db`, `superdoc` e `modules/documents`. |
| `src/backend/modules/contracts/` | Sem arquivo novo. |

Não restam facade, `getDb()` dentro de service, handler inline de template, nem o `errors.ts` de documents.

**Validação:** `npm test` verde com os boundary tests ativos. `rg "res\\.status\\(.*\\)\\.json\\(\\{ error" src/backend --glob '!**/__test__/**'` só acha `shared/error-handler.ts`.

**Rastreio:** RF08, RF09, RF14.

---

## T9 — Fechamento

**Depende de:** T8.

**Repositório `.`**

1. Confirmar que nenhum arquivo em `src/frontend/` mudou nesta branch (`git diff --name-only origin/main -- src/frontend` vazio).
2. Rodar os três comandos de `project.mdc` e a suíte SuperDoc:

```bash
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test
docker compose run --rm app npm run lint
docker compose run --rm app npm run build
docker compose run --rm app npm run test:superdoc --workspace src/backend
```

3. Confirmar que a suíte usou `/tmp/suite.sqlite` e não abriu `/data/app.sqlite`.
4. Completar `changes.md` nesta pasta: uma entrada por fatia, com o que mudou, por quê e os arquivos. Sem commit e sem pull request.

**Validação:** os quatro comandos terminam com sucesso. `dist/` não contém `__test__` e contém `shared/db/migrations/0001_initial.sql` e `modules/ai/catalog/published.json`.

**Rastreio:** RF01, RF15, CA01–CA15 no estado final.

## Fora deste plano

Login, papéis, Redis, Postgres, Mongo, cache, rate limit, fila do SuperDoc, índice em `merge_field.template_id`, `WAL`, envelope `{ status, data }`, Fastify, JWT, container por string, F01–F07, e qualquer edição de frontend, Dockerfile, Compose, `architecture.md`, ADR ou `project.mdc`.
