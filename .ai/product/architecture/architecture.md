---
status: reviewed
project: a-definir
version: 2
---

# Arquitetura: Primeiro contrato

> PRD: [`prd/prd.md`](../prd/prd.md). System Design: [`system-design.md`](../system-design/system-design.md). Orientação do humano: [`brief.md`](./brief.md). Decisões: [`adr/`](../adr/).

A orientação em `brief.md` é restrição. Esta versão propõe a stack dentro dela. O identificador do repositório, o provider padrão do produto e a marcação do Demo fora dos três exemplos continuam em aberto.

## Drivers

| Driver | Origem (PRD, orientação, restrição) | Impacto na arquitetura |
|---|---|---|
| Primeiro DOCX em cerca de 10 minutos, com Cláusulas travadas iguais às do Template | PRD, objetivos e F07 | Quem grava o DOCX é o Document Service, por substituição dos Merge fields aceitos. A geração não chama modelo. |
| Uma Empreiteira, neste computador, sem login; o Template confirmado sobrevive ao reinício | PRD F05; brief (SQLite) | Um arquivo SQLite no volume do Document Service. Não há tabela de usuário nem de Contrato gerado. |
| Dois services de backend | Brief | Document Service e AI Service continuam módulos separados no código. O deploy é um container, ADR 0006. |
| Três providers, e o Demo percorre o fluxo sem chave | Brief; PRD F02 | Uma interface `AIProvider` com `GeminiProvider`, `GroqProvider` e `DemoProvider`. |
| O documento é dado não confiável; o modelo não tem ferramenta; a resposta cabe no schema; o contexto do prompt tem limite | Brief, incluindo o ajuste de 2026-12-10; PRD, preferência de segurança | Allow-list, teto de upload, teto de texto extraído e instrução fixa que manda ignorar ordens no arquivo. ADR 0005. |
| SuperDoc abre, renderiza e inspeciona o Word; o Document Service lê e gera o DOCX | Brief | SuperDoc fica no cliente e no Document Service. O AI Service não importa SuperDoc. |
| Um comando sobe o projeto funcional, num container só | Brief; ajuste de 2026-12-10 | `docker compose up -d` sobe uma imagem. Portas publicadas: 8080 e 3001. O AI Service fica em loopback. |
| Cerca de 6 horas são risco de sequência | PRD; discovery | A ordem de construção abaixo não tira F01–F07. |
| Chat, login, e-mail, RAG, MCP, fine-tuning, LangGraph, banco mais pesado e lista de Contratos gerados ficam fora | PRD, fora do escopo; brief | Nenhuma dessas peças entra no desenho, no compose nem no schema. |

## Stack

Versões de referência lidas em 2026-12-10. O patch pode acompanhar o lockfile na implementação. O major fica o desta tabela.

| Camada | Tecnologia e versão | Alternativa considerada | Motivo |
|---|---|---|---|
| Backend | Node.js 22, Express 5, TypeScript 5. Módulos separados no mesmo container: Document Service (SuperDoc 2.x, referência npm `superdoc@2.39.0`) e AI Service (Vercel AI SDK `ai` 7, referência `7.1.3`; Zod 4; `@ai-sdk/google`; `@ai-sdk/groq`) | Fundir os dois módulos num service só. LangGraph, RAG, MCP ou fine-tuning no lugar do AI SDK | O brief exige os dois services no código, Express, o AI SDK e Zod. O deploy único está no ADR 0006. O ensaio do SDK está no [ADR 0003](../adr/0003-chamada-unica-com-vercel-ai-sdk.md). |
| Frontend | Vue 3, TypeScript 5, Tailwind CSS 4, SuperDoc 2.x, Vite | Biblioteca de componentes pronta (o System Design deixa a biblioteca para esta fase) | O brief fixa Vue, Tailwind, SuperDoc e TypeScript. SuperDoc abre o Word na tela. Os tokens e o conjunto pequeno de componentes já estão no System Design. |
| Banco de dados | SQLite, um arquivo, driver `better-sqlite3`, aberto só pelo Document Service | Postgres ou outro servidor de banco | O brief pede SQLite. O que persiste é o Template confirmado, neste computador. O PRD deixa banco mais robusto fora do MVP. |
| Design system | Tailwind CSS com as variáveis de [`system-design.md`](../system-design/system-design.md). Ícones SVG no próprio cliente, `currentColor`. Sem kit de componentes | Um kit (PrimeVue ou equivalente) com tema por cima | O System Design já fecha tokens, estados da marca e o tom em inglês. Um kit lutaria com esse desenho. A frase do System Design de que o Tailwind do protótipo não escolhia a biblioteca do produto fica resolvida aqui: a biblioteca de estilo é o Tailwind. |
| Infra local | Docker Compose V2, um service `app`, um Dockerfile, um volume. O comando único é `docker compose up -d` | Três containers, um por processo; Node no host | O humano fechou container único e simplificado neste ajuste. O texto do brief escreve `docker-compose up -d`; o executável é o Compose V2, `docker compose up -d`. |

