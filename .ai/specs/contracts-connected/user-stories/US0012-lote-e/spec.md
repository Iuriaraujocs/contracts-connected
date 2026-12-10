---
status: draft
us: "0012"
us_ids: ["0012", "0013"]
project: contracts-connected
---

# Spec: Lote E — Cadastrar Contrato de origem (F01) e provider no canto da página (F02)

> **US #0012, #0013** · Projeto: `contracts-connected` · Fontes:
> [US0012](../../../../backlog/US0012-cadastrar-contrato-origem/US0012-cadastrar-contrato-origem.md),
> [US0013](../../../../backlog/US0013-provider-canto-pagina/US0013-provider-canto-pagina.md)

Complexidade **média**. O cadastro e o select já existem desde o Lote C (US 0006). O lote fecha as lacunas de comportamento: carga de arquivo, título repetido, rota de espera `#/templates/new/analysis`, recuperação após falha, Demo "de amostra" para Word fora dos três exemplos, e a garantia de que trocar o select nunca reanalisa. Há uma decisão de solução (onde nasce a leitura de amostra do Demo) em **Soluções**, no fim.

Visual: [`design-spec.md`](./design-spec.md) e [`prototypes/`](./prototypes/) (`us0012-template-upload.png`, `us0013-analysis-reading.png`, `us0013-analysis-failed.png`). A interface **segue o protótipo** `.ai/product/prototype/index.html`. Toda chamada de produto é **relativa à origem `http://localhost:8080`** (ADR 0007). Nenhuma chamada do navegador a `:3001`, `:3002` ou `/internal/ai/*`.

---

## Contexto

A Renee configura um Template a partir de um Subcontrato Word que ela já usa. O primeiro passo (F01) traz o arquivo, dá Título e Categoria. O segundo (F02) dispara a leitura com o provider que ela escolheu no canto, e termina em Sugestões ou numa falha com recuperação. Sem isso, a revisão sim/não (US 0014) e o resumo (US 0015) não têm o que revisar.

## Problema

| Lacuna | Onde aparece |
|---|---|
| `Read my document` chama a API na própria tela de upload; não existe rota `#/templates/new/analysis`, nem tela de falha com "Read the file again" | US 0012 CA02; US 0013 CA03 |
| Falha de provider hoje vira alerta inline no upload; o protótipo e o System Design a levam para a tela de espera/erro | US 0013 CA03 |
| Título repetido só é detectado no confirmar (`422 title_taken`); a Renee não vê aviso ao digitar | US 0012 CA03 |
| Arquivo que não é Word (extensão) só é recusado no clique de ler, não na escolha | US 0012 CA06 |
| `DemoProvider` extrai por regex do texto; Word fora dos três exemplos não tem leitura de amostra nem sinal de "amostra" na resposta | US 0013 CA07 |
| Não há estado de rascunho entre as rotas; recarregar não é testado como descarte | US 0012 CA05 |
| Modo "Create a subcontract" desabilitado; select nunca foi verificado fora do cadastro | US 0013 CA01, CA06 |
| Troca do select na revisão não tem garantia de "não reanalisa" | US 0013 CA04 |

## Referências do produto

- PRD: F01 e F02 em [`prd/prd.md`](../../../../product/prd/prd.md).
- Protótipo: `prototype#/templates/new`, `#/templates/new/analysis`, `#/templates/new/review`, `#/contracts/new`. Decomposto em [`design-spec.md`](./design-spec.md).
- System Design: seções Componentes, Padrões de interação (carregando, erro do servidor, trocar a leitura), Mapa de telas, Variações permitidas.
- Arquitetura: `architecture.md` seções Dados (rascunho vive na tela), Integrações externas (falha de provider, uma chamada por ação, `maxRetries` 0), Padrões de desenvolvimento (schema de erro), Segurança (allow-list de contexto, tetos de 2 MB e 8 mil caracteres).
- ADRs: [0003](../../../../product/adr/0003-chamada-unica-com-vercel-ai-sdk.md), [0005](../../../../product/adr/0005-fronteira-do-prompt.md), [0007](../../../../product/adr/0007-um-express.md), [0008](../../../../product/adr/0008-rotas-internas-ai-e-facade.md).
- Orientação do humano para esta spec: "Spec phase only"; UI deve bater com `.ai/product/prototype/`; API em `:8080`; sem `plan.md`; spec conjunta das US 0012 e 0013.

