---
status: draft
us: BUG0001
us_ids: ["BUG0001", "BUG0007", "BUG0008"]
project: contracts-connected
solution: 1
---

# Plano: BUG0001, BUG0007 e BUG0008 — Formulário vazio, troca na geração e marcas

Solução aprovada: **Solução 1 — troca efêmera no SuperDoc, blob original intacto** ([spec.md](./spec.md)). A Solução 2 não entra. Não há ADR. Não há migração. A linha `template` e `merge_field.source_value` não são reescritas.

O formulário abre vazio. Isso já está no PRD F06 versão 4, no System Design versão 8, na US 0017 CA02, na US 0018 CA06 e no protótipo `#/contracts/new/fill`. Este plano corrige o código, que ainda copia `sourceValue` e gera só por tag.

Visual: [design-spec.md](./design-spec.md) e [prototypes/](./prototypes/). O protótipo HTML não é editado de novo.

## Repositório

| Path | Papel | Agente | Branch de integração | Checkout |
|---|---|---|---|---|
| `.` | backend e frontend | `developer` | `main` | `c:\Users\renan\iuri\develop\personal\challenges\contracts-connected`, branch atual `feature/bug-backlog-format` |

Frontend em `src/frontend/`. Backend em `src/backend/`.

**Git:** este plano não cria branch, não troca de branch e não abre worktree. O desenvolvedor edita este checkout. Não faz commit. O `delivery-engineer`, depois do QA, commita a partir de `changes.md`, faz push, abre pull request para `main` e atualiza a documentação que ainda descreva pré-preenchimento ou geração só por tag. Não faz merge. Mensagem no padrão de `project.mdc`, com o token `BUG0001`.

## Restrições já fechadas

- App de desenvolvimento: `docker compose up -d` (o serviço `app` já roda `npm run dev`). Cliente em `http://localhost:8080`. Se o container estiver parado, subir uma vez no começo do ciclo. Não reiniciar entre tarefas.
- Lint e testes uma vez, na T5. Nenhuma tarefa anterior roda `npm test`, `npm run lint` nem `test:superdoc`.
- QA desta demanda verifica sintaxe. Os testes da T5 são o que a corrida final cobre. Não são um roteiro de browser para o QA.
- Sem pacote npm novo. Sem coluna nova. Sem edição de `word/*.xml` à mão. Quem grava o DOCX é o SuperDoc ([ADR 0004](../../../../product/adr/0004-superdoc-agpl-e-docx-engine.md)).
- `POST /contracts/:templateId` mantém método, path e corpo. O cliente não envia `provider` nem `scope_amount_in_words`. O servidor continua derivando o extenso.
- `GET /templates/:templateId` ganha `snippet` em cada item de `mergeFields`. `sourceValue` permanece. O `GET …/docx` continua o blob original, sem tag.
- Obrigatório vazio: o botão de download segue desabilitado e não há `POST`. Isso já está em `ContractReviewView.vue`. Não afrouxar.
- A frase do aviso de campo vazio (US 0018), o subtítulo da conferência (US 0018) e a frase depois do download (US 0020) não mudam.
- `Callout.vue` não perde a borda. Outras telas usam essa borda. A faixa "Every blank has a value…" é outro elemento.
- Não editar `.ai/product/prototype/`, o backlog, `spec.md`, `design-spec.md`, `demand.md`, `decisions.md`, `lessons.md` nem `events.ndjson`.

## Regra de ocorrência

A mesma definição vale para o Document Service e para a folha. Um Merge field mais longo é resolvido antes de um mais curto, para o snippet curto não consumir o trecho do longo.

**Com tag.** `contentControls.selectByTag({ tag: name })` devolve itens: `text.setValue` em cada item, com o valor efetivo, como `applyMergeFieldTags` faz hoje. Esse caminho não olha a contagem. O teste sintético com tag continua válido.

**Sem tag.** A ocorrência é o texto contíguo igual ao `snippet` gravado (espaço flexível, no espírito de `normalizeSnippet`). A busca é por parte: corpo, cabeçalho e rodapé, com a contagem daquela parte (`bodyOccurrences`, `headerOccurrences`, `footerOccurrences`).

