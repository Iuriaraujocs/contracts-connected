---
status: draft
us: "0005"
project: contracts-connected
solution: 1
---

# Plano: US 0005 — `POST /templates/analyze` (SuperDoc + facade)

Solução aprovada: **Solução 1 — SuperDoc no Document + `analyzeDocumentFacade` in-process** ([spec.md](./spec.md), [decisions.md](./decisions.md)). Rota de produto **`POST /templates/analyze`** na origem `http://localhost:8080`, `multipart/form-data` (`file` + `provider`). Extração de texto só em `modules/documents`; IA via facade TypeScript, sem `fetch` a `/internal/ai/*` ([ADR 0007](../../../../product/adr/0007-um-express.md), [ADR 0008](../../../../product/adr/0008-rotas-internas-ai-e-facade.md), [ADR 0004](../../../../product/adr/0004-superdoc-agpl-e-docx-engine.md)).

Sem `design-spec.md` e sem `prototypes/` — escopo backend.

Este plano não edita `spec.md` (salvo correção mínima acordada), `demand.md`, `decisions.md`, `lessons.md` nem arquivos do backlog.

## Repositório

| Path | Papel | Agente | Branch de integração | Branch da demanda |
|---|---|---|---|---|
| `.` | backend (somente `src/backend`) | `developer` | `main` | `feature/0005-document-analyze-api` |

**Git:** checkout no diretório principal, **sem worktree** ([demand.md](./demand.md)). Criar a branch conforme [git.md](../../../../../.cursor/skills/demand-flow/references/git.md): `git fetch origin main`, working tree limpo, `git switch main`, `git pull --ff-only origin main`, `git switch -c feature/0005-document-analyze-api`.

Commits ficam com o `delivery-engineer` após QA; durante o dev, registrar em `changes.md`.

## Restrições já fechadas

- ESM (`"type": "module"`), imports locais com sufixo `.js`, `NodeNext` no backend.
- `modules/documents` importa **`analyzeDocumentFacade`** (e tipos públicos necessários) de `modules/ai/index.js` apenas. Proibido `fetch('/internal/ai/analyze')`, `AI_SERVICE_URL` e import de `providers/`, `@ai-sdk/*` ou env de chaves no módulo `documents`.
- `modules/ai` **não** importa `superdoc`, `better-sqlite3` (direto), nem `modules/documents` — `boundary.test.ts` deve continuar verde.
- `POST /internal/ai/analyze` permanece montado; não é contrato do navegador (US 0006).
- Análise **não** grava `template` nem `merge_field` em nenhum desfecho.
- `MAX_DOCX_UPLOAD_BYTES` = `2 * 1024 * 1024`; rejeitar por tamanho **antes** de instanciar SuperDoc ou abrir o ZIP.
- `MAX_EXTRACTED_TEXT_LENGTH` = `8000` já no AI; Document delega à facade (não duplicar lógica do Demo).
- Códigos de erro na borda Document: `file_unreadable` (upload/arquivo/extração vazia), `provider_unavailable` (provider inválido ou falha da facade). `message` em inglês.
- Referência npm SuperDoc alinhada à arquitetura: **`superdoc@2.39.0`** (pin compatível com US 0006/0008).
- Frontend **fora** desta US — nenhum arquivo em `src/frontend/`.
- Fixture HTTP: três DOCX em `docs/subcontract-*.docx` (já no repositório).

## Ordem

```
T0 → T1 → T2 → T3 → T4 → T5 → T6 → T7 → T8
```

- **T0** — branch e spike SuperDoc headless no container (destrava T3).
- **T1** — dependências (`superdoc`, `multer`) e constantes compartilhadas.
- **T2** — serviço de extração SuperDoc.
- **T3** — orquestração `analyze-upload` + injeção da facade para testes.
- **T4** — schemas multipart / `provider`.
- **T5** — rota `POST /templates/analyze` e registro no `documentsRouter`.
- **T6** — suíte de testes (unitário + HTTP + fronteira + contagem SQLite).
- **T7** — lockfile, lint, test e build no container (`project.mdc`).
- **T8** — prova final e entrada em `changes.md` (sem PR).