## Estado atual do código (`main`)

| Área | O que existe | O que este lote muda |
|---|---|---|
| `src/frontend/src/router.ts` | Rotas `/` (redirect) e `/templates/new` (`TemplateUploadView`) | Adiciona `/templates/new/analysis` e guardas; stubs de `review`, `summary`, `/contracts/new` |
| `views/TemplateUploadView.vue` | Dropzone com carga de 700 ms (`FILE_OPEN_MS`), título, categoria, `Read my document` que chama `analyzeTemplate` e mostra erro inline; overlay "Reading the document…" na própria tela | Passa a só validar e navegar para `analysis`; o overlay e o erro de provider saem daí |
| `components/FileDropzone.vue` | "Opening your file…", `accept=".doc,.docx"`, desabilita durante a carga | Recusa não-Word já na escolha/solta (CA06) |
| `components/AppHeader.vue` | Select "Read files with" (Gemini, Groq, Demo) no `App.vue`, valor `demo` por padrão, fornecido por `analysisProviderKey` | Inalterado; ganha teste de presença nos dois modos |
| `components/ModeTabs.vue` | "Create a subcontract" desabilitado (`Coming soon`) | Habilita e navega para `#/contracts/new` (stub) |
| `api/templates.ts` | `analyzeTemplate(file, provider)` → `POST /templates/analyze` | Tipa `standIn`; acrescenta `listTemplates()` (`GET /templates`) |
| `modules/documents/routes/templates.ts` | `POST /templates/analyze`, `POST /templates`, `GET /templates` (≤100), `DELETE /templates/:id` | `analyze` passa o nome do arquivo ao facade e devolve `standIn` |
| `modules/documents/services/analyze-upload.ts` | Valida provider, extrai texto, chama facade, mapeia `validation_error` → `provider_unavailable` | Repassa `fileName`; propaga `standIn` |
| `modules/ai` (`DemoProvider`, facade, catálogo) | Demo por regex no texto (valor `$…`, número, projeto); Gemini/Groq ao vivo; erro `provider_unavailable` | Demo ganha leitura de amostra por nome de arquivo (Solução 1) |
| Banco | `template.title` com `UNIQUE(title)` **sensível a maiúsculas** | Sem migração |

Sem estado de rascunho no cliente, sem Pinia/Vuex no `package.json` do frontend (estado de provider é `ref` provido em `App.vue`).

## Goals

- [ ] Em `#/templates/new`, a ordem visual é: zona de arquivo (com `Choose a file`), `Template title` (obrigatório), `Category (optional)`, `Read my document`. Nenhum botão ou lista oferece os três arquivos de `docs/`.
- [ ] `Read my document` leva a `#/templates/new/analysis` e a chamada usa o valor do select **no instante do clique**; nada é gravado em SQLite antes da confirmação (US 0015).
- [ ] Escolher/soltar um Word mostra "Opening your file…" por 700 ms, desabilita `Read my document`, não dispara análise, e reinicia se outro Word chegar antes do fim.
- [ ] Arquivo que não é Word, ou Word que o servidor não abre, mostra aviso humano em inglês sem perder Título, Categoria nem arquivo.
- [ ] Título igual a um Template confirmado (comparação sem diferenciar maiúsculas e espaços nas pontas) mostra aviso e permite editar sem perder o resto.
- [ ] Falha de Gemini/Groq (`provider_unavailable`) mostra "We didn't get a reading back." com Título, Categoria e arquivo, `Read the file again` e `Back`; retentar usa o select atual.
- [ ] Demo com Word fora dos três exemplos segue para revisão com Sugestões de amostra e a nota "This is a sample subcontract. The preview didn't open the words in your file."
- [ ] Trocar o select em qualquer tela **nunca** dispara `POST /templates/analyze`; decisões já gravadas permanecem.
- [ ] O select permanece no canto superior nos dois modos; geração de contrato não chama modelo.
- [ ] Recarregar ou sair antes de salvar descarta o rascunho; só Templates confirmados existem na lista.

## Non-Goals