- Contagem 0: a parte não muda.
- O número de matches na parte é igual à contagem: gravar o valor efetivo só nesses matches. Não há replace do documento inteiro.
- O número diverge: lançar. `GenerateDocxService` já transforma a exceção em `FileUnreadableError` com a mensagem `"The template file could not be processed."`. Não chamar `save` de sucesso. A resposta não é HTTP 200 com o blob de origem.
- Texto que não é match permanece, inclusive a cláusula travada de controle.

A primitiva de localizar e trocar o trecho é a do SDK já citada na US 0008 (`query.match` e replace do range). Se a assinatura da versão fixada diferir, usar o método documentado que seleciona o range e troca só esse range. Não acrescentar biblioteca.

O extenso entra no mapa efetivo como hoje. O trecho trocado do field `scope_amount_in_words` é o `snippet` gravado, não uma chave vinda do cliente.

**Folha.** O `GET` não traz contagens. A conferência não chama `selectByTag`. Depois que o SuperDoc pinta o blob original, a decoração percorre o DOM visível (corpo, cabeçalho e rodapé), ignora `[data-v2-print-semantics]`, e trata cada match visível do `snippet`:

- valor efetivo não vazio: o texto visível vira esse valor, com `mark is-variable`;
- obrigatório sem valor efetivo, inclusive o extenso quando a moeda está vazia: o texto visível vira `Still to fill in`, com `mark is-empty`;
- texto que não é match de nenhum field fica sem marca.

Uma instância SuperDoc, `documentMode: 'viewing'`. O download continua sendo o `POST`, não o DOM.

## Comandos

Só na T5, dentro do container:

```bash
docker compose run --rm app npm run lint
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test
docker compose run --rm app npm run test:superdoc --workspace src/backend
```

`npm test` não abre o SuperDoc real: o mock de `src/backend/__test__/setup-mocks.ts` recusa o SDK. A troca no arquivo sem tag e a falha que não devolve o blob ficam em `*.superdoc.test.ts`.

## Ordem

```
T1 → T2 → T3 → T4 → T5
```

| Tarefa | Foco | Destrava |
|---|---|---|
| T1 | Formulário vazio e subtítulo | T2 |
| T2 | `snippet` no `GET /templates/:id` | T3 |
| T3 | Geração por tag ou por ocorrência contada | T4 |
| T4 | Conferência: valor, marcas e faixa | T5 |
| T5 | Lint, suíte, SuperDoc e `changes.md` | QA |

Não paralelizar. Não começar a folha antes da regra de ocorrência estar no servidor.

---

## T1 — Formulário abre vazio

**Depende de:** nada.

**Repositório `.` — `src/frontend/`**

| Arquivo | Ação |
|---|---|
| `src/generation/useGenerationSession.ts` | `startFromTemplate` grava `""` em cada Merge field digitável, em `values` e em `initialValues`. `sourceValue` não entra no valor nem no placeholder. |
| `src/generation/useGenerationSession.spec.ts` | O teste que espera o valor vindo de `sourceValue` passa a esperar `""`. Digitar, `clearGeneration` e escolher de novo deixa a sessão nova vazia. Voltar da conferência é a mesma sessão: o valor digitado permanece e o `sourceValue` não volta. |
| `src/views/ContractFillView.vue` | Subtítulo: `These are the only details this one needs.` Sai a frase que diz que os valores começam no arquivo. Nenhuma outra frase. |
| `src/views/ContractFillView.spec.ts` | Com `sourceValue` preenchido, o input é `""`, sem placeholder desse texto. Não existe `#field-scope_amount_in_words`. Com a moeda vazia, a linha não contém o extenso de origem. |

`MoneyField.vue` e `FillField.vue` já escondem o extenso quando a moeda está vazia e já não copiam `sourceValue` para o controle. Não ganham frase nova. O extenso de origem deixa de aparecer porque a sessão não copia mais esse valor.

**Visual:** [prototypes/bug0008-fill-empty.png](./prototypes/bug0008-fill-empty.png). Design spec: [BUG0008 — Formulário](./design-spec.md) e [Variação: campos vazios](./design-spec.md). O subtítulo é o da região Intro em "Como o protótipo desenha". A seção "Fora da comparação" tira o subtítulo da prova visual do QA; o código mesmo assim deixa de afirmar o pré-preenchimento, que é o que a solução aprovada e o protótipo alinhado pedem.

**Validação (executada na T5):** a sessão nasce `""` com `sourceValue` presente; a volta da conferência conserva o digitado; uma sessão nova depois de `clearGeneration` nasce vazia; o extenso de origem não está na linha da moeda vazia.