## Visão de componentes

Um container publica o cliente na 8080 e o Document Service na 3001; o AI Service escuta só em 127.0.0.1 dentro desse container; o SQLite é um volume; Gemini e Groq saem para a internet; o Demo fica no processo; o DOCX final é escrito no Document Service, sem modelo.

```mermaid
flowchart LR
  renee[Renee]
  subgraph container [Container app]
    web[Cliente na 8080]
    document[Document Service na 3001]
    sqlite[(SQLite)]
    ai[AI Service em 127.0.0.1]
    demo[DemoProvider]
  end
  gemini[GeminiProvider]
  groq[GroqProvider]

  renee --> web
  web --> document
  document --> sqlite
  document --> ai
  ai --> demo
  ai --> gemini
  ai --> groq
```

| Componente | Responsabilidade | Fala com |
|---|---|---|
| Cliente | Telas do System Design, em inglês. SuperDoc abre, renderiza e deixa inspecionar o Word. O select do canto manda o nome do provider quando o modelo é chamado. A geração não envia esse nome. | Document Service, pelo navegador em `localhost` |
| Document Service | Lê o DOCX com SuperDoc, inclusive cabeçalho e rodapé. Guarda o Template confirmado. Substitui os Merge fields aceitos e devolve o DOCX. Calcula o Valor por extenso a partir do valor em moeda. Não chama modelo. | Cliente, SQLite, AI Service |
| AI Service | Extração, classificação e comparação de um documento contra o catálogo. Devolve Sugestões no schema. Não grava DOCX, não abre SQLite e não importa SuperDoc. | Document Service, em `127.0.0.1:3002`; Gemini e Groq pela internet; Demo no processo |
| `GeminiProvider` | Implementa `AIProvider` com `@ai-sdk/google` e o modelo `gemini-2.5-flash`. | API Google, chave `GOOGLE_GENERATIVE_AI_API_KEY` |
| `GroqProvider` | Implementa `AIProvider` com `@ai-sdk/groq` e o modelo `llama-3.3-70b-versatile`. | API Groq, chave `GROQ_API_KEY` |
| `DemoProvider` | Implementa `AIProvider` sem chave e sem rede. Nos três arquivos de `docs/`, devolve um objeto válido que percorre o fluxo até o DOCX. | Nenhum serviço externo |

O cliente não chama o AI Service. A chave e o texto do prompt ficam no módulo de IA, alcançável só pelo loopback do container.

Trocar o select no meio da revisão sim/não não dispara outra chamada. A chamada existe ao analisar o arquivo, ao tentar de novo depois de uma falha, e ao sugerir nome e descrição de um campo incerto ou marcado à mão.

## Repositórios

Um monorepo. O identificador kebab-case (`<PROJECT>`) segue em aberto, então o path abaixo não inventa esse slug.