- UI de revisão sim/não, marcas, painel (US 0014). Aqui só existe o stub da rota e o contrato do rascunho.
- Resumo, Campo adicional, sugestão de nome/descrição de trecho marcado à mão, confirmar e salvar (US 0015).
- Lista de Templates, formulário e download em `#/contracts/new*` (F05–F07). Aqui só existe um stub para o modo ser navegável.
- Diálogo "Leave without saving?" (nasce com a revisão, US 0014).
- Novo provider, mudança do catálogo, mudança de schema SQLite.
- Alterar a regra de Título único no servidor (ver Pergunta 2).

## Requisitos Funcionais

### US 0012 — F01

| # | Requisito | Critérios de Aceitação (BDD) |
|---|---|---|
| RF01 | Ordem e conteúdo da tela de cadastro (CA01) | **Given** `#/templates/new` em inglês **When** a tela abre **Then** a primeira seção (kicker `Original document`) traz a zona de arquivo com texto `Drop a Word file here`, dica `One Word file from your computer.` e o controle `Choose a file` **And** abaixo vêm `Template title` e `Category (optional)` **And** não existe botão, menu ou lista com os nomes dos três `.docx` de `docs/` |
| RF02 | Disparar a análise (CA02) | **Given** `.docx` válido escolhido, `Template title` = `Lakewood concrete` e select em `Demo` **When** clico `Read my document` **Then** a URL vira `#/templates/new/analysis` com a espera curta (barra e frase de status) **And** exatamente uma `POST /templates/analyze` sai com `provider=demo` **And** `GET /templates` não ganha item novo |
| RF03 | Provider lido no instante da ação | **Given** select em `Demo` ao abrir e mudado para `Groq` antes do clique **When** clico `Read my document` **Then** o corpo leva `provider=groq` |
| RF04 | Título obrigatório | **Given** `Template title` vazio ou só espaços **When** clico `Read my document` **Then** vejo `Give this template a title to continue.` junto do campo, com `aria-invalid="true"` e `aria-describedby="form-error"`, e nenhuma chamada sai |
| RF05 | Arquivo obrigatório | **Given** título preenchido e nenhum arquivo **When** clico `Read my document` **Then** vejo `Choose a Word file to continue.` e nenhuma chamada sai |
| RF06 | Título duplicado (CA03) | **Given** existe Template confirmado `Riverside HVAC` **And** digito `Riverside HVAC` (ou `riverside hvac`) com arquivo e Categoria já informados **When** o campo muda e quando clico `Read my document` **Then** vejo, em inglês e linguagem humana, `You already have a template with this title. Change it before you save.` **And** arquivo e Categoria permanecem **And** ao editar o Título para um valor livre o aviso some sem recarregar |
| RF07 | Arquivo que não abre — servidor (CA04) | **Given** título preenchido e um `.docx` corrompido **When** a análise responde `422 file_unreadable` **Then** volto a `#/templates/new` com `We couldn't open that file, so nothing was saved. Your title and category are still here. Choose a Word subcontract and try again.` **And** Título, Categoria e nome do arquivo permanecem **And** nenhum Template existe em `GET /templates` |
| RF08 | Carga curta ao escolher Word (CA06) | **Given** `#/templates/new` **When** escolho ou solto `.doc`/`.docx` **Then** a zona mostra `Opening your file…` com `role="status"`, `Read my document` fica `disabled`, nenhuma análise começa **And** passados 700 ms o nome do arquivo aparece e o botão volta **And** se outro Word chegar antes dos 700 ms a contagem recomeça com o arquivo novo |
| RF09 | Não-Word recusado na hora (CA06) | **Given** `#/templates/new` **When** escolho `notes.pdf` **Then** o aviso de arquivo que não abre aparece de imediato, sem `Opening your file…` **And** Título e Categoria permanecem **And** `Read my document` não inicia análise |
| RF10 | `prefers-reduced-motion` | **Given** `prefers-reduced-motion: reduce` **When** a carga ou a espera aparecem **Then** o indicador não gira e o texto (`Opening your file…`, `Reading the document…`) permanece |
| RF11 | Rascunho descartável (CA05) | **Given** arquivo e Título informados, sem salvar **When** recarrego o app ou navego para `#/contracts/new` **Then** o rascunho some, `GET /templates` não o contém, e abrir `#/templates/new/analysis` direto redireciona para `#/templates/new` |

### US 0013 — F02

