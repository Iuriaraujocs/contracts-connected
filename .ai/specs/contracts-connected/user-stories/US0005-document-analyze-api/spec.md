---
status: draft
us: "0005"
project: contracts-connected
---

# Spec: Document Service — análise de DOCX e contrato de erro

> **US #0005** · Projeto: `contracts-connected` · Fonte: [`.ai/backlog/US0005-document-analyze-api/US0005-document-analyze-api.md`](../../../../backlog/US0005-document-analyze-api/US0005-document-analyze-api.md)

---

## Contexto

A Renee configura um Template enviando um Contrato de origem (DOCX) e escolhendo um provider (Demo, Gemini ou Groq). Antes de revisar Sugestões campo a campo, o backend precisa validar o upload, extrair texto do Word e obter Sugestões do módulo de IA **sem persistir Template** quando algo falha. O Lote A (US 0002–0004) já entrega SQLite com migrações, `DemoProvider`, catálogo publicado, `POST /internal/ai/analyze` e a facade `analyzeDocumentFacade` in-process ([ADR 0008](../../../../product/adr/0008-rotas-internas-ai-e-facade.md)). Esta US fecha a ponte Document→AI na **rota de produto** que o cliente Vue usará a partir da US 0006.

## Problema

O módulo `documents` hoje só inicializa SQLite e exporta um `Router` vazio. Não há endpoint que aceite DOCX + `provider`, extraia texto, delegue à IA e devolva erros no formato `{ "error": { "code", "message" } }`. Os critérios do backlog ainda citam portas `3001`/`3002`; após [ADR 0007](../../../../product/adr/0007-um-express.md) a API pública e a rota interna do AI compartilham o Express em **`8080`**.

## Referências do produto