**Rastreio:** RF01–RF05.

---

## T2 — `snippet` no detalhe do Template

**Depende de:** T1.

O `findDetail` já lê `merge_field.snippet`. O serviço descarta o campo ao montar o JSON.

**Repositório `.` — `src/backend/`**

| Arquivo | Ação |
|---|---|
| `modules/documents/models/template.ts` | `MergeFieldDetail` ganha `snippet: string`. |
| `modules/documents/services/template.service.ts` | `getDetail` copia `field.snippet`. `sourceValue` permanece. |
| `__test__/documents/services/get-template-detail.test.ts` | O detalhe devolve o `snippet` gravado e o `sourceValue` que já existia. |

**Repositório `.` — `src/frontend/`**

| Arquivo | Ação |
|---|---|
| `src/api/templates.types.ts` | `MergeFieldDetail` ganha `snippet: string`. |

Não mudar confirmar, `GET …/docx`, schema SQL nem `source_value`.

**Validação (executada na T5):** `getDetail` inclui `snippet` e não apaga `sourceValue`.

**Rastreio:** contrato do `GET /templates/:templateId` na Solução 1.

---

## T3 — Troca na geração, blob intacto

**Depende de:** T2.

**Repositório `.` — `src/backend/`**

| Arquivo | Ação |
|---|---|
| `modules/documents/models/template.ts` | `TemplateMergeField` ganha `snippet: string`. |
| `modules/documents/repositories/template.repository.ts` | `findForGeneration` inclui `snippet` no `SELECT`. Não dá `UPDATE` em `template` nem em `merge_field`. |
| `modules/contracts/utils/apply-merge-field-tags.ts` | Passa a receber os fields (nome, snippet, três contagens) e o mapa efetivo. Tag com itens: `setValue`, como hoje. Sem tag: a regra de ocorrência. Contagem divergente lança, sem `save`. |
| `modules/contracts/services/generate-docx.service.ts` | Entrega os fields a essa função. O `catch` que já responde `"The template file could not be processed."` permanece. `buildEffectiveValues` não muda de regra. |
| `__test__/helpers/build-docx-plain-occurrences.ts` | Novo. DOCX sem `w:sdt` e sem `w:tag`, com o mesmo trecho no corpo e no cabeçalho e uma frase travada que não é o snippet. |
| `__test__/contracts/services/apply-merge-field-tags.test.ts` | Novo, sem SDK. Tag presente chama `setValue`. Sem tag e com contagem igual, troca só os matches. Contagem diferente lança e não grava sucesso. |
| `__test__/contracts/services/generate-docx.superdoc.test.ts` | O caso com tag permanece. Caso novo sem tag: corpo e cabeçalho ficam com o valor, a frase travada permanece, o `docx_blob` no SQLite é o mesmo buffer. Caso em que o trecho não pode ser aplicado: `FileUnreadableError` com a mensagem de RF10, e o blob gravado não muda. Ler `word/document.xml` e `word/header1.xml` do zip para separar corpo e cabeçalho. |
| `__test__/contracts/routes/contracts.generate.test.ts` | No 200, o `docx_blob` da linha é o buffer de antes do `POST`. A contagem de `template` que o teste já confere permanece. O mock continua devolvendo item de tag, para o caminho `setValue` dos testes HTTP não quebrar. |

`fillAndExport` já abre o buffer, deixa o `apply` lançar antes do `save` e fecha a origem com `discard`. Não gravar o buffer de saída de volta na linha.

**Validação (executada na T5):** o teste sintético com tag passa; o caso sem tag troca corpo e cabeçalho e conserva a cláusula; contagem divergente não devolve o arquivo de origem; a linha `template` não muda.

**Rastreio:** RF06, RF07, RF09, RF10.

---

## T4 — Conferência: valor, sublinhado e faixa

**Depende de:** T1, T2 e T3.

**Repositório `.` — `src/frontend/`**

