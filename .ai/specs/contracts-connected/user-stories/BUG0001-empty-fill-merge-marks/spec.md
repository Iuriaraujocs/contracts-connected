---
status: draft
us: BUG0001
us_ids: ["BUG0001", "BUG0007", "BUG0008"]
project: contracts-connected
---

# Spec: Formulário vazio, valores preenchidos no DOCX e marcas da conferência

> **BUG0001, BUG0007, BUG0008** · Projeto: `contracts-connected` · Fontes:
> [BUG0001](../../../../backlog/BUG0001-contrato-gerado-nao-substitui-valores/BUG0001-contrato-gerado-nao-substitui-valores.md),
> [BUG0007](../../../../backlog/BUG0007-conferencia-faixa-e-sublinhado/BUG0007-conferencia-faixa-e-sublinhado.md),
> [BUG0008](../../../../backlog/BUG0008-formulario-abre-com-dados-do-template/BUG0008-formulario-abre-com-dados-do-template.md)

Complexidade **média**: o mesmo fluxo de geração atravessa o formulário no cliente, a conferência SuperDoc e o `POST /contracts/:templateId` no Document Service. O contrato HTTP não muda de método nem de path. Não há migração na solução recomendada. Duas soluções no fim (como o valor entra no DOCX e na folha).

Não é user story. Não há narrativa Como / Quero / Para. Os três sintomas, os critérios e o fora de escopo de cada bug permanecem separados.

Visual: [`design-spec.md`](./design-spec.md) e [`prototypes/`](./prototypes/). Interface em **inglês**. A tela real do formulário é `#/contracts/new/fill` e a da conferência é `#/contracts/new/review`, as mesmas rotas do protótipo. Toda chamada HTTP do navegador é relativa a `http://localhost:8080` ([ADR 0007](../../../../product/adr/0007-um-express.md)). A geração não envia `provider` e não chama modelo ([ADR 0002](../../../../product/adr/0002-ia-nao-redige-clausula.md)).

---

## Restrição de processo

Texto do humano, como chegou. Não altera sintoma nem critério de aceitação.

```
trabalhe em spec conjunta
developer roda em dev mode, comandos lint e tests roda só no final de ciclo de implementação,
QA testa apenas sintaxe
delivery só commita, push, abre Pull Request e atualiza docs necessarias
trabalhe no diretorio principal, e não em worktree
```

Leitura operacional:

- Uma spec, um plano futuro e um ciclo de implementação neste checkout. Sem worktree e sem branch nova nesta fase.
- O desenvolvedor implementa com o app de desenvolvimento. Lint e testes rodam uma vez, no fim do ciclo, não no meio das tarefas.
- O QA desta demanda verifica sintaxe. Os critérios abaixo continuam o contrato de comportamento e permanecem testáveis.
- O delivery desta demanda commita, faz push, abre pull request e atualiza a documentação necessária. Não faz merge.

---

## Contexto

Depois de escolher um Template confirmado, a pessoa preenche os Merge fields e confere o Subcontrato antes de baixar o DOCX. O Template guarda o Contrato de origem. A geração troca cada Merge field aceito pelo valor desta geração, inclusive no cabeçalho e no rodapé, e deixa a Cláusula travada como no Template. O Valor por extenso acompanha a moeda e não se digita. O Contrato gerado não é persistido.

Hoje as três superfícies falham em pontos diferentes: o formulário abre com o valor de origem, a conferência e o DOCX continuam esse texto, e a faixa de sucesso e o sublinhado da conferência não seguem o protótipo.

## Problema

| Bug | Sintoma | Onde |
|---|---|---|
| BUG0008 | A página de preenchimento abre com os Merge fields já preenchidos com o valor do Contrato de origem | `#/contracts/new/fill` |
| BUG0001 | A conferência e o DOCX baixado mostram o Contrato de origem. O arquivo Word é uma cópia desse contrato. Os Merge fields não aparecem trocados pelos valores preenchidos | `#/contracts/new/review` e o DOCX baixado |
| BUG0007 | A faixa "Every blank has a value. You can download the Word file." destoa do protótipo. Os Merge fields preenchidos não têm o sublinhado `mark is-variable` | `#/contracts/new/review` |

BUG0008 não é a causa escrita de BUG0001. Esvaziar o formulário não substitui o valor na conferência nem no DOCX. A faixa e o sublinhado não substituem o valor. A dependência BUG0001 → BUG0007 fica dentro desta spec: o sublinhado incide sobre o valor preenchido que BUG0001 passa a mostrar.