- PRD: F01–F02 (cadastro e análise com provider)
- Protótipo: [`.ai/product/prototype/index.html`](../../../../product/prototype/index.html) — fluxo `#/templates/new` → análise; sem contrato HTTP no protótipo (simulação em `app.js`)
- System Design: fluxo de configurar template; UI em inglês
- Arquitetura: [`architecture.md#padrões-de-desenvolvimento`](../../../../product/architecture/architecture.md#padrões-de-desenvolvimento), [`architecture.md#segurança`](../../../../product/architecture/architecture.md#segurança) (tetos 2 MB / 8 mil caracteres, schema de erro)
- ADRs: [0001](../../../../product/adr/0001-dois-services-no-monorepo.md) (módulos separados), [0005](../../../../product/adr/0005-fronteira-do-prompt.md) (allow-list — texto extraído vai ao AI), [0007](../../../../product/adr/0007-um-express.md), [0008](../../../../product/adr/0008-rotas-internas-ai-e-facade.md), [0004](../../../../product/adr/0004-superdoc-agpl-e-docx-engine.md) (SuperDoc no Document)
- Orientação do humano para esta spec: desenvolvimento no checkout principal (sem worktree); layout alinhado ao protótipo quando houver tela (esta US é só backend — sem `design-spec.md`)

## Estado atual do código

| Área | O que existe | Lacuna desta US |
|---|---|---|
| `src/backend/app.ts` | Express único na `8080`; monta `documentsRouter` e `aiRouter`; `GET /health` | Nenhuma rota de produto em `documents` |
| `modules/documents` | `initDocuments()`, migrações `0001_initial.sql`, guard de teste, `getDb()` | Sem upload, extração, rota de análise |
| `modules/ai` | `analyzeDocument`, `analyzeDocumentFacade`, `POST /internal/ai/analyze`, `DemoProvider`, schemas Zod | Consumido pelo Document via facade (não via `fetch`) |
| `src/backend/test/helpers/extract-docx-text.ts` | Extração OOXML mínima (`fflate` + `word/document.xml`) usada só nos testes do AI | Não está no módulo `documents`; não lê cabeçalho/rodapé |
| Dependências backend | `better-sqlite3`, `express`, `zod`, `ai` (^4 no lock atual) | Sem `superdoc` no `package.json` do backend ainda |
| Fixtures | `docs/subcontract-*.docx` (três arquivos) | Usados pela suíte |

Fronteira hoje: `modules/ai` não importa `documents`, `sqlite` nem `superdoc` (teste `boundary.test.ts`). `documents` pode passar a importar **apenas** a facade pública de `modules/ai` ([ADR 0008](../../../../product/adr/0008-rotas-internas-ai-e-facade.md)); `ai` continua sem importar `documents`.

## Goals

- [ ] `POST` de análise de Template aceita `multipart/form-data` com arquivo DOCX e `provider`, na origem `http://localhost:8080`
- [ ] Upload ≤ 2 MB e DOCX legível produzem HTTP `200` e JSON de Sugestões (mesmo schema do AI) com provider `demo` nos fixtures de `docs/`
- [ ] Nenhuma falha desta rota insere linha em `template` (nem em `merge_field`)
- [ ] Arquivo > 2 MB retorna `file_unreadable` sem invocar a facade do AI
- [ ] Falha do AI (indisponível, texto > 8000 caracteres após extração, provider não implementado) retorna `provider_unavailable`
- [ ] Rotas do módulo `documents` não expõem chaves nem SDK de Gemini/Groq ao cliente
- [ ] Document→AI usa `analyzeDocumentFacade` in-process, sem `fetch` a `/internal/ai/*` e sem `AI_SERVICE_URL`

## Non-Goals

- Tela Vue, SuperDoc no cliente, select de provider na UI (US 0006 e US funcionais)
- Confirmar Template, listagem, remoção (US 0007)
- Providers Gemini e Groq reais (US 0009)
- Gravar blob ou metadados de Template na análise
- CORS configurável (cliente servido pelo mesmo Express na `8080` neste MVP)
- Sugestão de nome/descrição de trecho avulso (rota futura no Document)
- Varredura antimalware do DOCX ([ADR 0005](../../../../product/adr/0005-fronteira-do-prompt.md) / arquitetura — fora do MVP)

## Requisitos funcionais

> Cenários do backlog **CA01–CA04** foram reescritos para ADR 0007/0008 e `project.mdc` (porta **8080**, facade in-process). IDs `RFxx` mapeiam para QA.

| # | Requisito | Critérios de aceitação (BDD) |
|---|-----------|------------------------------|
| RF01 | Análise feliz com Demo | **Given** o container `app` em execução com `APP_ENV` de desenvolvimento ou teste e SQLite em `/tmp` na suíte **And** um dos arquivos `docs/subcontract-gulfstream-mechanical.docx`, `docs/subcontract-summit-ridge-electric.docx` ou `docs/subcontract-palmetto-drywall.docx` **When** envio `POST http://localhost:8080/templates/analyze` com `multipart/form-data`, campo `file` = DOCX e campo `provider` = `demo` **Then** HTTP `200` **And** corpo JSON valida em `suggestionsOutputSchema` (igual ao sucesso de `/internal/ai/analyze`) **And** `SELECT COUNT(*) FROM template` no SQLite da suíte permanece `0`. |
| RF02 | Teto de upload 2 MB | **Given** um buffer rotulado como DOCX com tamanho **estritamente maior** que `2 * 1024 * 1024` bytes **When** `POST /templates/analyze` com esse `file` e `provider` = `demo` **Then** HTTP `422` **And** corpo `{ "error": { "code": "file_unreadable", "message": "<inglês, legível>" } }` **And** `analyzeDocumentFacade` não é chamada (mock/espione na suíte de integração). |
| RF03 | Falha do AI → `provider_unavailable` | **Given** extração válida e `provider` = `demo` **And** a facade do AI configurada na suíte para falhar (mock) ou cenário equivalente ao serviço AI indisponível **When** `POST /templates/analyze` **Then** HTTP `422` **And** `error.code` = `provider_unavailable` **And** `SELECT COUNT(*) FROM template` = `0`. |
| RF03b | Texto extraído acima de 8000 caracteres | **Given** um DOCX de teste cuja extração produza string de comprimento **8001** ou mais **When** `POST /templates/analyze` com `provider` = `demo` **Then** HTTP `422` com `provider_unavailable` (via facade, alinhado ao AI) **And** nenhuma linha em `template`. |
| RF04 | Fronteira de segredos e AI | **Given** o código sob `src/backend/modules/documents/` (rotas e serviços desta US) **When** inspeciono rotas HTTP públicas montadas em `documentsRouter` **Then** não há proxy que repasse corpo ao cliente contendo chaves `GOOGLE_GENERATIVE_AI_API_KEY`, `GROQ_API_KEY`, pacotes `@ai-sdk/google` / `@ai-sdk/groq` nem endpoints que aceitem o DOCX e devolvam resposta bruta do modelo **And** a única integração com IA na análise é chamada TypeScript a `analyzeDocumentFacade` **And** `POST /internal/ai/analyze` permanece montado para testes, mas não é contrato do navegador (US 0006 chama só `/templates/analyze`). |
| RF05 | Arquivo ilegível | **Given** upload que não é um ZIP OOXML válido (ex.: bytes aleatórios com extensão `.docx`) **When** `POST /templates/analyze` **Then** HTTP `422` com `file_unreadable` **And** facade não chamada **And** sem insert em `template`. |
| RF05b | Campo obrigatório ausente | **Given** `multipart` sem `file` ou sem `provider` **When** `POST /templates/analyze` **Then** HTTP `422` com `file_unreadable` se faltar arquivo **Or** HTTP `422` com `provider_unavailable` se `provider` ausente ou fora de `demo \| gemini \| groq` **And** sem insert em `template`. |
| RF06 | Provider gemini/groq neste lote | **Given** `provider` = `gemini` ou `groq` **When** `POST /templates/analyze` com DOCX válido **Then** HTTP `422` com `provider_unavailable` (registry ainda só registra `demo`) **And** sem insert em `template`. |

## Requisitos não-funcionais

- **Performance**: Medir tamanho do upload **antes** de abrir o ZIP ou instanciar SuperDoc; rejeição em O(1) no tamanho.
- **Segurança** ([ADR 0005](../../../../product/adr/0005-fronteira-do-prompt.md)):
  - [ ] Só texto extraído (allow-list) vai ao AI; bytes crus do DOCX não entram no módulo `ai`
  - [ ] Log da rota não grava corpo do DOCX nem texto completo extraído (máximo: id de request, provider, código de erro, duração)
  - [ ] Sem autenticação no MVP (mesmo modelo da arquitetura)
- **Mensagens**: `error.message` em **inglês**, frase humana; `error.code` estável conforme tabela da arquitetura
- **Licença**: Se SuperDoc entrar no backend nesta US, respeitar [ADR 0004](../../../../product/adr/0004-superdoc-agpl-e-docx-engine.md); o módulo `ai` continua sem SuperDoc

Constantes alinhadas à arquitetura:

| Constante | Valor | Onde aplica |
|---|---|---|
| `MAX_DOCX_UPLOAD_BYTES` | `2 * 1024 * 1024` | Borda HTTP Document, antes de parse |
| `MAX_EXTRACTED_TEXT_LENGTH` | `8000` | Já em `modules/ai/services/analyze.ts`; Document pode confiar na facade |

## Contratos

Base URL do cliente e da suíte HTTP: `http://localhost:8080` (mesma origem que o Vue em produção local). Schema de erro: `{ "error": { "code": string, "message": string } }`.

### `POST /templates/analyze`

Rota de **produto** montada em `documentsRouter`. Aceita upload de DOCX para o fluxo de configurar Template (protótipo: ação “Read my document” / análise).

**Request**

- `Content-Type`: `multipart/form-data`
- Campos:
  - `file` (obrigatório): um arquivo; esperado `.docx` (OOXML). Arquivo `.doc` binário legado → tratado como ilegível nesta US.
  - `provider` (obrigatório): string enum `demo` \| `gemini` \| `groq`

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

Mesmo schema que `POST /internal/ai/analyze` em sucesso (`suggestionsOutputSchema`).

**Respostas de erro**

| HTTP | Condição | Body (`code`) |
|---|---|---|
| `422` | Tamanho do upload > 2 MB (antes de abrir) | `file_unreadable` |
| `422` | Arquivo ausente, ZIP inválido, sem `word/document.xml`, SuperDoc/parser falha, texto extraído vazio | `file_unreadable` |
| `422` | `provider` ausente ou inválido | `provider_unavailable` |
| `422` | Facade retorna falha (provider, teto 8000, schema de saída) | `provider_unavailable` |

**Mapeamento Document → AI (in-process)**

```typescript
// Entrada da facade (já existente)
analyzeDocumentFacade({
  provider: 'demo' | 'gemini' | 'groq',
  extractedText: string, // não vazio após extração bem-sucedida
})
// Resultado: { ok: true, body } → HTTP 200 + body
//          | { ok: false, status, body } → HTTP status + body (422 típico)
```

Proibido nesta US: `fetch('/internal/ai/analyze')`, variável `AI_SERVICE_URL`, segundo listener HTTP entre módulos.

### Contrato interno (referência — já implementado)

`POST /internal/ai/analyze` permanece documentado no [spec do Lote A](../US0002-lote-a-fundacao/spec.md#contratos--http-interno-ai-0003). O Document **não** reexpõe nem duplica validação Zod do JSON interno; valida multipart na borda Document e delega texto + provider à facade.

## Cenários de teste

### Happy path

- [ ] **RF01** — cada fixture em `docs/*.docx` com `demo`, supertest no `createApp()`, SQLite `/tmp`

### Edge cases

- [ ] **RF02** — arquivo com tamanho `2 * 1024 * 1024 + 1` byte
- [ ] **RF05b** — multipart só com `provider`, sem `file`
- [ ] **RF06** — `provider=gemini` com DOCX válido → `provider_unavailable`

### Failure cases

- [ ] **RF03** — mock da facade retornando `ok: false`
- [ ] **RF05** — buffer `not-a-zip` com filename `evil.docx`
- [ ] **RF03b** — DOCX de teste com texto > 8000 após extração (fixture sintético ou gerado na suíte)

### Segurança / fronteira

- [ ] **RF04** — teste estático: arquivos em `modules/documents` não contêm `@ai-sdk/google`, `@ai-sdk/groq`, `GOOGLE_GENERATIVE_AI_API_KEY`, `GROQ_API_KEY`
- [ ] **RF04** — `modules/ai/boundary.test.ts` continua passando (ai não importa documents)

## Testes exigidos

| Nível | O que cobre | Critérios |
|---|---|---|
| Unitário | `MAX_DOCX_UPLOAD_BYTES`, validação de multipart, mapper erro facade → HTTP, extrator (conforme solução) | RF02, RF05, RF05b |
| Integração HTTP | `POST /templates/analyze` com supertest, `createApp()`, `APP_ENV=test`, `SQLITE_PATH=/tmp/...` | RF01, RF03, RF03b, RF06 |
| Persistência | Contagem `template` antes/depois | RF01, RF02, RF03 |

Comando de verificação (QA): `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test`.

## Dependências

- US 0002 — SQLite, migrações, Express único
- US 0003 — `DemoProvider`, schemas de Sugestões, teto 8000 no AI
- US 0004 — toolchain de teste (Vitest, supertest)
- ADR 0007, 0008 — portas e facade
- Fixtures `docs/subcontract-*.docx`

## Perguntas em aberto

- [ ] **bloqueante: não** — Path exato `POST /templates/analyze` vs `POST /documents/analyze`: esta spec adota `/templates/analyze` para alinhar às rotas futuras de confirmar/listar Template (US 0007). Ajuste de nome é cosmético se o humano preferir outro prefixo antes do plano.
- [ ] **bloqueante: não** — Extração com SuperDoc nesta US vs adiar leitura rica para US 0006/0008: resolvido pelas **Soluções 1 e 2** abaixo; escolha do humano define o plano.

## Decision log (spec)

| # | Data | Decisão | Justificativa | Alternativas rejeitadas |
|---|------|---------|---------------|-------------------------|
| D1 | 2026-12-10 | Critérios CA01–CA04 usam porta **8080** e facade in-process | ADR 0007, ADR 0008, `project.mdc` | Manter `3001`/`3002` do texto legado do backlog |
| D2 | 2026-12-10 | Rota de produto `POST /templates/analyze` com `multipart` (`file` + `provider`) | Alinha à arquitetura (DOCX + provider no corpo); mesmo host que o cliente | JSON com base64 do arquivo (infla JSON e duplica limite) |
| D3 | 2026-12-10 | Análise não grava `template` em nenhum desfecho | US e arquitetura: persistência só na confirmação (US 0007) | Gravar rascunho em SQLite na análise |
| D4 | 2026-12-10 | Document importa facade de `modules/ai`; `ai` não importa `documents` | ADR 0008; dependência unidirecional | `fetch` loopback; fundir módulos |

## Implementation plan

→ [`plan.md`](./plan.md) _(gerado após aprovação da spec e escolha da solução)_

---

## Solução 1: SuperDoc no Document + facade in-process

### Descrição

Adicionar dependência `superdoc` só em `modules/documents`, serviço de extração que usa a API do SuperDoc para obter texto do corpo (e cabeçalho/rodapé quando a API expuser), rota `POST /templates/analyze` com `multer` (ou equivalente) com limite 2 MB, e handler que chama `analyzeDocumentFacade` sem rede.

### Implementação (esboço)

**Monorepo `.` (backend)**:

- `modules/documents/routes/templates.ts` (ou `analyze.ts`): `POST /templates/analyze`
- `modules/documents/services/extract-docx-text.ts`: SuperDoc → string
- `modules/documents/services/analyze-upload.ts`: orquestra tamanho → extração → facade → mapeamento HTTP
- `modules/documents/schemas/analyze-multipart.ts`: validação `provider` (Zod)
- `modules/documents/index.ts`: registra rota no `documentsRouter`
- Testes: unit do extrator com fixtures `docs/`; integração supertest com mock opcional da facade
- `package.json` backend: `superdoc`, `multer` (+ tipos)

**Dados**: nenhuma migração; garantir zero writes em `template` / `merge_field` nos testes.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | Alinha à arquitetura e ao ADR 0004; prepara US 0008 (mesmo engine); extração mais fiel ao Word |
| ❌ Contras | Dependência pesada e AGPL no backend; mais trabalho de integração headless no Node; CI Docker precisa compilar nativos se houver |

### Avaliação de risco

| Fator | Avaliação |
|-------|-----------|
| Sistemas envolvidos | `documents`, `ai`, SQLite (somente leitura de contagem) |
| Impacto em produção | `BAIXO` — rota nova |
| Risco de regressão | `BAIXO` — módulo AI intocado exceto injeção de teste |
| Migração de dados | `NENHUMA` |

### Esforço estimado

`MÉDIO`

### Recomendação

`✅ RECOMENDADA`

**Justificativa**: É o caminho declarado na arquitetura para leitura de DOCX no Document Service; evita divergência entre texto enviado ao modelo e o que o SuperDoc mostrará na US 0006.

---

## Solução 2: Extração OOXML mínima (fflate) + facade in-process

### Descrição

Reutilizar a abordagem do helper de teste (`fflate` + `word/document.xml`, strip tags) dentro de `modules/documents`, sem adicionar `superdoc` nesta US. Mesma rota HTTP e mesmo fluxo para a facade. Cabeçalho, rodapé e casos complexos de Word podem ficar incompletos até US 0006/0008.

### Implementação (esboço)

**Monorepo `.` (backend)**:

- Mover ou copiar lógica de `src/backend/test/helpers/extract-docx-text.ts` para `modules/documents/services/extract-docx-text.ts` (importável em produção, não só em teste)
- Promover `fflate` de `devDependencies` para `dependencies` do backend
- Demais arquivos iguais à Solução 1 (rota, analyze-upload, testes)

**Dados**: `NENHUMA`

### Tradeoffs

| | |
|---|---|
| ✅ Prós | Entrega mais rápida; sem AGPL no backend nesta US; já provado nos testes do Demo com os três fixtures |
| ❌ Contras | Não cumpre o espírito “SuperDoc lê o DOCX” da arquitetura; texto pode diferir da UI; dupla implementação se SuperDoc entrar depois |

### Avaliação de risco

| Fator | Avaliação |
|-------|-----------|
| Sistemas envolvidos | `documents`, `ai` |
| Impacto em produção | `BAIXO` |
| Risco de regressão | `MÉDIO` — possível retrabalho ao trocar extrator |
| Migração de dados | `NENHUMA` |

### Esforço estimado

`BAIXO`

### Recomendação

`⚠️ CONDICIONAL`

**Justificativa**: Aceitável se o humano priorizar ponte Document→AI e contrato de erro antes da dependência SuperDoc no servidor, **desde que** o plano registre troca para SuperDoc na US 0006 ou 0008 e os testes aceitem a extração simplificada nos três fixtures atuais.