| Path | Papel (backend, frontend) | Stack | Observação |
|---|---|---|---|
| a definir (este workspace, um Git só) | backend e frontend | Vue, Tailwind, SuperDoc, TypeScript; Node, Express, AI SDK, Zod, SQLite | Papel dos dois lados: o agente de implementação é o `developer`. Código em `src/frontend/` e `src/backend/`. No backend, módulos de referência: `modules/documents/`, `modules/ai/`, `modules/contracts/`, `shared/`, `app.ts` (layout orientativo). Document e AI seguem HTTP separados (3001 e loopback 3002). |

Workspaces npm. Sem orquestrador extra de monorepo.

## Ambientes

| Ambiente | Como sobe | Banco | Observação |
|---|---|---|---|
| Desenvolvimento | `docker compose up -d` na raiz do monorepo | Arquivo `/data/app.sqlite` no volume `document-data`, aberto só pelo módulo do Document Service | Um container. Com as chaves vazias, o Demo percorre as duas jornadas. Gemini e Groq respondem quando a chave correspondente está no ambiente. |
| Testes | `docker compose run` no service `app`, com `APP_ENV=test` | Arquivo SQLite novo em `/tmp`, criado e apagado pela suíte | Nunca o volume `document-data`, nunca `/data/app.sqlite`, nunca produção, nunca dado real. Se `APP_ENV=test` e o caminho for o banco de desenvolvimento, o processo recusa subir. |

### Serviços Docker

| Serviço | Imagem ou Dockerfile | Porta publicada | Volumes | Variáveis |
|---|---|---|---|---|
| `app` | Um `Dockerfile` na raiz, base `node:22-bookworm`. A imagem contém o cliente, o Document Service e o AI Service | `8080` (cliente) e `3001` (API do Document Service). O AI Service escuta `127.0.0.1:3002` e não entra em `ports` | `document-data` em `/data` | `SQLITE_PATH=/data/app.sqlite`, `CORS_ORIGIN=http://localhost:8080`, `GOOGLE_GENERATIVE_AI_API_KEY`, `GROQ_API_KEY`, `GEMINI_MODEL`, `GROQ_MODEL`. `VITE_DOCUMENT_API=http://localhost:3001` entra no build do cliente |

A imagem Debian está na base por causa do módulo nativo do `better-sqlite3`. Um processo no container escuta as três portas. O Document Service chama `http://127.0.0.1:3002` fixo: essa URL não é variável, para ninguém apontá-la para fora do container. O host não publica a 3002.

- Estrutura de arquivos (`docker-compose.yml`, overrides, `Dockerfile`s, `.env.example`): na raiz, `docker-compose.yml` com o service `app`, um `Dockerfile` e `.env.example`. Não há override de produção nesta fase. O `.env.example` lista os nomes com chave vazia e sem valor real: `GOOGLE_GENERATIVE_AI_API_KEY=`, `GROQ_API_KEY=`, `GEMINI_MODEL=gemini-2.5-flash`, `GROQ_MODEL=llama-3.3-70b-versatile`, `SQLITE_PATH=`, `CORS_ORIGIN=`. O Demo não tem variável de chave. Não há `AI_SERVICE_URL`.
- Como subir do zero: clonar o monorepo e rodar `docker compose up -d`. O Compose constrói a imagem, instala as dependências no build e sobe o container. Copiar `.env.example` para `.env` só é necessário para preencher chave de Gemini ou Groq. O cliente abre em `http://localhost:8080`. Saúde da API: `GET /health` em `http://localhost:3001/health` responde 200 e inclui o AI Service do loopback alcançável. A porta 3002 não responde no host.
- Onde os comandos rodam: dentro do container, `docker compose exec app <comando>` ou `docker compose run` quando o comando precisa do ambiente de teste. O Node do host não é o runtime do QA.

## Dados