| # | Requisito | Critérios de Aceitação (BDD) |
|---|---|---|
| RF12 | Select visível nos dois modos (CA01) | **Given** `http://localhost:8080` **When** estou em qualquer rota de `#/templates/*` ou `#/contracts/*` **Then** a barra superior fixa mostra `Read files with` e as opções `Gemini`, `Groq`, `Demo`, fora do contador `Step N of 4` **And** o padrão é `Demo` |
| RF13 | Modo "Create a subcontract" navegável | **Given** `#/templates/new` **When** clico `Create a subcontract` **Then** vou a `#/contracts/new` (stub), o select continua no canto e o botão ativo muda (`font-bold text-ink`) |
| RF14 | Demo chega a Sugestões (CA02) | **Given** select `Demo` e `subcontract-gulfstream-mechanical.docx` **When** a análise termina **Then** a resposta é `200` com ≥ 1 Sugestão, cada uma com `snippet`, `name`, `description` e sem campo de tipo **And** o cliente guarda as Sugestões no rascunho e navega para `#/templates/new/review` |
| RF15 | Falha de provider (CA03) | **Given** select `Gemini` ou `Groq` e `422 provider_unavailable` **When** a análise falha **Then** a tela `#/templates/new/analysis` mostra `We didn't get a reading back.`, o aviso `<Provider> didn't send a reading back. Your title, category, and file are still here. Choose another option in the corner and read the file again.` e as linhas Title, Category (`None` se vazia) e File **And** nada é gravado |
| RF16 | Retentar com outro provider (CA03) | **Given** a tela de falha **When** troco o select para `Demo` e clico `Read the file again` **Then** sai uma nova `POST /templates/analyze` com `provider=demo` e o **mesmo** arquivo em memória, sem redigitar Título **And** `Back` volta a `#/templates/new` com Título, Categoria e nome do arquivo intactos |
| RF17 | Trocar o select não reanalisa (CA04) | **Given** `#/templates/new/review` com ≥ 1 decisão sim/não gravada no rascunho **When** mudo o select de `Demo` para `Groq` **Then** nenhuma `POST /templates/analyze` sai **And** as decisões do rascunho permanecem inalteradas. O mesmo vale em `#/templates/new`, `analysis` (com requisição em andamento ou falhada) e `#/contracts/*` |
| RF18 | Análise vazia (CA05) | **Given** `200 { suggestions: [] }` **When** a análise termina **Then** o cliente navega direto para `#/templates/new/summary`, sem tela de pergunta sim/não **And** isso é distinto de `provider_unavailable` (sem tela de falha) |
| RF19 | Geração não chama modelo (CA06) | **Given** `#/contracts/new` (e, quando existirem, `fill` e `review`) **When** navego, preencho e avanço **Then** o select continua visível **And** nenhuma `POST /templates/analyze` nem `/internal/ai/*` sai |
| RF20 | Demo fora dos três exemplos (CA07) | **Given** select `Demo` e `my-own-subcontract.docx` (nome fora de `subcontract-gulfstream-mechanical.docx`, `subcontract-summit-ridge-electric.docx`, `subcontract-palmetto-drywall.docx`) **When** a análise termina **Then** a resposta é `200` com `standIn: true` e ≥ 1 Sugestão de amostra **And** a revisão mostra `This is a sample subcontract. The preview didn't open the words in your file.` **And** o fluxo pode chegar ao Template confirmado |
| RF21 | Demo nos três exemplos | **Given** Demo e um dos três nomes **When** a análise termina **Then** `standIn: false` e a nota de amostra não aparece |
| RF22 | Gemini/Groq nunca são de amostra | **Given** provider `gemini` ou `groq` **When** a análise tem sucesso **Then** `standIn` é `false` independentemente do nome do arquivo |
| RF23 | Estados de espera | **Given** `#/templates/new/analysis` com requisição em andamento **When** o tempo passa **Then** a frase de `role="status"` avança por `Reading the document…`, `Looking for what can change…`, `Getting your review ready…`; a barra enche sem completar antes da resposta; ao sucesso vai a 100 % e segura 350 ms antes de navegar |
| RF24 | Clique repetido | **Given** análise em andamento **When** clico de novo ou volto e leio de novo **Then** no máximo uma requisição está ativa; a anterior é abortada (`AbortController`) e a resposta atrasada é ignorada |

### Cenários de Teste