## Referências do produto

- PRD: [F06](../../../../product/prd/prd.md#f06--escolher-o-template-em-card-e-preencher-os-merge-fields-juntos), [F07](../../../../product/prd/prd.md#f07--conferir-o-documento-preenchido-e-baixar-o-docx), [cenário Bayside](../../../../product/prd/prd.md#cenário-de-aceite)
- Protótipo: `prototype#/contracts/new/fill`, `prototype#/contracts/new/review` — [`design-spec.md`](./design-spec.md)
- System Design: [mapa de telas](../../../../product/system-design/system-design.md#mapa-de-telas), [componentes](../../../../product/system-design/system-design.md#componentes) (página do subcontrato, marca, aviso), [variações permitidas](../../../../product/system-design/system-design.md#variações-permitidas)
- Arquitetura: [dados](../../../../product/architecture/architecture.md#dados) (blob original; Contrato gerado não persistido), [padrões](../../../../product/architecture/architecture.md#padrões-de-desenvolvimento) (`POST /contracts/:templateId`, códigos de erro), [estratégia de testes](../../../../product/architecture/architecture.md#estratégia-de-testes)
- ADRs: [0002](../../../../product/adr/0002-ia-nao-redige-clausula.md), [0004](../../../../product/adr/0004-superdoc-agpl-e-docx-engine.md), [0007](../../../../product/adr/0007-um-express.md)
- Specs já entregues: [US 0008](../US0008-docx-generation-merge/spec.md) (tag SuperDoc = `merge_field.name`), [US 0017](../US0017-lote-h/spec.md) (formulário e conferência)
- Glossário: Merge field, Cláusula travada, Contrato de origem, Contrato gerado, Valor por extenso, Pronto para enviar
- Orientação do humano: a restrição de processo acima; o formulário abre vazio (BUG0008)

## Estado atual do código

| Área | O que o código faz hoje |
|---|---|
| Formulário | `startFromTemplate` copia `sourceValue` para `values` e para `initialValues`. `#/contracts/new/fill` mostra esse texto. O subtítulo é "Values start from your source subcontract file. Change only what this job needs." Não há campo para `scope_amount_in_words`. Com moeda vazia, `MoneyField` não renderiza a linha de extenso |
| Blob | `POST /templates` grava o DOCX enviado, sem content control. `docs/subcontract-palmetto-drywall.docx` tem `word/document.xml`, `word/header1.xml` e `word/footer1.xml` com zero `w:sdt` e zero `w:tag` |
| Geração | `POST /contracts/:templateId` com `{ values }` abre o blob e chama `contentControls.selectByTag` + `text.setValue` por `merge_field.name`. Sem tag, o `save` devolve o arquivo de origem. `findForGeneration` não lê `snippet` nem `source_value` |
| Teste SuperDoc | `generate-docx.superdoc.test.ts` passa com um DOCX sintético que já nasce com tag. Não cobre o arquivo de exemplo |
| Conferência | `GenerationReviewViewer` monta o blob original em modo viewing e tenta o mesmo `selectByTag`. A folha permanece o Contrato de origem. Nenhuma passagem recebe `mark is-variable` nem `mark is-empty` |
| Faixa | Com todos os obrigatórios preenchidos, `Callout` `variant=success` mostra a frase pedida, com borda e classes `bg-success-soft` / `text-success-ink`. `tokens.css` não declara `--color-success`, `--color-success-soft` nem `--color-success-ink`. `app.css` não mapeia essas cores no `@theme`. O protótipo dessa faixa não tem borda |
| Marca | `.mark.is-variable` existe em `review-marks.css` (sublinhado `2px` em `--color-variable-line`) e é usada na revisão do Template, não na conferência. `.mark.is-empty` não está nesse CSS |
| Download vazio | Campo obrigatório vazio mantém o botão desabilitado e não chama `POST /contracts/:templateId`. Isso permanece |

## Goals

- [ ] BUG0008 — ao escolher um Template, `#/contracts/new/fill` abre com cada Merge field digitável vazio. Nenhum campo mostra valor do Contrato de origem nem outro dado do Template.
- [ ] BUG0008 — não há input de Valor por extenso. Com a moeda vazia, a linha de extenso não mostra o extenso do Contrato de origem.
- [ ] BUG0008 — voltar da conferência mantém o que foi digitado nesta geração. Sair e escolher o mesmo Template de novo abre vazio, sem a digitação anterior e sem o valor de origem.
- [ ] BUG0001 — a conferência e o DOCX mostram o valor preenchido em toda ocorrência visível, inclusive cabeçalho e rodapé. O Valor por extenso acompanha a moeda preenchida. A Cláusula travada permanece o texto do Template.
- [ ] BUG0001 — com Merge field obrigatório vazio, o download permanece indisponível e o produto não entrega o DOCX.
- [ ] BUG0007 — com todo blank preenchido, a faixa é a de sucesso do protótipo, com a frase exata, fundo `--color-success-soft` e texto `--color-success-ink`.
- [ ] BUG0007 — cada Merge field preenchido visível, inclusive cabeçalho e rodapé, tem sublinhado sólido `--color-variable-line`. Cláusula travada não tem esse sublinhado.
- [ ] BUG0007 — com obrigatório vazio, a faixa de sucesso não aparece, o campo vazio usa o estado vazio do protótipo e o download continua indisponível.

## Non-Goals

- BUG0002 (endereço com `#` e `/new`), US 0020 (página e frase depois do download), histórico de Contratos gerados.
- Regra nova além do que a US 0018 e a US 0008 já pedem, salvo o que cada bug corrige.
- Apagar ou alterar `source_value` guardado no Template. O valor de origem continua na linha; só deixa de entrar no formulário.
- A frase do subtítulo de `#/contracts/new/fill`. O BUG0008 deixa essa frase fora e não define o texto novo. Esta spec não inventa a frase.
- O texto do aviso de campo vazio já definido na US 0018.
- Reescrever o PRD, o System Design, a US 0017 ou o protótipo HTML nesta fase.
- Trocar o SuperDoc por outra biblioteca de DOCX ou por uma segunda folha HTML no lugar do viewer ([ADR 0004](../../../../product/adr/0004-superdoc-agpl-e-docx-engine.md), variação já aprovada na US 0018).

---

## BUG0008 — Formulário abre com dados do Template

Severidade crítica. Depende da US 0017 (`done`). A tela é `prototype#/contracts/new/fill`, rota real `#/contracts/new/fill`.

### Requisitos funcionais

| # | Requisito | Critérios de aceitação (BDD) |
|---|---|---|
| RF01 | Abre vazio (CA01) | **Given** um Template confirmado com ao menos um Merge field digitável **And** esse Merge field tem valor do Contrato de origem **When** escolho esse Template e a página de preenchimento abre **Then** cada Merge field digitável está vazio **And** nenhum campo mostra o valor do Contrato de origem **And** posso digitar as informações do Subcontrato novo |
| RF02 | Extenso sem dado de origem (CA02) | **Given** o Template tem Merge field de valor em moeda com valor do Contrato de origem **When** a página de preenchimento acaba de abrir e esse campo está vazio **Then** não há campo digitável de Valor por extenso **And** a linha de Valor por extenso não mostra o extenso do Contrato de origem |
| RF03 | Volta da conferência (CA03) | **Given** digitei informações do Subcontrato novo no formulário **And** abri a conferência **When** volto ao formulário **Then** cada campo mostra o que foi digitado nesta geração **And** nenhum campo volta a mostrar o valor do Contrato de origem **And** o que foi digitado permanece |
| RF04 | Todos os campos de origem (CA04) | **Given** um Template em que todo Merge field digitável tem valor do Contrato de origem **When** abro a página de preenchimento sem digitar **Then** cada Merge field digitável está vazio **And** o valor do Contrato de origem não aparece em nenhum campo |
| RF05 | Nova geração (CA05) | **Given** digitei valores neste formulário e saí do fluxo de geração **When** escolho o mesmo Template de novo **Then** cada Merge field digitável abre vazio **And** o formulário não mostra o que digitei na geração anterior **And** o formulário não mostra o valor do Contrato de origem |

### Cenários de teste (0008)

#### Happy path
- [ ] **Given** Template cujo `sourceValue` de `selling_company_name` é "Palmetto Drywall & Framing Co." **When** Choose **Then** o input desse campo é `""` e o texto "Palmetto Drywall & Framing Co." não está em nenhum controle (RF01, RF04).

#### Edge
- [ ] **Given** moeda vazia na abertura **Then** não existe input `scope_amount_in_words` e a linha visível não contém o extenso de `$412,750.00` nem de outro valor de origem (RF02).
- [ ] **Given** digitei "Bayside Concrete Co." e fui à conferência **When** Back and edit **Then** o campo mostra "Bayside Concrete Co." (RF03).

#### Failure
- [ ] **Given** digitei um valor, confirmei sair do fluxo e escolhi o mesmo card **Then** o campo abre `""`, sem o valor digitado e sem o `sourceValue` (RF05).

---

## BUG0001 — Contrato gerado não substitui os valores

Severidade crítica. Depende das US 0008, 0017 e 0018 (`done`). Os valores preenchidos são os que a pessoa digitou nesta geração (BUG0008). Não há fallback para o Contrato de origem quando o campo ficou vazio: isso continua o download indisponível da US 0018.

### Requisitos funcionais

| # | Requisito | Critérios de aceitação (BDD) |
|---|---|---|
| RF06 | Conferência e DOCX (CA01) | **Given** um Template confirmado com Merge fields preenchidos no formulário **And** pelo menos um valor preenchido é diferente do valor no Contrato de origem **When** abro a conferência e baixo o arquivo Word **Then** a conferência mostra o valor preenchido em toda ocorrência visível desse Merge field **And** o arquivo Word mostra o mesmo valor preenchido nessas ocorrências **And** quando o Merge field também está no cabeçalho ou no rodapé, essas ocorrências mostram o valor preenchido **And** o Valor por extenso acompanha o valor em moeda preenchido, como a US 0018 e a US 0008 já exigem |
| RF07 | Repetição e cláusula travada (CA02) | **Given** um trecho recusado na revisão permanece Cláusula travada no Template **And** um mesmo Merge field aceito aparece mais de uma vez no documento **When** preencho esse Merge field com um valor diferente do Contrato de origem e baixo o Word **Then** todas as ocorrências visíveis mostram o valor preenchido **And** a Cláusula travada na conferência e no arquivo Word permanece o texto aprovado no Template |
| RF08 | Campo vazio não entrega cópia (CA03) | **Given** pelo menos um Merge field obrigatório do formulário está vazio **When** estou na conferência **Then** o download permanece indisponível, como na US 0018 **And** o produto não entrega um arquivo Word do Contrato gerado |
| RF09 | Sucesso não é cópia | **Given** o valor preenchido difere do texto de origem desse Merge field **When** `POST /contracts/:templateId` responde 200 **Then** o DOCX, aberto de novo, contém o valor preenchido em cada ocorrência desse field no corpo, no cabeçalho e no rodapé em que a confirmação registrou ocorrência **And** a Cláusula travada permanece **And** a resposta não é o blob do Template com o texto de origem ainda no lugar do valor preenchido |
| RF10 | Falha não baixa cópia | **Given** o Template abre e o valor foi enviado **When** o motor não consegue aplicar um Merge field obrigatório **Then** a resposta não é HTTP 200 **And** o corpo é o erro já existente `file_unreadable` (422), mensagem "The template file could not be processed." **And** o cliente permanece na conferência e não dispara o download |

### Cenários de teste (0001)

#### Happy path
- [ ] **Given** fixture sem content control, com o mesmo trecho no corpo e no cabeçalho, e uma frase travada **When** gero com valor diferente **Then** corpo e cabeçalho mostram o valor e a frase travada permanece (RF06, RF07, RF09).

#### Edge
- [ ] **Given** o Template inclui `scope_amount_in_words` e a moeda preenchida é `$638,000.00` **When** baixo o Word **Then** o extenso derivado dessa moeda está no arquivo e no lugar visível da conferência, e o payload não envia `scope_amount_in_words` (RF06).
- [ ] **Given** o DOCX de teste já tem content control com tag igual ao `name` **When** gero **Then** o teste sintético atual continua passando (RF09).

#### Failure
- [ ] **Given** um obrigatório vazio **When** a conferência renderiza **Then** o botão de download está desabilitado e não há `POST /contracts/:templateId` (RF08).
- [ ] **Given** o motor não aplica o field **When** a pessoa baixa **Then** 422 `file_unreadable` e nenhum arquivo é salvo (RF10).

---

## BUG0007 — Faixa de sucesso e sublinhado na conferência

Severidade média. Depende da US 0018 (`done`) e do BUG0001, nesta mesma spec. O visual é o de [`design-spec.md`](./design-spec.md).

### Requisitos funcionais

| # | Requisito | Critérios de aceitação (BDD) |
|---|---|---|
| RF11 | Faixa e sublinhado (CA01) | **Given** todo Merge field editável tem valor, como na US 0018 **And** os valores exibidos são os preenchidos, como no BUG0001 **When** abro a conferência, antes de baixar **Then** vejo a faixa com a frase "Every blank has a value. You can download the Word file." **And** essa faixa tem fundo `--color-success-soft` e texto `--color-success-ink` **And** cada Merge field preenchido visível no documento tem sublinhado sólido na cor `--color-variable-line` |
| RF12 | Cabeçalho, rodapé e cláusula travada (CA02) | **Given** um Merge field preenchido também aparece no cabeçalho ou no rodapé **And** o documento tem uma Cláusula travada **When** leio a conferência com todos os blanks preenchidos **Then** as ocorrências preenchidas do cabeçalho e do rodapé têm o mesmo sublinhado sólido `--color-variable-line` **And** a Cláusula travada não tem esse sublinhado |
| RF13 | Campo vazio (CA03) | **Given** pelo menos um Merge field obrigatório está vazio **When** estou na conferência **Then** a faixa "Every blank has a value. You can download the Word file." não aparece **And** o campo vazio usa o estado vazio do protótipo: fundo `--color-danger-soft`, texto `--color-danger-ink` e contorno `--color-danger` **And** o texto visível dessa ocorrência é "Still to fill in" **And** o download permanece indisponível, como na US 0018 |

A faixa de sucesso não tem borda. O protótipo mede fundo `#eaf7f1`, texto `#17734c`, padding 12px, raio 6px, `role="status"`. Esses valores são os tokens `--color-success-soft`, `--color-success-ink` e `--radius-md`, não uma cor nova. O sublinhado é `border-bottom: 2px solid var(--color-variable-line)`, fundo transparente, texto `--color-ink`.

### Cenários de teste (0007)

#### Happy path
- [ ] **Given** todos os digitáveis preenchidos **When** a conferência abre, antes do download **Then** a faixa tem a frase, o fundo, o texto e `role="status"`, e cada valor preenchido visível tem o sublinhado verde contínuo (RF11).

#### Edge
- [ ] **Given** o mesmo field no corpo e no cabeçalho, e uma cláusula travada **Then** só as ocorrências preenchidas levam o sublinhado (RF12).

#### Failure
- [ ] **Given** `selling_company_name` vazio **Then** a faixa de sucesso não está na página, cada ocorrência visível desse field mostra "Still to fill in" com o estado vazio, e o download está desabilitado (RF13). O aviso em inglês da US 0018 permanece; esta demanda não troca a frase desse aviso.

---

## Requisitos não-funcionais

- **Performance:** uma instância SuperDoc na conferência. A geração continua síncrona, sem job e sem persistir o Contrato gerado. O blob do Template não é reescrito na solução recomendada.
- **Segurança:** sem auth (MVP). `POST /contracts/:templateId` não aceita `provider`. Log não grava valores do Subcontrato nem corpo do DOCX. A geração não chama o AI Service.
- **Acessibilidade:** a faixa de sucesso é `role="status"`. O aviso de campo vazio continua `role="alert"`. Download desabilitado conserva `aria-disabled` e `aria-describedby="check-error"`. O estado vazio não depende só da cor: tem contorno e o texto "Still to fill in".
- **Licença:** SuperDoc só no viewer do cliente e no módulo de documentos da geração ([ADR 0004](../../../../product/adr/0004-superdoc-agpl-e-docx-engine.md)).

## Contratos

Erro padrão, já em uso: `{ "error": { "code": string, "message": string } }`, `message` em inglês.

Nenhum método nem path novo. A geração continua `POST /contracts/:templateId`. O detalhe do Template continua `GET /templates/:templateId`. O blob continua `GET /templates/:templateId/docx`.

### `POST /contracts/:templateId`

Inalterado no path, no método e no corpo. Não envia `provider`.

**Request**

```json
{
  "values": {
    "selling_company_name": "string | valor digitado, trim, sem scope_amount_in_words"
  }
}
```

`values` é um mapa string → string. Chave desconhecida ao Template: 422 `validation_error`. Campo obrigatório ausente ou vazio, ou moeda inválida quando o Template tem `scope_amount_in_words`: 422 `empty_field`. O servidor deriva `scope_amount_in_words` da moeda, como na US 0008. O cliente continua omitindo essa chave.

**Response — sucesso (`200`)**

`Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document`

`Content-Disposition: attachment; filename="<título sanitizado>.docx"`

Corpo: bytes DOCX (magic `PK`). O texto das ocorrências de cada Merge field é o valor efetivo desta geração, no corpo e, quando a confirmação registrou ocorrência, no cabeçalho e no rodapé. Cláusula travada igual à do blob antes da troca daquele field. Nenhuma linha nova no SQLite. A linha `template` e o blob guardado não mudam na solução recomendada.

**Respostas de erro**

| Código | `code` | Condição |
|---|---|---|
| 404 | `not_found` | `templateId` inexistente |
| 422 | `empty_field` | Obrigatório vazio, ou moeda ausente ou inválida quando há extenso |
| 422 | `validation_error` | Corpo inválido ou chave que não é Merge field deste Template |
| 422 | `file_unreadable` | O arquivo não abre, ou um Merge field obrigatório não pôde ser aplicado. Mensagem quando a aplicação falha: "The template file could not be processed." |

O cliente, nesse 422 de arquivo, permanece em `#/contracts/new/review` e não salva o arquivo.

### `GET /templates/:templateId`

Contrato vigente. A solução recomendada acrescenta um campo. A outra solução não acrescenta.

**Response `200` vigente**

```json
{
  "id": "uuid",
  "title": "string",
  "category": "string | null",
  "sourceFileName": "string",
  "confirmedAt": "ISO-8601",
  "mergeFields": [
    {
      "name": "string",
      "description": "string",
      "sourceValue": "string | null",
      "definitionSource": "accepted_suggestion | additional_field",
      "wide": "boolean",
      "long": "boolean"
    }
  ]
}
```

`sourceValue` continua na resposta. O formulário não o usa como valor inicial. 404 `not_found` se o Template não existe.

**Acréscimo só da Solução 1:** cada item de `mergeFields` ganha `snippet` (string), o trecho já gravado em `merge_field.snippet`. Cliente antigo ignora a chave. A Solução 2 não envia `snippet`.

### `GET /templates/:templateId/docx`

**Response `200`:** o blob guardado, `Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document`. Na Solução 1 esse blob continua o DOCX original, sem tag. Na Solução 2, depois do backfill, o blob guardado contém os content controls. 404 `not_found`. 422 `file_unreadable` se o blob não lê.

## Testes exigidos

Estratégia de [`architecture.md`](../../../../product/architecture/architecture.md#estratégia-de-testes): Vitest, SQLite em `/tmp` com `APP_ENV=test`, sem Gemini e sem Groq. O teste SuperDoc real fica em `*.superdoc.test.ts`, fora do mock global.

Nesta demanda o desenvolvedor roda lint e a suíte uma vez, no fim do ciclo. O QA verifica sintaxe. A tabela é o que essa corrida final cobre. Não é um pedido para o QA executar o comportamento no browser.

| Nível | O que cobre | Critérios |
|---|---|---|
| Unitário, cliente | Sessão de geração nasce com valor `""` mesmo com `sourceValue`; volta da conferência conserva o digitado; nova sessão depois de `clearGeneration` nasce vazia | RF01–RF05 |
| Unitário, cliente | Mapa de preview e payload de generate omitem `scope_amount_in_words` e não copiam `sourceValue` para o valor inicial | RF02, RF06 |
| Unitário, servidor | `buildEffectiveValues` deriva o extenso e rejeita vazio e moeda inválida | RF06, RF08 |
| Integração HTTP + SQLite `/tmp` | `POST /contracts/:id` com fixture sem tag substitui corpo e cabeçalho, conserva a cláusula travada, não altera a contagem de `template` nem o blob | RF06, RF07, RF09 |
| Integração SuperDoc | O teste sintético com tag continua passando. Um segundo caso, sem tag, falha com `file_unreadable` se o trecho não for aplicado, e não devolve o blob original | RF09, RF10 |
| Componente Vue | Faixa sem borda, tokens de sucesso, `role="status"`; marca `is-variable` no valor preenchido; marca `is-empty` com "Still to fill in" e download desabilitado | RF11–RF13 |

## Dependências

- US 0008, US 0017 e US 0018 entregues. Nenhuma está em aberto.
- BUG0007 depende do valor que BUG0001 mostra. Os dois entram no mesmo ciclo.
- BUG0008 depende da US 0017 e não depende dos outros dois bugs para o formulário. O mesmo ciclo entrega os três.
- SuperDoc no cliente e no Document Service. Sem serviço externo novo.

## Perguntas em aberto

- [x] **Resolvida em 2026-12-12.** O humano confirmou que esta entrega revoga o pré-preenchimento. O formulário abre vazio. PRD F06 versão 4, System Design versão 8, US 0017 CA02, US 0018 CA06 e o protótipo em `#/contracts/new/fill` foram alinhados. O subtítulo perdeu a frase que dizia que os valores começam no arquivo. Nenhuma frase nova foi escrita. `source_value` continua guardado no Template.

Não há segunda pergunta.

## Decision Log

| # | Data | Decisão | Justificativa | Alternativas rejeitadas |
|---|---|---|---|---|
| D1 | 2026-12-12 | O subtítulo de `#/contracts/new/fill` não muda nesta demanda | O BUG0008 põe a frase fora de escopo e diz que o texto novo não foi decidido | Inventar uma frase em inglês nesta spec |

## Implementation Plan

→ [`plan.md`](./plan.md) _(gerado após aprovação da spec)_

---

## Solução 1: Troca efêmera no SuperDoc, blob original intacto

### Descrição

O formulário deixa de copiar `sourceValue`. Na geração, o Document Service abre o blob original no SuperDoc, localiza cada Merge field pelo `snippet` já gravado (corpo, cabeçalho e rodapé, nas contagens da confirmação) e grava o valor efetivo só nessas ocorrências. Se o arquivo já tiver content control com tag igual ao `name`, o caminho atual de `setValue` permanece. O blob da linha `template` não é reescrito. A conferência aplica o mesmo valor visível sobre o viewer e pinta as marcas. A faixa de sucesso usa os tokens do protótipo, sem borda.

### Implementação (esboço)

**Monorepo — frontend** (`src/frontend/`):

- `startFromTemplate` inicia cada Merge field digitável com `""`. `initialValues` segue esse vazio, para a geração seguinte e para o "sujo" da saída. `sourceValue` não entra no input, nem como placeholder.
- `MoneyField` continua sem input de extenso. Com moeda vazia, a linha não exibe extenso de origem.
- `GET /templates/:id` passa a ler `snippet`. A conferência usa esse trecho para achar a ocorrência no documento aberto, mostra o valor digitado (e o extenso derivado, quando o field existe) e aplica `mark is-variable`. Ocorrência de obrigatório vazio mostra "Still to fill in" com `mark is-empty`. Texto que não é Merge field não recebe marca.
- A faixa de todos preenchidos, antes do download, deixa de usar a borda do `Callout`. Fundo `--color-success-soft`, texto `--color-success-ink`, `role="status"`, a frase exata. Os três tokens de sucesso entram em `tokens.css` e no `@theme`, porque hoje a classe não tem cor. `.mark.is-empty` entra em `review-marks.css` com os tokens de perigo já existentes.
- O subtítulo perde a frase que afirmava o pré-preenchimento. Nenhuma frase nova é escrita.

**Monorepo — backend** (`src/backend/`):

- `findForGeneration` passa a entregar `snippet` e as contagens de corpo, cabeçalho e rodapé.
- `fillAndExport` aplica o valor com SuperDoc. Tag existente: `setValue`, como hoje. Sem tag: a ocorrência é o trecho cujo texto é o `snippet` naquela parte (corpo, cabeçalho ou rodapé), no número de vezes gravado na confirmação. Não é troca global de uma substring dentro de uma Cláusula travada. Extenso derivado entra nesse mapa, como hoje.
- Se uma ocorrência contada não puder ser aplicada sem alterar cláusula travada, `FileUnreadableError` com a mensagem de RF10. Não há `save` do blob de origem como se fosse sucesso.
- A linha `template` e `merge_field.source_value` não são atualizadas. Não há coluna nova.

**Dados:**

- Nenhuma migração. O DOCX de exemplo e os Templates já confirmados continuam sem tag no disco. A troca acontece na resposta da geração e na folha.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | O blob guardado continua o DOCX original, como a arquitetura descreve. Template já confirmado passa a gerar sem backfill. O teste com tag sintética continua válido. A falha não entrega cópia. |
| ❌ Contras | A conferência precisa do `snippet` no `GET`, um campo a mais. Achar o trecho sem tag repete, com limite, o risco que a US 0008 evitou ao exigir tag: por isso a troca é contada e falha fechada, em vez de `replace` livre. O viewer e o Document Service precisam concordar no que é ocorrência. |

### Avaliação de risco

| Fator | Avaliação |
|---|---|
| Sistemas envolvidos | Cliente Vue e Document Service (módulo `contracts` + leitura de `merge_field`) |
| Impacto em produção | `MÉDIO` — o DOCX baixado deixa de ser cópia do Contrato de origem; o volume SQLite não é reescrito |
| Risco de regressão | `MÉDIO` — geração, conferência, download com campo vazio, extenso e cláusula travada |
| Migração de dados | `NENHUMA` |

### Esforço estimado

`MÉDIO`

### Recomendação

`✅ RECOMENDADA`

**Justificativa:** corrige o arquivo real, que não tem tag, sem transformar o blob guardado em outro arquivo e sem migração. O caminho por tag que a US 0008 aprovou continua para fixture que já tem tag. A restrição do ADR 0004 permanece: quem escreve o DOCX é o SuperDoc, não OOXML editado à mão e não outra biblioteca.

---

## Solução 2: Gravar content controls no blob e fazer backfill

### Descrição

No confirmar, e uma vez nos Templates já gravados, o SuperDoc envolve cada ocorrência do `snippet` num content control com tag igual ao `name`, exibindo ainda o texto de origem. O `POST /contracts/:templateId` fica como está: `selectByTag` + `setValue`. A conferência passa a achar tag no blob devolvido por `GET …/docx`. O formulário vazio e as marcas CSS são os mesmos da Solução 1. O `GET /templates/:id` não ganha `snippet`.

### Implementação (esboço)

**Monorepo — frontend:**

- O mesmo esvaziamento de `startFromTemplate`, a mesma faixa e as mesmas classes `mark is-variable` / `mark is-empty`.
- `applyPreviewValues` continua por tag, agora sobre um blob que tem tag. O extenso derivado entra na exibição, como na geração.

**Monorepo — backend:**

- `confirm` reescreve o buffer com SuperDoc antes do `INSERT`: uma tag por ocorrência contada, texto visível igual ao de origem. Cláusula travada sem tag.
- Um passo único relê cada `template.docx_blob` já gravado, aplica a mesma marcação e grava o blob de volta. `source_value` e `snippet` não mudam.
- `GenerateDocxService` não ganha outro algoritmo. Sem tag depois do backfill, segue o 422 `file_unreadable` de RF10 em vez de devolver cópia.

**Dados:**

- Migração de conteúdo: reescrita do `docx_blob` existente. O schema SQL não ganha coluna. O blob deixa de ser byte a byte o arquivo enviado.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | O caminho que já está no código e no teste sintético passa a valer para o arquivo real. A identidade do field continua a tag, como a US 0008 decidiu. A conferência não precisa de campo novo na API. |
| ❌ Contras | Contradiz a frase da arquitetura de que a linha guarda o DOCX original. Exige backfill do volume local. Confirmar passa a alterar o arquivo. Um Template gravado no meio do backfill continuaria gerando cópia até ser reprocessado. Reverter é restaurar bytes. |

### Avaliação de risco

| Fator | Avaliação |
|---|---|
| Sistemas envolvidos | Confirmação de Template, volume SQLite, geração e viewer |
| Impacto em produção | `ALTO` — reescreve o blob de cada Template confirmado |
| Risco de regressão | `ALTO` — confirmar, reabrir o DOCX na conferência e gerar |
| Migração de dados | `ADDITIVE` no schema, reescrita do blob existente |

### Esforço estimado

`ALTO`

### Recomendação

`❌ NÃO RECOMENDADA`

**Justificativa:** completa a premissa da US 0008, e por isso não é uma variação cosmética. O custo é reescrever o arquivo que a arquitetura trata como o Contrato de origem guardado, mais um backfill, para um defeito que a troca na hora da geração resolve sem tocar a linha. Se esta solução for a escolhida, a reescrita do blob passa nas três condições de ADR (difícil de reverter, surpreendente sem contexto, tradeoff real) e o ADR entra na etapa seguinte. Esta fase não grava ADR.