- Modelo inicial (entidades do glossário e relações):
  - A Empreiteira é a instalação. Não há tabela de empresa nem de pessoa.
  - O Contrato de origem é o DOCX enviado. Antes de salvar, ele não vira linha. Título, Categoria e arquivo que “permanecem” numa falha de provider ficam na tela, no cliente, que reenvia o arquivo na tentativa seguinte.
  - `template`: identificador, Título único entre confirmados, Categoria opcional, o DOCX original em blob, instante de confirmação. A Cláusula travada não é outra tabela: é o que sobrou nesse DOCX fora dos Merge fields.
  - `merge_field`: pertence a um Template. Nome, descrição, trecho, valor de origem, ocorrências no corpo, no cabeçalho e no rodapé, e a origem da definição (Sugestão aceita ou Campo adicional). Não há coluna de tipo.
  - A Sugestão e a revisão sim/não vivem na sessão da tela até o salvar. Sair antes disso não grava linha.
  - O Contrato gerado não é persistido. A resposta da geração é o arquivo, e ele fica com a Renee.
  - O catálogo publicado (24 Merge fields) é arquivo estático do AI Service, por exemplo `src/backend/modules/ai/catalog/published.json`, não tabela. Retenção e Data de vigência entram na Sugestão quando o documento as traz, mesmo fora dessa lista. O Valor por extenso não é campo do formulário.
- Migrações e seed: arquivos SQL no Document Service, aplicados na subida, com uma tabela de versão. Banco novo sobe vazio, sem Template semeado. Os três DOCX de `docs/` são fixture do Demo e da suíte, não linhas iniciais e não botões da tela.
- Dado sensível e retenção: o DOCX e os valores do Subcontrato ficam no volume local. Log não grava corpo de documento, prompt, chave nem dado de pessoa. Remover o Template apaga a linha, os Merge fields e o blob. O arquivo já baixado não é recolhido, porque o produto não o guardou.

## Integrações externas

| Integração | Provedor e modelo | Chave em | Limite de custo e taxa | Falha |
|---|---|---|---|---|
| API de LLM | `GeminiProvider`: Google, `gemini-2.5-flash`, pacote `@ai-sdk/google`. `GroqProvider`: Groq, `llama-3.3-70b-versatile`, pacote `@ai-sdk/groq`. `DemoProvider`: objeto Zod local, sem modelo | `GOOGLE_GENERATIVE_AI_API_KEY` e `GROQ_API_KEY`, só no AI Service. `.env.example` sem valor real. O Demo não usa chave | Uma chamada por ação da pessoa: analisar, tentar de novo, sugerir nome e descrição. Sem retry automático do SDK (`maxRetries` 0). Sem orçamento em dólar e sem fila: o uso do PRD é uma pessoa e 15 a 30 Subcontratos por mês. A espera da análise tem limite de tempo; estourar é falha de provider | Gemini ou Groq sem resposta, com timeout ou com corpo fora do Zod: o fluxo para, a mensagem é humana, Título, Categoria e arquivo continuam na tela, e o SQLite não ganha Template. Análise com lista vazia e schema válido é outro caso: ela marca trechos à mão |

O modelo configurável por `GEMINI_MODEL` e `GROQ_MODEL` existe para trocar o id sem mudar código. O valor de referência é o da tabela.

### Por que o Vercel AI SDK neste MVP

O ensaio completo está no [ADR 0003](../adr/0003-chamada-unica-com-vercel-ai-sdk.md): uma chamada, resposta só no Zod, sem ferramenta, Demo sem chave, e por que LangGraph, RAG, MCP, fine-tuning e o AI Gateway ficam fora. Aqui permanece o contrato da integração: Gemini e Groq compartilham `generateText` com `Output.object`; corpo fora do schema é falha de provider; não há fallback entre eles.

## Padrões de desenvolvimento