#### Happy Path
- [ ] **Given** Demo e `docs/subcontract-palmetto-drywall.docx` com Título `Lakewood concrete` **When** clico `Read my document` **Then** passo por `analysis` e chego a `review` com ≥ 1 Sugestão (RF02, RF14).
- [ ] **Given** Gemini falhando **When** troco para Demo e leio de novo **Then** chego a `review` sem redigitar (RF15, RF16).

#### Edge Cases
- [ ] **Given** dois Words escolhidos em 300 ms **When** passam 700 ms do segundo **Then** só o segundo nome aparece (RF08).
- [ ] **Given** título `  Riverside HVAC ` com espaços **When** comparo **Then** o aviso aparece (RF06).
- [ ] **Given** `GET /templates` retorna 100 itens e o Título está além deles **When** leio **Then** o aviso não aparece e o servidor decide no confirmar (US 0015; limite documentado na Pergunta 2).
- [ ] **Given** Demo e arquivo `PALMETTO.DOCX` (caixa diferente) **When** leio **Then** é tratado como exemplo conhecido, porque a comparação do nome não diferencia maiúsculas (RF21, D5).
- [ ] **Given** `200 { suggestions: [] }` **When** termina **Then** vou a `summary` (RF18).

#### Failure Cases
- [ ] **Given** `.pdf` **When** escolho **Then** aviso imediato, sem carga (RF09).
- [ ] **Given** `.docx` corrompido **When** servidor responde `file_unreadable` **Then** volto ao upload com aviso e campos preservados (RF07).
- [ ] **Given** arquivo > 2 MB **When** servidor responde `422 file_unreadable` (mensagem de tamanho) **Then** a mesma recuperação de RF07 com a mensagem do servidor.
- [ ] **Given** `provider=xyz` no corpo **When** `POST /templates/analyze` **Then** `422 validation_error`, sem chamar modelo.
- [ ] **Given** rede caída (fetch rejeita) **When** leio **Then** tela de falha genérica `We didn't get a reading back.` com a mesma recuperação, sem nomear provider inventado.

## Requisitos Não-Funcionais

- **Performance**: carga de arquivo 700 ms exatos (constante `FILE_OPEN_MS`); `GET /templates` ≤ 100 itens, chamado uma vez ao abrir o cadastro e uma vez no clique de ler; nenhuma outra chamada na digitação.
  - [ ] Sem N+1; a comparação de título é local sobre a lista já carregada
  - [ ] Uma única `analyze` ativa por vez
- **Segurança**:
  - [ ] Entrada validada na borda (`provider` e arquivo) com Zod / regra existente; teto de 2 MB mantido
  - [ ] O nome do arquivo é lido **só** pelo `DemoProvider` para escolher a leitura; não entra no prompt, não vai ao modelo ao vivo, não vai a log (ADR 0005)
  - [ ] Nenhuma chave no cliente; nenhum acesso do navegador a `:3002`
  - [ ] Mensagens de erro humanas, sem stack, sem caminho, sem nome de provider interno
- **Acessibilidade**:
  - [ ] Espera com `role="status"`; erro com `role="alert"`
  - [ ] Título vazio e repetido com `aria-describedby`
  - [ ] Foco visível `--focus`; `Back` e `Read the file again` alcançáveis por teclado
  - [ ] `lang="en"` e todo texto visível em inglês

## Contratos

Tudo na origem `http://localhost:8080`. Erro padrão: `{ "error": { "code": string, "message": string } }`.

### `POST /templates/analyze` (existe; **estendido**)

**Request** `multipart/form-data`
- `file`: binário `.docx` (≤ 2 MB). O `originalname` do multipart é lido pelo Demo.
- `provider`: `"gemini" | "groq" | "demo"`.

**Response `200`**
```json
{
  "suggestions": [
    { "snippet": "string", "name": "string", "description": "string", "uncertainName": false }
  ],
  "standIn": false
}
```
`standIn` é **novo e aditivo**: `true` só no Demo com nome de arquivo fora dos três exemplos. Gemini e Groq sempre `false`. Cliente que ignore o campo continua funcionando. O campo **não** entra no schema Zod de saída do modelo (`suggestionsOutputSchema`); é montado pelo facade.

**Respostas de erro**

| Código | `error.code` | Condição |
|---|---|---|
| 422 | `file_unreadable` | Sem arquivo; > 2 MB; DOCX que o SuperDoc não abre |
| 422 | `validation_error` | `provider` ausente ou fora do enum |
| 422 | `provider_unavailable` | Gemini/Groq sem resposta, timeout, corpo fora do Zod, chave ausente, texto > 8 mil caracteres |
| 500 | — | Erro interno (`{ "error": { "code": "internal_error", "message": "…" } }`) |