T2–T4 podem ser desenvolvidas em sequência rápida no mesmo arquivo de serviço; a ordem acima é a de merge lógico.

---

## T0 — Branch e spike SuperDoc (Node 22 / Docker)

**Depende de:** `main` atualizado localmente.

**Repositório `.`**

1. Criar `feature/0005-document-analyze-api` (ver seção Git).
2. Spike isolado (pode ser script temporário em `src/backend` ou REPL no container, **não** commitar script descartável): com `superdoc@2.39.0`, carregar um buffer dos fixtures `docs/subcontract-gulfstream-mechanical.docx` e obter **string de texto** usável pelo Demo (comprimento > 0, sem bytes crus no módulo `ai`).
3. Documentar no `changes.md` qual API SuperDoc foi usada (método/classe) para o extrator de T2 — headless, sem DOM de browser.

**Validação:**

- Spike roda com `docker compose run --rm app node …` ou teste Vitest esqueleto que só importa `superdoc` e lê um fixture.
- Texto extraído do fixture Gulfstream passa em `POST /internal/ai/analyze` com `provider: demo` (prova de compatibilidade com o Lote A).

**Rastreio:** pré-requisito técnico da Solução 1; risco AGPL/nativo já coberto por ADR 0004 e imagem `node:22-bookworm`.

---

## T1 — Dependências e constantes

**Depende de:** T0 (API SuperDoc confirmada).

**Repositório `.` — `src/backend/package.json`**

**dependencies** (acrescentar):

| Pacote | Nota |
|---|---|
| `superdoc` | `2.39.0` (ou range `^2.39.0` se o lock resolver 2.39.x) |
| `multer` | upload `multipart`; limite de arquivo alinhado a `MAX_DOCX_UPLOAD_BYTES` |

**devDependencies** (se necessário):

| Pacote | Nota |
|---|---|
| `@types/multer` | tipagem Express |

**Arquivos novos**

| Arquivo | Conteúdo |
|---|---|
| `modules/documents/constants.ts` | `export const MAX_DOCX_UPLOAD_BYTES = 2 * 1024 * 1024` |
| `modules/documents/errors.ts` | helpers `{ error: { code, message } }` para `file_unreadable` e repasse de corpo da facade |

Rodar `npm install` no container para atualizar `package-lock.json` na raiz.

**Validação:**

- Lock na raiz lista `superdoc` e `multer`; **não** adiciona `superdoc` sob `modules/ai`.
- `MAX_DOCX_UPLOAD_BYTES` exportado e importável nos testes.

**Rastreio:** RF02 (teto), NFR performance (checagem O(1)).

---

## T2 — Extração `extract-docx-text` (SuperDoc)

**Depende de:** T1.

**Repositório `.`**

| Arquivo | Responsabilidade |
|---|---|
| `modules/documents/services/extract-docx-text.ts` | `extractDocxPlainText(buffer: Buffer): string` usando SuperDoc; incluir cabeçalho/rodapé se a API expuser sem esforço desproporcional |

**Regras:**

- Entrada: `Buffer` já validado em tamanho ≤ `MAX_DOCX_UPLOAD_BYTES`.
- Saída: string trimada; string vazia após extração → erro tratado em T3 como `file_unreadable`.
- Falha de parse / formato inválido → lançar erro tipado ou `Result` consumido por T3 (sem chamar a facade).
- Não logar buffer nem texto completo.
- **Não** reutilizar `src/backend/test/helpers/extract-docx-text.ts` em produção (fflate permanece só para testes do AI).

**Testes** (`modules/documents/services/extract-docx-text.test.ts`):

- Cada um dos três `docs/subcontract-*.docx` → texto com `length > 0`.
- Buffer `not-a-zip` → falha de extração.

