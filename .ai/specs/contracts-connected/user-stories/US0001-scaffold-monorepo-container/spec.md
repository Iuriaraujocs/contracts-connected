---
status: draft
us: "0001"
project: contracts-connected
---

# Spec: Scaffold do monorepo e container único

> **US #0001** · Projeto: `contracts-connected` · Fonte: [`.ai/backlog/US0001-scaffold-monorepo-container/US0001-scaffold-monorepo-container.md`](../../../../backlog/US0001-scaffold-monorepo-container/US0001-scaffold-monorepo-container.md)

Complexidade **média**: um processo Express, um contrato HTTP e um fork real de empacotamento. Duas soluções. A escolha de listeners não é solução: o humano fechou um Express só.

---

## Contexto

O monorepo ainda não tem código de aplicação. As features de produto precisam de um runtime único: `docker compose up -d` sobe o cliente Vue e os módulos Document e AI no mesmo container.

Document e AI não têm porta. São módulos com controller Express, montados no mesmo processo que serve o estático do Vue. A saúde é uma rota desse app. Não há fetch entre portas.

Os CA03 e CA04 do backlog ainda citam `3001` e `3002`. Esta spec não edita a US. O contrato abaixo é o que vale para a implementação.

## Problema

Não existe workspaces npm, imagem, Compose nem processo HTTP. Sem isso, as US 0002 e 0003 não têm onde abrir SQLite nem onde montar controller.

## Referências do produto