| Arquivo | Ação |
|---|---|
| `src/lib/generation/decorate-generation-marks.ts` | Novo. A regra da folha. Reusa o cuidado de `decorate-snippets.ts` (marca inline, ignorar `[data-v2-print-semantics]`, snippet mais longo primeiro). Não importa decisão de revisão de Template. |
| `src/lib/generation/decorate-generation-marks.spec.ts` | Novo. Valor preenchido vira `mark is-variable`, no corpo e num nó de cabeçalho. Cláusula que não é snippet fica sem marca. Obrigatório vazio mostra `Still to fill in` com `mark is-empty`. O mapa efetivo omite a chave `scope_amount_in_words` e, com moeda preenchida, mostra o extenso derivado no lugar do snippet desse field. |
| `src/components/generation/GenerationReviewViewer.vue` | Uma instância, blob original, modo viewing. Depois da pintura, e de novo quando o SuperDoc repinta, decorar com `observeContent` / `withoutObservingContent`, como `ReviewDocument.vue`. Deixa de chamar `applyPreviewValues`. |
| `src/lib/generation/apply-preview-values.ts` | Remover se ficar sem caller. O spec que só faz `selectByTag` sai junto. A derivação do extenso continua em `effective-values.ts`. |
| `src/views/ContractReviewView.vue` | Com todo obrigatório preenchido, antes do download, a faixa não é `Callout`. Elemento com a frase exata, `role="status"`, sem borda, fundo e texto dos tokens de sucesso, padding 12px, raio `--radius-md`. O aviso de vazio continua `Callout` `variant="danger"` `role="alert"`. A frase de download concluído não muda. |
| `src/views/ContractReviewView.spec.ts` | Todos preenchidos: a frase, `role="status"`, sem classe de borda, download habilitado. Um obrigatório vazio: a frase de sucesso ausente, download desabilitado, aviso da US 0018 presente. O viewer segue mockado; a marca é o spec do decorador. |
| `src/styles/tokens.css` | `--color-success: #17734c`, `--color-success-soft: #eaf7f1`, `--color-success-ink: #17734c`. São os valores de `.ai/product/prototype/styles.css`. |
| `src/styles/app.css` | `@theme` mapeia `--color-success`, `--color-success-soft` e `--color-success-ink` para as classes Tailwind. |
| `src/styles/review-marks.css` | `.mark.is-empty`: fundo `--color-danger-soft`, texto `--color-danger-ink`, contorno `2px solid var(--color-danger)`. `.mark.is-variable` já é o sublinhado `2px` em `--color-variable-line`, fundo transparente e texto `--color-ink`. Não redefinir a marca da revisão do Template. |

**Visual:**

| Estado | Protótipo | Seção da design spec |
|---|---|---|
| Valor desta geração na folha | [prototypes/bug0001-review-filled.png](./prototypes/bug0001-review-filled.png) | [BUG0001 — Conferência com o valor desta geração](./design-spec.md). A figura ainda mostra o texto de origem; o alvo é o valor digitado nesta geração. O DOCX não tem figura: a prova do arquivo é a T3. |
| Faixa e sublinhado | [prototypes/bug0007-review-ready.png](./prototypes/bug0007-review-ready.png) | [Todos os blanks preenchidos](./design-spec.md) |
| Campo vazio | [prototypes/bug0007-review-empty.png](./prototypes/bug0007-review-empty.png) | [Campo vazio](./design-spec.md) |

A folha continua SuperDoc, não uma segunda página HTML. O aviso de vazio lista as descriptions, como a US 0018. A divergência já registrada na design spec não troca essa frase.

**Validação (executada na T5):** a faixa sem borda, os tokens, `role="status"`, `is-variable` no valor preenchido, `is-empty` com `Still to fill in` e o download desabilitado.

**Rastreio:** RF06 no que a folha mostra, RF08, RF11–RF13.

---

## T5 — Fechamento do ciclo

**Depende de:** T4.

**Repositório `.`**

Rodar os três comandos da seção Comandos, nesta ordem. Corrigir o que essa corrida mostrar e rodar de novo só o comando que falhou, ainda dentro desta tarefa. Não abrir outra leva de lint no meio das tarefas anteriores.

Gravar uma entrada em [changes.md](./changes.md):

```markdown
## YYYY-MM-DD — desenvolvimento

- O que mudou:
- Por quê:
- Arquivos:
```

A entrada cobre o ciclo. Não commitar.

**Validação:** `npm run lint` sem erro, `npm test` verde com `APP_ENV=test` e `SQLITE_PATH=/tmp/suite.sqlite`, e `test:superdoc` verde. `changes.md` existe com essa leva. O checkout continua `feature/bug-backlog-format`, sem commit novo.

**Rastreio:** a tabela "Testes exigidos" da spec.