**Validação:** testes unitários do extrator passam no Vitest local/container.

**Rastreio:** RF01, RF05; base para RF03b.

---

## T3 — Orquestração `analyze-upload`

**Depende de:** T2.

**Repositório `.`**

| Arquivo | Responsabilidade |
|---|---|
| `modules/documents/services/analyze-upload.ts` | Pipeline: tamanho → extração → `analyzeDocumentFacade({ provider, extractedText })` → mapear `{ ok }` para status HTTP |

**Assinatura sugerida (ajustável ao código existente):**

```typescript
type AnalyzeUploadDeps = {
  analyze: typeof analyzeDocumentFacade
}

export async function analyzeUploadedDocx(
  input: { buffer: Buffer; provider: string },
  deps: AnalyzeUploadDeps,
): Promise<
  | { ok: true; status: 200; body: AnalyzeDocumentSuccess }
  | { ok: false; status: 422; body: { error: { code: string; message: string } } }
>
```

**Regras de mapeamento** (spec § Contratos):

| Condição | HTTP | `error.code` |
|---|---|---|
| `buffer.length > MAX_DOCX_UPLOAD_BYTES` | 422 | `file_unreadable` |
| Extração falha ou texto vazio | 422 | `file_unreadable` |
| `provider` ausente / fora de `demo \| gemini \| groq` | 422 | `provider_unavailable` |
| Facade `ok: false` | `outcome.status` (tipicamente 422) | corpo da facade (`provider_unavailable`) |
| Facade `ok: true` | 200 | `suggestions` |

**Testes** (`modules/documents/services/analyze-upload.test.ts`):

- Mock de `analyze` não chamado quando buffer > 2 MB (RF02).
- Mock não chamado quando extração falha (RF05).
- Mock retorna `ok: false` → `provider_unavailable` (RF03).
- Provider `gemini` com DOCX válido → facade ou validação prévia → `provider_unavailable` (RF06).

**Validação:** testes unitários passam com facade mockada.

**Rastreio:** RF02, RF03, RF05, RF05b, RF06; ADR 0008.

---

## T4 — Schema multipart / `provider`

**Depende de:** T1.

**Repositório `.`**

| Arquivo | Responsabilidade |
|---|---|
| `modules/documents/schemas/analyze-multipart.ts` | Zod: `provider` enum `demo \| gemini \| groq`; função para normalizar campo de texto do multipart |

Validação de `file` fica na rota (presença de `req.file`); `provider` inválido → `provider_unavailable` antes da facade quando possível.

**Validação:** testes em T6 cobrem RF05b.

**Rastreio:** RF05b, RF06.

---

## T5 — Rota HTTP e montagem

**Depende de:** T3, T4.

**Repositório `.`**

| Arquivo | Mudança |
|---|---|
| `modules/documents/routes/templates.ts` | `POST /templates/analyze`: `multer` single field `file`, `limits: { fileSize: MAX_DOCX_UPLOAD_BYTES }`, passa buffer + `provider` para `analyzeUploadedDocx` |
| `modules/documents/index.ts` | `documentsRouter.use('/templates', templatesRouter)` (ou montagem equivalente que exponha **`POST /templates/analyze`**) |

**Detalhes Express 5 / multer:**

- Tratar `MulterError` `LIMIT_FILE_SIZE` como `file_unreadable` (422), facade não chamada.
- Checar `buffer.length` antes de SuperDoc mesmo quando multer aceitou o arquivo.
- Sem `express.json` no multipart desta rota (só campos de formulário).
- Respostas `Content-Type: application/json; charset=utf-8`.

**Não alterar** `app.ts` salvo se a montagem exigir ordem diferente de middleware; hoje `documentsRouter` já está antes de `aiRouter`.

**Validação manual rápida (opcional no dev):** `curl -F file=@docs/....docx -F provider=demo http://localhost:8080/templates/analyze` com `docker compose up`.

**Rastreio:** RF01, contrato HTTP da spec.