- Estrutura de pastas e camadas: monorepo neste repositório com `src/frontend/` (Vue, Tailwind, SuperDoc) e `src/backend/` (Express). No backend, a borda HTTP valida com Zod; regras em `modules/documents/`, `modules/ai/` e `modules/contracts/` conforme o domínio; `shared/` para tipos, SQLite e erros de domínio; `app.ts` como composição. Controllers finos, services, repositories e portas (`DocxEngine`, `Analysis`) conforme o plano aceito em [`backend-layered-refactor.md`](./backend-layered-refactor.md), entregue na US 0019 (PR #9). Geração de DOCX: `POST /contracts/:templateId` com `{ values }`. O layout dentro de cada módulo é orientativo, não rígido. Document e AI continuam listeners separados (3001 e 127.0.0.1:3002). Nome de código em inglês. Texto de interface em inglês, como o System Design.
- Contrato de API e schema de erro padrão: JSON. O cliente consome o Document Service. Rotas de produto: enviar o DOCX para análise (`provider` no corpo), sugerir nome e descrição de um trecho, confirmar Template, listar Templates confirmados com limite, remover Template, gerar o DOCX a partir dos valores. A geração não aceita `provider`. O AI Service, só em `127.0.0.1:3002`, expõe análise e sugestão de nome. Erro: `{ "error": { "code", "message" } }`. `message` é a frase humana, em inglês. Códigos de regra: `file_unreadable`, `title_taken`, `provider_unavailable`, `no_accepted_field`, `empty_field`, `not_found`. Lista de Templates tem limite fixo de 100 itens.
- Tratamento de erro e logs: erro de regra vira o código acima, sem exceção genérica no lugar. Falha de Gemini, Groq, timeout ou Zod vira `provider_unavailable`. Arquivo que não abre vira `file_unreadable` e não grava. Log de cada service: identificador do pedido, service, provider escolhido, desfecho e duração. Fora do log: corpo do DOCX, texto do prompt, chave, Título e valores do Subcontrato.
- Convenções de nome: o service do Compose é `app`. Os módulos de código continuam `web`, `document` e `ai`. Providers `GeminiProvider`, `GroqProvider`, `DemoProvider`, interface `AIProvider`. Variáveis de ambiente com os nomes que os pacotes do AI SDK já leem.

## Segurança

A decisão da fronteira está no [ADR 0005](../adr/0005-fronteira-do-prompt.md). As regras abaixo são o que o código cumpre.

- Autenticação: não há. O MVP é uma Empreiteira neste computador, como o PRD. Não existe tela de acesso nem usuário de serviço.
- Autorização: não há segundo dono para checar. A regra de acesso por identificador, neste MVP, é a existência do Template nesta instalação. Login e várias empresas ficam fora; um dono por linha entraria só com essa decisão de produto.
- Segredos: chave só em variável de ambiente do módulo de IA, nunca no código, na imagem, no log ou no repositório. `.env.example` documenta o nome com valor vazio. O cliente não recebe chave. Modelo id não é segredo e pode constar no exemplo.
- Dependências e atualização: lockfile commitado. SuperDoc e o `@superdoc/docx-engine` têm o efeito de licença do ADR 0004. O prompt não leva código, pacote nem comportamento interno do engine. A base da imagem é `node:22-bookworm`.

### Prompt injection

O Contrato de origem é dado não confiável. Uma frase dentro do DOCX, no corpo, no cabeçalho, no rodapé ou em propriedade do arquivo, não vira comando do sistema.

- A instrução do modelo é fixa, escrita pelo produto. Ela manda sugerir Merge fields, não reescrever cláusula, ignorar ordens achadas no arquivo e responder só no schema.
- O modelo não tem ferramenta. Não há tool de ler disco, buscar rede, editar DOCX nem chamar o Document Service. `Output.object` valida a resposta; não é uma ferramenta de ação.
- A resposta só pode ser o objeto Zod. Corpo fora do schema é `provider_unavailable`. Não existe texto livre aproveitado assim mesmo.
- O que entra no contexto é allow-list. Na análise: a instrução fixa, o catálogo publicado, e o texto extraído deste arquivo, marcado como dado. Na sugestão de nome e descrição: a instrução fixa, o catálogo, e só o trecho pedido, marcado como dado.
- Ficam de fora: histórico de chat, outro Template, bytes crus do SuperDoc ou do engine, e o arquivo inteiro concatenado como se fosse system prompt.
- Quem age sobre o trecho é a Renee, com sim ou não. A geração não chama modelo.

Zod também valida o corpo HTTP dos dois módulos, antes da regra.

### Limite de contexto

O exemplo do PRD cabe em cerca de 4 mil caracteres, uma página, mais o catálogo. O produto corta antes disso virar contexto ilimitado.

| Teto | Valor | Se passar |
|---|---|---|
| Upload do DOCX | 2 MB, medido antes de abrir o ZIP | `file_unreadable`. Mensagem humana. Nada é gravado. O modelo não é chamado. Título, Categoria e o arquivo na tela permanecem. |
| Texto extraído enviado ao modelo | 8 mil caracteres, o dobro da página do PRD. Vale para a análise e para o trecho da sugestão de nome | O AI Service recusa sem chamar Gemini nem Groq. O desfecho visível é `provider_unavailable`: mensagem humana, Título, Categoria e arquivo permanecem, e não nasce Template. |
| Catálogo | O arquivo publicado inteiro, cerca de 24 campos, mais as regras de Retenção e Data de vigência quando o texto as traz | Não há corte do catálogo. Ele é curto de propósito; RAG não entra para “economizar” contexto. |

A espera da chamada ao vivo também tem limite de tempo. Estourar é a mesma falha de provider, sem retry automático.

### Fora do MVP / versões futuras

Verificar se o arquivo é malicioso fica para versão futura. O MVP não faz varredura antimalware, não abre o DOCX em sandbox e não aplica política de macro. Abrir com SuperDoc e respeitar o teto de tamanho é o controle desta versão: arquivo que não abre recebe mensagem humana e não é gravado. Isso não afirma que o arquivo é seguro. Quando essa verificação entrar, ela acontece antes da leitura ir ao modelo e antes de nascer Template.

## Estratégia de testes

A suíte não chama Gemini nem Groq. Provider ao vivo, relógio e arquivo fora do fixture são substituídos. Dado de teste é sintético, ou um dos três DOCX de exemplo. Cada teste cria o SQLite que usa. A suíte cobre a allow-list, os tetos de 2 MB e de 8 mil caracteres e a ausência de ferramenta. Antimalware fica fora, com a versão futura.

| Nível | Ferramenta | O que protege | Meta de cobertura |
|---|---|---|---|
| Unitário | Vitest | Regra pura: Título único, confirmação com ao menos um campo aceito, Valor por extenso derivado da moeda, schema Zod, allow-list do contexto, teto de 2 MB, teto de 8 mil caracteres, Demo válido nos três fixtures, geração que não chama `AIProvider` | Cada ramo da regra: caminho feliz, decisão, entrada inválida e fronteira |
| Integração pela borda | Vitest, HTTP no Express, SQLite em `/tmp` | Contrato das rotas, persistência do Template confirmado, falha de provider sem gravar, remoção, DOCX substituído no corpo e no cabeçalho e rodapé | Cada rota e a persistência que ela afirma |
| Ponta a ponta | QA manual no cliente em `http://localhost:8080`, com o Demo (Playwright adiado) | As duas jornadas: configurar o Template a partir de um exemplo e baixar o DOCX da Bayside | Cenário de aceite do PRD; automação E2E fica para US 0010 quando retomada |

O QA usa o mesmo `APP_ENV=test` e um SQLite de `/tmp`. Não aponta o volume de desenvolvimento.

## Qualidade e CI

| Repositório | Testes | Lint / análise estática | Build |
|---|---|---|---|
| Monorepo, a definir | `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` | `docker compose run --rm app npm run lint` (ESLint com TypeScript; no cliente, vue-tsc) | `docker compose run --rm app npm run build` |

- Formatador e verificação: Prettier na formatação. ESLint é o análise estática. No MVP imediato, lint, teste e build rodam localmente com `docker compose run` no service `app` (GitHub Actions adiado). Hook local de Git fica fora do MVP. Nenhum pipeline usa chave de Gemini nem de Groq.

## Git

- Branch de integração: `main`. Proposta desta fase, porque o perfil ainda está `a definir`.
- Padrão de branch e commit: o de `project.mdc` (`feature/<ID>-<slug>`, `fix/<ID>-<slug>`, mensagem `#<ID> - <por que a mudança existe>`). Host GitHub. Merge manual por pull request.

## Decisões

| ADR | Título | Status |
|---|---|---|
| [0001](../adr/0001-dois-services-no-monorepo.md) | Dois services de backend no monorepo | accepted |
| [0002](../adr/0002-ia-nao-redige-clausula.md) | A IA não redige cláusula | accepted |
| [0003](../adr/0003-chamada-unica-com-vercel-ai-sdk.md) | Uma chamada estruturada com o Vercel AI SDK | accepted |
| [0004](../adr/0004-superdoc-agpl-e-docx-engine.md) | SuperDoc sob AGPL e engine proprietário | accepted |
| [0005](../adr/0005-fronteira-do-prompt.md) | Fronteira do prompt contra injeção | accepted |
| [0006](../adr/0006-container-unico.md) | Um container no Compose | accepted |

## Riscos

| Risco | Impacto | Mitigação |
|---|---|---|
| Cerca de 6 horas contra F01–F07 | A caixa de tempo aperta a construção | A ordem é sequência, não corte. 1) Compose, saúde, SQLite e Demo. 2) Leitura e revisão com os três exemplos. 3) Confirmar Template e substituir o DOCX. 4) Gemini e Groq na mesma interface. 5) Título único, remoção, campo vazio e Campo adicional. |
| SuperDoc é AGPL-3.0 e depende de um engine proprietário | A imagem única carrega o editor e o módulo de IA | ADR 0004. O módulo de IA não importa SuperDoc. A porta de loopback não separa a licença. Uso além de avaliação pede licença comercial ou conformidade com a AGPL e com a licença do engine. |
| Texto do Word tenta instruir o modelo | Sugestão fabricada a partir de uma instrução no arquivo | Seção Prompt injection e ADR 0005: instrução fixa, allow-list, sem ferramenta, resposta só no Zod. A pessoa ainda responde sim ou não. |
| DOCX malicioso (macro, payload no ZIP) | O MVP abre o arquivo para ler e mostrar | Fora desta versão. Sem antimalware, sandbox ou política de macro. Arquivo que não abre não é gravado. A verificação fica para versão futura. |
| Runs partidos no OOXML | A substituição não acha o trecho que a tela mostrou | A leitura e a substituição usam SuperDoc no Document Service, o mesmo engine da inspeção visual. |
| Retenção de origem segue para o DOCX se ela não mudar | O erro de 10% contra 5% do brief | A Retenção, quando fica Merge field, é um trecho só, aberto com o valor de origem e visível na conferência. O MVP não compara os três arquivos. |
| Provider padrão e Demo fora dos três exemplos | A implementação do select inicial e de um quarto arquivo não tem regra | As duas perguntas seguem abertas. O Demo dos três exemplos não depende delas. |

## Perguntas em aberto

- [ ] Identificador do repositório (`<PROJECT>`), em kebab-case. O path do monorepo e `.ai/specs/<PROJECT>/` dependem dele. Quem responde: o humano.
- [ ] Qual provider vem selecionado por padrão no produto: Gemini, Groq ou Demo. A prévia do protótipo abre em Demo, e isso não fecha o padrão do produto. Quem responde: o humano.
- [ ] Como o Demo marca trechos num arquivo que não é um dos três exemplos de `docs/`. Quem responde: o humano.

## Backlog técnico

→ [`BACKLOG.md`](../../backlog/BACKLOG.md) _(gerado após aprovação da arquitetura)_

## Histórico de revisões

| Versão | Data | O que mudou | Aprovado por |
|---|---|---|---|
| 1 | 2026-12-10 | Versão inicial, dentro do brief técnico | |
| 2 | 2026-12-10 | Segurança de prompt e teto de contexto explícitos. Arquivo malicioso registrado como versão futura. Ensaio do AI SDK no ADR 0003. Container único no Compose. | humano |
| 2.1 | 2026-12-10 | Pastas `src/frontend` e `src/backend` com módulos orientativos. Playwright e GitHub Actions adiados no backlog técnico. | humano |