### `GET /templates` (existe, sem mudança)

**Response `200`** `{ "templates": [{ "id", "title", "category": string|null, "confirmedAt", "mergeFieldCount" }] }`, até 100, ordenados por `confirmedAt` desc. Usado só para o aviso de Título repetido.

### Contrato do rascunho no cliente (estado de tela, **não** é API)

```ts
type TemplateDraft = {
  title: string
  category: string
  file: File            // em memória; nunca em storage
  fileName: string
  phase: 'holding' | 'reading' | 'failed' | 'review' | 'summary'
  providerUsed: 'gemini' | 'groq' | 'demo'
  suggestions: Suggestion[]
  standIn: boolean
  decisions: Record<string, 'variable' | 'fixed'>   // US 0014 preenche
}
```
Vive num módulo singleton (`useTemplateDraft`), sem `localStorage` nem `sessionStorage`. Recarregar descarta (RF11).

### Rotas do cliente

| Hash | Guarda | Comportamento |
|---|---|---|
| `#/templates/new` | nenhuma | Cadastro. Preserva o rascunho em `holding`/`failed` |
| `#/templates/new/analysis` | sem rascunho → `#/templates/new` | `reading` espera; `failed` mostra falha; `review`/`summary` redireciona à etapa |
| `#/templates/new/review` | sem rascunho ou sem sugestões → `#/templates/new` | Stub mínimo nesta entrega (P3): só prova a navegação e guarda o rascunho; a UI real é da US 0014 |
| `#/templates/new/summary` | idem | Stub |
| `#/contracts/new` | nenhuma | Stub com `No template yet.` e caminho para `#/templates/new`; não chama modelo |

## Testes exigidos

| Nível | O que cobre | Critérios |
|---|---|---|
| Unitário (Vitest, backend) | `DemoProvider`: três nomes → regex no texto, `standIn:false`; qualquer outro nome (inclusive caixa diferente do exemplo, tratado como exemplo) → amostra com ≥ 1 Sugestão e `standIn:true`; Gemini/Groq mockados → `standIn:false` | RF14, RF20–RF22 |
| Integração pela borda (Vitest + Supertest, SQLite `/tmp`) | `POST /templates/analyze` com `.docx` dos três exemplos e com um `.docx` sintético de outro nome; `file_unreadable` (corrompido, >2 MB, sem arquivo); `validation_error` (provider inválido); provider mockado falhando → `provider_unavailable`; **nenhuma** linha em `template` depois | RF07, RF14, RF15, RF20–RF22 |
| Componente (Vitest + Vue Test Utils, `fetch` mockado) | `FileDropzone`: 700 ms com timers falsos, reinício, não-Word imediato; `TemplateUploadView`: validações, aviso de Título repetido (caixa e espaços), navegação a `analysis`, `provider` lido no clique; `TemplateAnalysisView`: espera, sucesso → `review`, vazio → `summary`, `provider_unavailable` → falha, retry com outro provider usa o mesmo `File`, `Back` preserva campos, clique repetido aborta; `AppHeader` presente com 3 opções em todas as rotas; troca do select não chama `fetch` em nenhuma rota | RF01–RF13, RF15–RF19, RF23, RF24 |
| Roteador | Guardas sem rascunho redirecionam; recarga simulada (store novo) descarta | RF11 |
| Fronteira | `boundary.test.ts` existentes continuam verdes (cliente não importa backend; `ai` não importa `documents`) | ADR 0001/0008 |
| Ponta a ponta manual (QA, `http://localhost:8080`, `APP_ENV=test`) | Jornada: Demo + Palmetto até `review`; Groq sem chave → falha → Demo → sucesso; `.pdf`; Word renomeado → nota de amostra; screenshot lado a lado com `prototypes/` | RF01–RF24 |

A suíte **não** chama Gemini nem Groq (architecture `Estratégia de testes`).

## Dependências

- US 0003 (catálogo), 0005 (`/templates/analyze`), 0006 (shell Vue, upload, header), 0009 (providers ao vivo): já na `main`.
- US 0014 consome o rascunho e a rota `review`; US 0015 consome `summary`, `GET/POST /templates` e a regra `title_taken`.
- Sem migração SQLite.
- Sem nova dependência npm prevista (router e Vue Test Utils já presentes).