- PRD: não cita scaffold. O runtime habilita F01–F07; nenhuma tela entra nesta US.
- Protótipo: não há aceite visual. Sem `design-spec.md`.
- System Design: tokens e componentes ficam para a US 0006.
- Arquitetura: [Repositórios](../../../../product/architecture/architecture.md#repositórios), [Ambientes](../../../../product/architecture/architecture.md#ambientes), [Serviços Docker](../../../../product/architecture/architecture.md#serviços-docker), [Padrões de desenvolvimento](../../../../product/architecture/architecture.md#padrões-de-desenvolvimento), [Estratégia de testes](../../../../product/architecture/architecture.md#estratégia-de-testes). O texto de portas dessa arquitetura (`8080`, `3001`, `127.0.0.1:3002`) fica para o ADR proposto no retorno desta etapa. Esta spec não segue esse trecho.
- ADRs: [0001](../../../../product/adr/0001-dois-services-no-monorepo.md) mantém os dois módulos separados no código (Document não importa provider nem monta prompt; AI não abre SQLite nem SuperDoc). [0006](../../../../product/adr/0006-container-unico.md) mantém um container, uma imagem, um volume. A frase de portas do ADR 0006 e a frase do ADR 0001 que manda a chamada atravessar `http://127.0.0.1:3002` são o trecho que o ADR proposto substitui. O ADR 0004 descreve a licença da imagem final; SuperDoc não entra nesta US.
- Orientação do humano para esta spec, verbatim: "ai service e document service não ficaram em portas separadas, serão acessadas via controller express". Essa restrição fecha o desenho. Não é pergunta.

## Estado atual do código

Repositório sem código de aplicação. Não há `package.json`, `Dockerfile`, `docker-compose.yml`, `.env.example` nem `src/`. O `.gitignore` tem duas entradas (`.cursor/mcp.json` e `.ai/references/first-contract-challenge-v2/`). Nenhuma US anterior entregou runtime.

## Goals

- [ ] A raiz tem workspaces npm `src/frontend` e `src/backend`, cada um com `package.json` e script `start` ou `build` chamado pela raiz.
- [ ] `docker compose up -d` na raiz constrói a imagem `node:22-bookworm` e deixa o service `app` em execução, healthy, sem reinício em loop.
- [ ] `GET http://localhost:8080/` responde HTML `2xx`.
- [ ] `GET http://localhost:8080/health` responde `200` com o JSON da seção Contratos. O corpo afirma que os módulos `documents` e `ai` estão montados nesse processo. Não há URL, não há porta e não há fetch.
- [ ] O Compose publica só `8080`. O processo não escuta `3001` nem `3002`.
- [ ] `.env.example` lista as chaves com valor vazio e não declara `AI_SERVICE_URL`.
- [ ] Um único processo Node escuta só `0.0.0.0:8080`. O mesmo Express serve o estático do Vue e as rotas.

## Non-Goals

- Schema SQLite, driver `better-sqlite3`, migrações e a recusa de `APP_ENV=test` com banco de desenvolvimento: US 0002. O volume `document-data` só é montado.
- `DemoProvider`, catálogo, Zod de Sugestão e Vercel AI SDK: US 0003.
- Chamada de produto do módulo `documents` ao módulo `ai`. Esta US não cria essa chamada, nem em HTTP nem em import. A US 0005 decide o encaixe, em processo, sem porta.
- ESLint, Prettier, Vitest, `npm test` e `npm run lint`: US 0004. Esta US não cria esses scripts e não cria um script que sai `0` sem ferramenta.
- Rotas de produto, prefixo `/api`, schema de erro `{ "error": { "code", "message" } }` e middleware CORS: US 0005 em diante. `CORS_ORIGIN` entra no ambiente para a US futura e o código desta US não o lê.
- Vue de produto, Tailwind, SuperDoc e select de provider: US 0006.
- Playwright (US 0010) e GitHub Actions (US 0011).
- Tela do protótipo, tokens do System Design e `design-spec.md`.
- `503` de saúde. Não existe listener irmão para cair. Processo no ar responde `200` em `/health`.

## Requisitos Funcionais

| # | Requisito | Critérios de Aceitação (BDD) |
|---|-----------|------------------------------|
| RF01 | Workspaces npm na raiz | **Given** o repositório na raiz **When** se lê o `package.json` da raiz **Then** `workspaces` contém `src/frontend` e `src/backend`, e só esses dois. **And** cada workspace tem `package.json` com `build` ou `start`. **And** um script da raiz invoca o `build` de cada workspace. **And** o script `start` da raiz invoca o `start` do workspace backend. |
| RF02 | Compose sobe o cliente | **Given** nenhum container do service `app` em execução **When** se executa `docker compose up -d` na raiz **Then** o comando constrói a imagem e o service `app` fica `running` e `healthy`. **And** o processo do container não entra em ciclo de reinício. **And** `GET http://localhost:8080/` responde HTTP `200` com `Content-Type` contendo `text/html` e corpo não vazio. |
| RF03 | Saúde do mesmo Express | **Given** o service `app` healthy **When** se faz `GET http://localhost:8080/health` **Then** HTTP `200` e o JSON de sucesso da seção Contratos, com `documents.mounted` `true` e `ai.mounted` `true`. **And** o corpo não contém `3001`, `3002`, `127.0.0.1` nem `url`. **And** a rota não executa `fetch` nem abre conexão HTTP. |
| RF04 | Só a porta 8080 | **Given** o service `app` em execução **When** se inspeciona o Compose renderizado (`docker compose config`) **Then** o service `app` publica só `8080`. **And** `3001` e `3002` não estão em `ports`. **When** se listam os sockets de escuta do processo Node da aplicação dentro do container **Then** há escuta em `8080` e não há escuta em `3001` nem em `3002`. |
| RF05 | Variáveis sem segredo e sem URL do AI | **Given** a raiz do repositório **When** se lê `.env.example` **Then** existem as linhas `GOOGLE_GENERATIVE_AI_API_KEY=` e `GROQ_API_KEY=` com valor vazio. **And** existem `GEMINI_MODEL=gemini-2.5-flash`, `GROQ_MODEL=llama-3.3-70b-versatile`, `SQLITE_PATH=` e `CORS_ORIGIN=`. **And** o texto `AI_SERVICE_URL` não ocorre em `.env.example`, `docker-compose.yml`, `Dockerfile` nem em `src/`. **And** o texto `3002` não ocorre em `src/`. |
| RF06 | Um processo, um bind | **Given** o container healthy **When** se lista os processos de aplicação dentro do container **Then** há um processo Node da aplicação (`node` em `dist/app.js`). Um processo pai `npm` do script `start` não conta como segundo app. **And** esse processo Node escuta só `0.0.0.0:8080`. **And** não há segundo `listen` em `3001`, em `3002` nem em outro endereço. |
| RF07 | Controllers sem servidor | **Given** o código do backend **When** se leem `modules/documents`, `modules/ai` e `app.ts` **Then** cada um de `documents` e `ai` exporta um `Router` do Express e não chama `listen`, `createServer` nem `http.Server`. **And** só `app.ts` chama `listen`, uma vez, em `0.0.0.0:8080`. **And** `app.ts` monta os dois routers com `use` antes do `listen`. **And** nenhum dos dois routers registra rota nesta US. |
| RF08 | Fronteira dos módulos | **Given** o código do backend **When** se leem os imports de `modules/documents` e `modules/ai` **Then** `documents` não importa `modules/ai`. **And** `ai` não importa `modules/documents`, `better-sqlite3` nem `superdoc`. **And** não existe constante de URL do AI em `shared` nem leitura de ambiente para achar o AI. |
| RF09 | Build do cliente ausente | **Given** o diretório `src/frontend/dist` não existe no container **When** o processo inicia **Then** ele escreve a falha em stderr e termina com código diferente de `0`, sem chamar `listen`. |
| RF10 | Segredo fora de log e de resposta | **Given** `GOOGLE_GENERATIVE_AI_API_KEY=example-google-key` e `GROQ_API_KEY=example-groq-key` no ambiente do container **When** o processo sobe e se chama `GET /` e `GET /health` em `8080` **Then** esses valores não aparecem no stdout, no stderr, no corpo nem nos headers. **And** o código desta US não lê as duas chaves nem `GEMINI_MODEL` e `GROQ_MODEL`. |
| RF11 | Build npm | **Given** a imagem do service `app` **When** se executa `docker compose run --rm app npm run build` **Then** o código de saída é `0` e o build do frontend e o do backend concluem. |

## Requisitos Não-Funcionais

- **Performance**: `GET http://localhost:8080/health` e `GET http://localhost:8080/` respondem em menos de `500ms` (tempo total no host). Não há probe nem timeout de rede interna.
  - [ ] Acesso a dados sem N+1: não há banco nesta US
  - [ ] Paginação: não há listagem
  - [ ] Cache: não há
- **Segurança**: sem autenticação, como a arquitetura. Saúde e estático são públicos na única porta publicada.
  - [ ] Autenticação: não exigida neste MVP local
  - [ ] Autorização: não há dono de recurso
  - [ ] `.env` não entra na imagem nem no Git. `.env.example` não tem valor de chave. Resposta e log não ecoam ambiente.
  - [ ] `GET /health` não tem corpo nem query. Entrada extra é ignorada e não muda o JSON.
- **Acessibilidade**: a página em `8080` é placeholder de runtime, sem tela de produto. Sem meta de acessibilidade nesta US.

Placeholder de `8080`: documento HTML em inglês, `<title>App</title>` e texto visível `The service is running.` Sem tokens, sem Tailwind, sem SuperDoc.

## Contratos

Uma origem no host: `http://localhost:8080`. O mesmo Express serve o estático do Vue e as rotas. Não há segunda API, não há porta `3001` e não há porta `3002`.

Erro de produto `{ "error": { "code", "message" } }` não se aplica às rotas abaixo.

### `GET /health` (o app, porta 8080)

**Request**

```json
// sem header de autenticação
// sem query e sem body
```

**Response — Sucesso (`200`)**

```json
{
  "status": "ok",
  "documents": { "mounted": true },
  "ai": { "mounted": true }
}
```

`Content-Type`: `application/json; charset=utf-8`.

O `200` sai porque o processo está de pé com os dois routers montados. O handler não chama `fetch`, não abre socket e não lê URL em ambiente. `mounted: true` reflete o `use` feito em `app.ts` antes do `listen`. Não é o resultado de uma chamada HTTP.

Não há segundo estado nesta US. Módulo que falha ao carregar impede o `listen` (o processo sai com código diferente de `0`). Não há `503`.

**Respostas de Erro**

| Código | Condição | Body |
|--------|----------|------|
| — | Nenhuma nesta rota enquanto o processo escuta | — |

Sem `4xx` nesta rota. Sem stack, sem variável de ambiente e sem campo `url`.

A rota é registrada antes do estático. Um arquivo de build com o nome `health` não a substitui.

### `GET /` e arquivos do build (o mesmo Express, porta 8080)

**Response — Sucesso (`200`)**: `Content-Type` contém `text/html` em `/`. Corpo é o `index.html` de `src/frontend/dist`, com `<title>App</title>` e o texto `The service is running.`

Arquivo existente nesse diretório, em caminho relativo sem `..`, responde `200` com o arquivo. Qualquer outro caminho, que não seja `GET /health`, responde `404` com corpo vazio ou texto curto, sem fallback de SPA.

O Express não faz proxy para outro host. Não há `VITE_DOCUMENT_API`: o placeholder não chama API, e esta US não aponta o cliente para uma segunda origem.

### Compose, imagem e ambiente

| Item | Contrato |
|---|---|
| Arquivo | `docker-compose.yml` na raiz. Service `app`. Sem override. |
| Imagem | Um `Dockerfile` na raiz. `FROM node:22-bookworm`. |
| Portas publicadas | `8080:8080`. Sem `3001`. Sem `3002`. |
| Volume | `document-data` em `/data`. Esta US não cria `/data/app.sqlite`. |
| Ambiente no service | `SQLITE_PATH=/data/app.sqlite`, `CORS_ORIGIN=http://localhost:8080`, `GOOGLE_GENERATIVE_AI_API_KEY` e `GROQ_API_KEY` vazios se ausentes, `GEMINI_MODEL` default `gemini-2.5-flash`, `GROQ_MODEL` default `llama-3.3-70b-versatile`. |
| Arquivo `.env` | Opcional. `docker compose up -d` conclui sem `.env`. |
| Build do cliente | `npm run build` sem `VITE_DOCUMENT_API`. A variável não é definida no `Dockerfile` nem no Compose. |
| Healthcheck | De dentro do container, `GET http://127.0.0.1:8080/health` (exige `200`) e `GET http://127.0.0.1:8080/` (exige `2xx` ou `3xx`). Falha deixa `unhealthy` e não reinicia o container. |
| Restart | Política `no`. Processo que termina não é religado pelo Compose. |
| Sinal | `SIGTERM` e `SIGINT` fecham o listener e o processo sai `0`. |
| Bind que falha | Não abre outro listener. Sai com código diferente de `0`. |
| Lockfile | `package-lock.json` commitado. Instalação na imagem com `npm ci`. |

### Módulos

| Caminho | Papel nesta US |
|---|---|
| `src/backend/app.ts` | Cria um Express, monta os dois routers, registra `GET /health`, serve `src/frontend/dist` e escuta `0.0.0.0:8080`. |
| `src/backend/modules/documents/` | Exporta um `Router`. Sem rota e sem `listen`. |
| `src/backend/modules/ai/` | Exporta um `Router`. Sem rota e sem `listen`. |
| `src/backend/modules/contracts/index.ts` | Módulo presente, sem rota. `export {}`. |
| `src/backend/shared/` | Tipo do JSON de saúde. Sem URL. |
| `src/frontend/` | Workspace Vite + Vue 3 + TypeScript. Código da página em `src/frontend/src/`. Saída `src/frontend/dist`, servida pelo mesmo Express na `8080`. |

Backend na raiz do workspace (`src/backend/app.ts`), sem `src/backend/src/`.

## Cenários de Teste

### Happy Path

- [ ] **Given** a raiz sem container `app` **When** `docker compose up -d` **Then** o service fica `healthy` e `GET http://localhost:8080/` retorna `200` HTML com `The service is running.`
- [ ] **Given** o service healthy **When** `GET http://localhost:8080/health` **Then** `200`, `documents.mounted === true` e `ai.mounted === true`, sem `url` e sem `3002` no corpo
- [ ] **Given** a raiz **When** se leem os `package.json` **Then** os workspaces e os scripts de RF01 existem
- [ ] **Given** a raiz **When** se lê `.env.example` **Then** as chaves estão vazias e `AI_SERVICE_URL` não existe nos arquivos de RF05
- [ ] **Given** o service healthy **When** se listam os sockets do processo Node **Then** a escuta de aplicação é `8080` e só essa

### Edge Cases

- [ ] **Given** o host já escuta em `3001` ou `3002` por um processo alheio **When** se avalia RF04 **Then** a prova é `docker compose config` sem essas portas e a lista de sockets dentro do container; a recusa TCP no host fica inconclusiva e não reprova
- [ ] **Given** ausência de `.env` **When** `docker compose up -d` **Then** o service sobe com as chaves vazias
- [ ] **Given** `GET /health` com query string **When** o app responde no caminho feliz **Then** o JSON de sucesso é o mesmo do contrato
- [ ] **Given** `GET http://localhost:8080/nao-existe` **When** o app responde **Then** HTTP `404`
- [ ] **Given** o volume `document-data` novo **When** o service fica healthy **Then** a US não exige arquivo `/data/app.sqlite`

### Failure Cases

- [ ] **Given** o build do frontend ausente **When** o processo inicia **Then** sai com código diferente de `0`, não chama `listen` e não permanece em reinício
- [ ] **Given** as chaves de exemplo no ambiente **When** se leem logs e os corpos de `GET /` e `GET /health` **Then** `example-google-key` e `example-groq-key` não aparecem

Não há `503` para provar. O QA confere no código que `/health` não usa `fetch` e que só `app.ts` chama `listen`.

## Testes exigidos

Estratégia de `architecture.md`: Vitest é a ferramenta da suíte, instalada na US 0004. Esta US não chama Gemini nem Groq.

| Nível | O que cobre | Critérios |
|---|---|---|
| Arquivo | Workspaces, scripts, `.env.example`, Compose só com `8080`, sem `AI_SERVICE_URL` e sem `3002` em `src/`, imports da fronteira, um `listen` | RF01, RF05, RF07, RF08 |
| HTTP e Compose, service no ar | Cliente, saúde, portas, um processo, tempo menor que `500ms` | RF02, RF03, RF04, RF06 |
| Build | `docker compose run --rm app npm run build` sai `0` | RF11 |
| Build ausente | Contrato especificado; teste automatizado na US 0004 | RF09 |
| Log | Chaves de exemplo ausentes após a subida | RF10 |

`npm test` e `npm run lint` não são critérios desta US. Script ausente nesses dois comandos não é falha de critério desta spec. `npm run build` é critério (RF11).

## Dependências

- Docker Compose V2 e daemon no host. O Node do host não é o runtime.
- Registry que entrega `node:22-bookworm` no build.
- Nenhuma US anterior. Desbloqueia US 0002, 0003 e 0004.
- Sem rede de LLM, sem SQLite aberto, sem SuperDoc.

## Perguntas em Aberto

- Nenhuma. A restrição do humano fecha portas e controllers. A escolha entre as duas soluções de empacotamento fica na aprovação da spec.

## Decision Log

| # | Data | Decisão | Justificativa | Alternativas Rejeitadas |
|---|------|---------|---------------|-------------------------|
| D1 | 2026-12-10 | `GET /health` no mesmo Express, JSON com `documents.mounted` e `ai.mounted`, sem fetch | O humano tirou as portas separadas. Dois implementadores precisam do mesmo corpo, e não há listener irmão para provar | Fetch a `http://127.0.0.1:3002/health`; campo `url`; `503` de probe; corpo livre que só "indique" alcance |
| D2 | 2026-12-10 | `npm test` e `npm run lint` ficam na US 0004 | O backlog já entrega ESLint, Prettier e Vitest nessa US | Script que sai `0` sem ferramenta, que esvaziaria o critério de a suíte usar Vitest |
| D3 | 2026-12-10 | Os dois workspaces são ESM (`"type": "module"`). O backend compila com `module` e `moduleResolution` `NodeNext` | O frontend Vite já é ESM; um backend CommonJS parte o monorepo | CommonJS no backend |
| D4 | 2026-12-10 | `app.ts` fica em `src/backend/app.ts`. O Vue fica em `src/frontend/src/` | É o layout de `project.mdc` e o default do Vite | `src/backend/src/app.ts` |
| D5 | 2026-12-10 | Imagem de um estágio, `npm ci` com devDependencies, sem prune | O QA da US 0004 roda `npm test` e `npm run lint` nessa mesma imagem | Multi-stage só com dependência de produção, que tiraria o runner da imagem do service `app` |
| D6 | 2026-12-10 | `restart: "no"` | O CA02 pede execução sem reinício em loop; healthcheck com falha marca `unhealthy` e mantém o processo | `restart: always` ou `on-failure`, que religa processo quebrado |
| D7 | 2026-12-10 | O mesmo Express serve o estático do Vue e as rotas, num `listen` em `0.0.0.0:8080` | Uma origem. A `8080` deixa de ser um segundo servidor, e não surge API em outra porta | `8080` só com o cliente e a API noutra porta (`3001`), que recria dois listeners e uma segunda origem |

## Implementation Plan

→ [`plan.md`](./plan.md) _(gerado após aprovação da spec)_

---

## Solução 1: Imagem com build fechado e estático no mesmo Express

### Descrição

A imagem instala os workspaces com `npm ci`, roda `npm run build` e sobe um processo. O backend compilado com `tsc` escuta só `0.0.0.0:8080`. Esse Express monta os controllers de `documents` e de `ai`, responde `GET /health` e serve `src/frontend/dist`. É o caminho de ambientes da arquitetura no que não é porta: dependência instalada no build da imagem, cliente contido na imagem, um container.

### Implementação (esboço)

**`.` — backend e frontend**:

- Raiz: `package.json` privado, `workspaces` `src/frontend` e `src/backend`, scripts `build` e `start`, `package-lock.json`, `Dockerfile`, `.dockerignore`, `docker-compose.yml`, `.env.example`. O `.gitignore` passa a ignorar `node_modules/`, `dist/`, `.env` e `*.sqlite`.
- `Dockerfile`: `node:22-bookworm`, `WORKDIR /app`, cópia dos `package.json` e do lock, `npm ci`, cópia do fonte, `npm run build` sem `VITE_DOCUMENT_API`, `CMD ["npm", "start"]`. Sem `EXPOSE` de `3001` ou `3002`. `.env` fica de fora do contexto.
- `docker-compose.yml`: service `app`, `build: .`, porta `8080`, volume `document-data:/data`, ambiente da seção Contratos, healthcheck nas duas URLs de `127.0.0.1:8080`, `restart: "no"`.
- Backend: `app.ts` compõe o Express único. `modules/documents` e `modules/ai` exportam `Router` sem rota e sem `listen`. `shared` exporta o tipo do JSON de saúde. `modules/contracts/index.ts` é `export {}`. `start` executa `node dist/app.js`. Build `tsc` para `src/backend/dist`, `rootDir` o workspace.
- Frontend: Vite, Vue 3 e TypeScript. `App.vue` renderiza o título e a frase do placeholder. `build` é `vite build`, saída `src/frontend/dist`. Sem Tailwind, sem SuperDoc, sem `start` de servidor de desenvolvimento na imagem.
- Pacotes desta US: `express` 5, `typescript` 5, `vue` 3, `vite`, `@vitejs/plugin-vue`, tipos de Node que o `tsc` precisar. Express 5 pelos tipos do próprio pacote. Fora: `better-sqlite3`, `superdoc`, `ai`, `zod`, `@ai-sdk/*`, ESLint, Prettier, Vitest, Playwright.

**Dados**:

- Nenhuma migração. O volume é montado e permanece sem schema.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | Um processo e uma origem, como o humano fechou. `up -d` é reprodutível sem o Node do host. O `tsc` deixa `node_modules` resolvível para o `better-sqlite3` da US 0002. A imagem já serve para os comandos futuros de QA. |
| ❌ Contras | Mudança de frontend ou backend pede rebuild da imagem. A imagem carrega devDependencies. A página `8080` não é a tela do produto. O build ausente fica sem teste automatizado até a US 0004. |

### Avaliação de Risco

| Fator | Avaliação |
|-------|-----------|
| Sistemas envolvidos | Monorepo, um container, um Express |
| Impacto em produção | `BAIXO` — não há ambiente de produção nem dado |
| Risco de regressão | `BAIXO` — não há código de aplicação prévio |
| Migração de dados | `NENHUMA` |

### Esforço estimado

`MÉDIO`

### Recomendação

`✅ RECOMENDADA`

**Justificativa**: O Express único não melhora o bind mount. Continua valendo o que a arquitetura já fechou para o ambiente: dependência instalada no build da imagem e cliente contido nela. Um listener a menos não tira o problema de `node_modules` no Windows nem o primeiro `up` dependente do registry npm.

---

## Solução 2: Bind mount e build na subida do container

### Descrição

A imagem é o `node:22-bookworm` com ferramenta de build, e o fonte vem de um bind mount da raiz. Um volume anônimo cobre `node_modules` (e os `node_modules` de cada workspace) para a instalação Linux não misturar com o host Windows. O comando do container instala se o volume estiver vazio, roda `npm run build` sem `VITE_DOCUMENT_API` e sobe o mesmo `app.ts` da Solução 1: um Express, a mesma `8080`, o mesmo contrato de saúde.

### Implementação (esboço)

**`.` — backend e frontend**:

- O mesmo código de workspaces, controllers, contratos e `.env.example` da Solução 1.
- Compose monta o repositório em `/app` e volumes anônimos para cada `node_modules` de workspace. O `Dockerfile` não roda `npm ci` nem `npm run build`.
- O entrypoint do container faz a instalação e o build a cada criação de volume, depois `npm start`.
- O processo final continua sendo um Node, com o mesmo bind em `8080`.

**Dados**:

- Nenhuma migração. Mesmo volume `document-data`.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | O fonte editado no host entra no container sem rebuild da imagem. O `node_modules` Linux fica isolado do Windows, o que a US 0002 precisaria de todo modo se o banco fosse compilado no host. O contrato HTTP é o mesmo. |
| ❌ Contras | A instalação deixa de acontecer no build da imagem, e a imagem não contém o cliente até o entrypoint rodar. Workspaces npm com vários volumes anônimos falham fácil no Windows. Primeiro `up` depende de rede para o registry npm. Dois jeitos de estar "pronto" (imagem vazia e árvore montada) acompanham o resto do MVP. |

O Express único não reduz esses contras: o atrito é o mount e o `npm ci` na subida, não o número de listeners.

Três processos, `supervisord`, um container por módulo ou um segundo `listen` continuam fora das duas soluções.

### Avaliação de Risco

| Fator | Avaliação |
|-------|-----------|
| Sistemas envolvidos | Monorepo, um container, um Express, bind mount e volumes de `node_modules` |
| Impacto em produção | `BAIXO` — não há produção; o risco é o ambiente local |
| Risco de regressão | `MÉDIO` — o próximo módulo nativo e o QA no mesmo service herdam o mount |
| Migração de dados | `NENHUMA` |

### Esforço estimado

`MÉDIO`

### Recomendação

`❌ NÃO RECOMENDADA`

**Justificativa**: O comportamento observável da US cabe na Solução 1, com a imagem que o ambiente já descreve. O mount só antecipa um ciclo de edição que o próprio ambiente fechado trata como rebuild da imagem. Unir os listeners não inverte essa conta.

---

## Histórico de revisões

| Versão | Data | O que mudou | Aprovado por |
|---|---|---|---|
| 1 | 2026-12-10 | Versão inicial: três listeners (`8080`, `3001`, `127.0.0.1:3002`), saúde por `fetch` no loopback, fork de empacotamento | Humano rejeitou as duas soluções |
| 2 | 2026-12-10 | Um Express em `0.0.0.0:8080` serve o estático e `GET /health`. Document e AI são controllers, sem `listen` próprio. Sem `3001`, sem `3002`, sem fetch de saúde. O fork de empacotamento permanece; a imagem com build fechado segue recomendada | |
