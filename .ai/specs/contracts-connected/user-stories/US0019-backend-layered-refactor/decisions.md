# Decisões

| Data | Etapa | Decisão | Por quê | Alternativa rejeitada |
|---|---|---|---|---|
| 2026-12-10 | spec | HTTP 500 com `code` `internal_error` e message fixa, sem `err.message`. | O CA02 exige JSON sem stack e o shape do projeto tem `code` e `message`. | Envelope `{ status, message }` ou devolver `err.message` no corpo. |
| 2026-12-10 | spec | `POST /templates/suggest-field` permanece `application/json`. | É o corpo que o cliente já envia. | Ler “multipart” no CA14 como mudança da sugestão para form-data. |
| 2026-12-10 | spec | Handler provado por teste do middleware, sem rota nova. | O CA02 proíbe rota de prova no estado final. | Rota temporária da fatia 0, apagada depois. |
| 2026-12-10 | spec | Magic `PK` na confirmação são os dois primeiros bytes. | O CA13 exige a checagem e a suíte de geração já usa esses dois bytes. | Exigir o header ZIP `PK\x03\x04`, ou checar `PK` na análise antes da extração. |
| 2026-12-11 | spec | `mergeFields: []` continua 422 `validation_error` com a message atual; `NoAcceptedFieldError` sem caller que mude o HTTP. | Humano: não mudar comportamento nem contratos. | Fazer `[]` responder `no_accepted_field`, ou inventar um request que emita esse code. |
| 2026-12-11 | spec | Nomes de merge field repetidos continuam gravados. | Humano: não mudar comportamento nem contratos. | Rejeitar o nome repetido com code e message novos. |
| 2026-12-11 | spec | Solução 1: fatias do plano, `DomainError` e função antiga removida na mesma fatia. | Humano escolheu a recomendada. | Solução 2 (sem base) e Solução 3 (comportamento antes da classe). |
| 2026-12-11 | plano | Plano T0–T9 na branch `feature/0019-backend-layered-refactor`. | Humano aprovou o plan.md. | Pedir ajuste no plano. |
| 2026-12-11 | desenvolvimento | Implementação no checkout principal, sem worktree. | Humano pediu o diretório principal. | Worktree irmão. |
| 2026-12-11 | desenvolvimento | `border-errors.ts` na borda Zod; o handler usa só `shared/errors`. | Separar o JSON de borda do erro de domínio. | Recriar `documents/errors.ts` com as fábricas antigas. |
| 2026-12-12 | desenvolvimento | Lint do frontend não se corrige nesta US. | As falhas estão em arquivos que a branch não altera. | Corrigir `Modal.vue`, `MoneyField.vue` e `SummaryDocument.vue` na branch 0019. |
| 2026-12-12 | desenvolvimento | `vitest.superdoc.config.ts` fixa `root` no monorepo. | O comando `--workspace src/backend` rodava o Vitest com cwd errado. | Mudar só o script, sem `root`. |
| 2026-12-12 | desenvolvimento | Geração em `POST /contracts/:templateId`. Cadastro em `TemplatesController`. Rotas internas em `InternalAiController`. | O humano pediu o agrupamento e a troca de caminho. Corpo e resposta da geração permanecem. | Manter `POST /templates/:templateId/generate` e uma classe por arquivo. |
| 2026-12-12 | desenvolvimento | `TemplateRepository` e `DocxEngine` ficam em documents. Service, schema e utils exclusivos da geração vão para contracts. | O SQL de template continua num repository. Análise e detalhe ainda usam o motor e o nome de arquivo. | Duplicar o SQL de `findForGeneration` num repository de contracts. |
| 2026-12-12 | QA | QA dispensado. Aceite pelo teste manual do humano. Delivery sem reexecutar testes. | O humano pediu pular QA e entregar. | Rodar qa-engineer; delivery reexecutar `npm test` e SuperDoc. |
| 2026-12-12 | delivery | PR aberto via API REST GitHub. | MCP pediu formulário interativo; `gh` ausente no PATH. | Esperar o formulário do MCP. |
| 2026-12-12 | delivery | Entrada «uma classe por rota» sem commit separado. | O checkout já tem `TemplatesController` e `InternalAiController`. | Inventar commit vazio só para a entrada. |