## Perguntas em Aberto

- [ ] **P1 (não bloqueante)** — Aviso de Título repetido bloqueia o avanço para análise ou só avisa? Esta spec **avisa e deixa avançar**, como o protótipo (`Change it before you save.`); o bloqueio duro fica no confirmar (`422 title_taken`, US 0015). Se o produto quiser bloquear já em `Read my document`, é uma linha de código a mais; custo: uma chamada de modelo a menos desperdiçada. Responsável: humano/PO.
- [ ] **P2 (não bloqueante)** — O protótipo compara Título sem diferenciar maiúsculas; o SQLite tem `UNIQUE(title)` **sensível** a maiúsculas. Um Título `riverside hvac` passaria no servidor mas avisaria no cliente. Proposta: manter o cliente conservador e abrir ajuste de coluna (`COLLATE NOCASE`) na US 0015. Responsável: humano/PO + US 0015.
- [ ] **P3 (não bloqueante)** — As telas `review`, `summary` e `contracts/new*` são de outras US. Esta spec entrega **stubs** discretos só para a navegação de RF13, RF17 e RF18 serem testáveis. Aceita? Alternativa: testar RF17 e RF18 só em componente/roteador e deixar o E2E para as US 0014/0015. Responsável: humano.
- [ ] **P4 (não bloqueante)** — Select padrão: PRD deixa em aberto; esta spec mantém `Demo` (como a prévia e o código atual). Responsável: humano.
- [ ] **P5 (não bloqueante)** — O System Design diz que no Demo "um arquivo que não é um dos três não abre"; a US 0013 CA07 diz que abre com leitura de amostra. Vale a US (RF20). O System Design/PRD merecem revisão pelo `product-flow` para não contradizer. Responsável: `product-flow`.

Nenhuma pergunta bloqueia uma solução honesta.

## Decision Log

| # | Data | Decisão | Justificativa | Alternativas Rejeitadas |
|---|------|---------|---------------|-------------------------|
| D1 | 2026-12-10 | Rascunho em módulo singleton em memória no cliente | Architecture: rascunho vive na tela; recarregar descarta (CA05); File não cabe em storage | `sessionStorage` (sobreviveria a recarga, violando CA05); Pinia (dependência nova sem ganho) |
| D2 | 2026-12-10 | Análise roda na rota `analysis`, não na de upload | CA02 manda ir a `#/templates/new/analysis`; protótipo e System Design colocam espera e falha lá | Manter overlay no upload (diverge do protótipo e dos CA) |
| D3 | 2026-12-10 | Aviso de Título repetido no cliente via `GET /templates` e sem bloqueio | Protótipo; nenhuma rota nova; servidor já é a verdade no confirmar | Novo `GET /templates/title-available` (rota extra por ganho pequeno) |
| D4 | 2026-12-10 | `standIn` aditivo na resposta de analyze, montado pelo facade fora do Zod do modelo | CA07 exige a nota na revisão; o cliente não deve inferir pelo nome | Cliente inferir pelo nome (Solução 2) |
| D5 | 2026-12-10 | Comparação de nome dos três exemplos sem diferenciar maiúsculas | Windows entrega nomes com caixa variável | Igualdade estrita |

## Soluções

### Solução 1: Leitura de amostra no `DemoProvider`, sinal `standIn` na resposta

#### Descrição

O Document Service repassa `file.originalname` ao facade de IA. O `DemoProvider` mantém a leitura por regex para os três nomes conhecidos e, para qualquer outro nome, devolve um conjunto fixo de Sugestões de amostra (do catálogo publicado: valor do contrato, número do subcontrato, nome do projeto) e o facade acrescenta `standIn: true` ao corpo.

#### Implementação (esboço)

**Monorepo — backend** (`src/backend/modules/...`):
- `documents/routes/templates.ts`: passa `analyzeReq.file.originalname` para `analyzeUploadedDocx`.
- `documents/services/analyze-upload.ts`: `input.fileName?: string`; encaminha ao `deps.analyze`; propaga `standIn` ao corpo `200`.
- `ai/services/analyze.ts` e `ai/providers/types.ts`: `AnalyzeInput.fileName?`; `AnalyzeDocumentResult` ganha `standIn: boolean` fora do `suggestionsOutputSchema`.
- `ai/providers/demo.ts`: `KNOWN_DEMO_FILES` (3 nomes, minúsculas); se não conhecido, `sampleSuggestions(catalog)` e marca `standIn`.
- `ai/routes/internal.ts`: aceita `fileName` opcional no corpo interno (Zod `.optional()`), sem exigir.
- Testes colocalizados (`*.test.ts`) por regra de `testing`.