---

## T6 — Testes de integração, persistência e fronteira

**Depende de:** T5.

**Repositório `.`**

| Arquivo | Cobertura |
|---|---|
| `modules/documents/routes/templates.analyze.test.ts` | supertest + `createApp()` + `bootstrapServices()`; mesmo padrão de env que `internal.analyze.test.ts` (`APP_ENV=test`, `SQLITE_PATH=/tmp/...`) |
| `modules/documents/boundary.test.ts` | RF04: fontes em `modules/documents` não contêm `@ai-sdk/google`, `@ai-sdk/groq`, `GOOGLE_GENERATIVE_AI_API_KEY`, `GROQ_API_KEY` |

**Cenários HTTP obrigatórios:**

| ID | Cenário |
|---|---|
| RF01 | `it.each` nos três fixtures; status 200; `suggestionsOutputSchema.parse`; `SELECT COUNT(*) FROM template` = 0 antes/depois |
| RF02 | attachment > `2 * 1024 * 1024` bytes; 422 `file_unreadable`; spy confirma facade não chamada |
| RF03 | injetar deps com `analyze` mock `ok: false`; 422 `provider_unavailable`; contagem `template` = 0 |
| RF03b | DOCX sintético ou gerado na suíte cuja extração SuperDoc produza ≥ 8001 caracteres; 422 `provider_unavailable` |
| RF05 | upload bytes aleatórios como `.docx`; 422 `file_unreadable` |
| RF05b | só `provider`, sem `file`; 422 `file_unreadable` |
| RF06 | `provider=gemini` + DOCX válido; 422 `provider_unavailable` |

**Persistência:** usar `getDb()` de `modules/documents/db/connection.js` nos testes de rota.

**Regressão:** `src/backend/modules/ai/boundary.test.ts` e `internal.analyze.test.ts` continuam passando sem alteração de comportamento do AI.

**Validação:** `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` inclui os novos arquivos.

**Rastreio:** tabela “Cenários de teste” da spec; RF04.

---

## T7 — Lockfile e comandos de verificação

**Depende de:** T6.

**Repositório `.`**

- Confirmar `package-lock.json` na raiz após `npm ci` limpo na imagem.
- Garantir build copia migrações e catálogo (script existente em `src/backend/package.json`).

| Comando | Resultado esperado |
|---|---|
| `docker compose run --rm app npm run lint` | exit `0` |
| `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` | exit `0` |
| `docker compose run --rm app npm run build` | exit `0` |

**Validação:** os três comandos acima passam sem alteração em `src/frontend/` além do que já existia.

---

## T8 — Encerramento da leva (dev)

**Depende de:** T7.

- Entrada em `changes.md` (desenvolvimento): resumo do spike SuperDoc, arquivos tocados, resultado dos três comandos.
- Não abrir PR (delivery após QA).
- Não commitar.

---

## Mapa de critérios

| Critério | Tarefa(s) |
|---|---|
| RF01 análise feliz Demo + fixtures | T2, T5, T6 |
| RF02 upload > 2 MB | T1, T3, T5, T6 |
| RF03 falha facade | T3, T6 |
| RF03b texto > 8000 | T2, T6 |
| RF04 fronteira segredos / sem SDK no Document | T5, T6; regressão `ai/boundary.test.ts` |
| RF05 arquivo ilegível | T2, T3, T6 |
| RF05b multipart incompleto | T4, T5, T6 |
| RF06 gemini/groq indisponível | T3, T6 |
| Goals: facade in-process, sem persistência | T3, T5, T6 |
| ADR 0007 (8080 única) | T5 |
| ADR 0008 (facade, não fetch) | T3 |
| ADR 0004 (SuperDoc só Document) | T1, T2 |

## Encerramento da demanda

Após QA aceito: `delivery-engineer` commita a partir de `changes.md`, push de `feature/0005-document-analyze-api`, PR para `main`, mensagem `#0005 - <por quê>` conforme `project.mdc`.