**Monorepo — frontend** (`src/frontend/src/...`):
- `api/templates.ts`: tipa `standIn`; `listTemplates()`.
- `drafts/useTemplateDraft.ts` (novo): singleton do rascunho.
- `views/TemplateUploadView.vue`: valida, aviso de Título, navega.
- `views/TemplateAnalysisView.vue` (novo): espera, falha, retry, `AbortController`.
- `views/ReviewStubView.vue`, `SummaryStubView.vue`, `ContractsStubView.vue` (novos, mínimos).
- `components/FileDropzone.vue`: recusa não-Word na escolha; `ModeTabs.vue`: navegação; `components/AnalysisWait.vue`, `AnalysisFailed.vue`, `Callout.vue` (novos, conforme `design-spec.md`).
- `router.ts`: rotas e guardas.

**Dados**: nenhuma migração.

#### Tradeoffs

| | |
|---|---|
| ✅ Prós | A regra de "amostra" mora num só lugar (o Demo) e é testável com a suíte do backend; o cliente não inventa Sugestão; o contrato fica rastreável; Gemini/Groq intactos |
| ❌ Contras | Altera facade e rota interna (pequeno); nome do arquivo vira entrada do Demo (documentado, fora do prompt) |

#### Avaliação de Risco

| Fator | Avaliação |
|-------|-----------|
| Sistemas envolvidos | Frontend Vue; módulos `documents` e `ai` do mesmo processo Express |
| Impacto em produção | `BAIXO` — campo aditivo, sem migração |
| Risco de regressão | `MÉDIO` — toca `TemplateUploadView` (US 0006) e o facade (US 0005); testes de US 0005/0006 precisam ser mantidos |
| Migração de dados | `NENHUMA` |

#### Esforço estimado

`MÉDIO`

#### Recomendação

`✅ RECOMENDADA`

**Justificativa**: respeita ADR 0003/0005/0008 (a decisão de Demo fica no AI module, o cliente consome contrato), é a única que deixa o QA provar CA07 por teste de borda.

---

### Solução 2: Cliente decide a amostra, backend inalterado

#### Descrição

O cliente compara o nome do arquivo com os três exemplos; se for outro, chama `POST /templates/analyze` normalmente (regex do Demo, possivelmente com 0 Sugestões) e, se vier vazio ou fora dos três, substitui por Sugestões de amostra embutidas no bundle e marca `standIn` localmente.

#### Implementação (esboço)

**Monorepo — frontend**:
- `drafts/demoSamples.ts` com Sugestões fixas; `TemplateAnalysisView.vue` decide.
- Resto idêntico à Solução 1.

**Monorepo — backend**: nenhuma mudança.

**Dados**: nenhuma.

#### Tradeoffs

| | |
|---|---|
| ✅ Prós | Zero mudança de backend; menor diff |
| ❌ Contras | Duplica o catálogo no cliente e deriva dele; mistura resposta real e sintética no navegador; o Demo do servidor e o do cliente podem divergir; CA07 só testável em componente; fere a separação "AI decide, cliente apresenta" |

#### Avaliação de Risco

| Fator | Avaliação |
|-------|-----------|
| Sistemas envolvidos | Só frontend |
| Impacto em produção | `BAIXO` |
| Risco de regressão | `MÉDIO` — duas fontes de verdade para Demo |
| Migração de dados | `NENHUMA` |

#### Esforço estimado

`BAIXO`

#### Recomendação

`⚠️ CONDICIONAL`

**Justificativa**: só se o humano quiser congelar o backend neste lote. Não recomendada porque cria dívida e esconde lógica de produto no cliente.

## ADRs propostos

Nenhum. D4 é detalhe de contrato dentro do ADR 0008; não passa nas três condições de `domain-modeling` (reversível, não surpreendente, sem custo real de troca).

## Implementation Plan

→ [`plan.md`](./plan.md) _(fora do escopo da fase Spec; gerado após aprovação humana da solução)_
