# Sessão: us0004-quality-commands-usage

- Exportado em: 2026-12-10T16:47:03.215Z
- ID da sessão: `fd835ca5-1de6-4908-b219-f620b7d040cc`
- Diretório: `20261210-134703-us0004-quality-commands-usage`
- [English](20261210-134703-us0004-quality-commands-usage.en.md)
- Resultados de ferramentas não entram no transcript do Cursor; chamadas aparecem como resumo de uma linha.

---

## [1] Usuário — Thursday, Dec 10, 2026, 9:15 AM (UTC-3)

para que serve a us0004?

### Assistente

Vou localizar a US0004 no backlog e ler o que ela descreve.

<details><summary>Chamadas de ferramenta</summary>

- `Glob` — glob_pattern: **/*US0004* · target_directory: c:\Users\renan\iuri\develop\personal\challenges\contracts-connected
- `Grep` — path: c:\Users\renan\iuri\develop\personal\challenges\contracts-connected\.ai\backlog · pattern: US0004|US-0004|0004
- `Read` — path: c:\Users\renan\iuri\develop\personal\challenges\contracts-connected\.ai\backlog\US0004-quality-eslint-vitest\US0004-quality-eslint-vitest.md

</details>

A **US0004** equipa o monorepo com as ferramentas de qualidade e os scripts npm que o QA e o delivery usam dentro do container `app`.

Como desenvolvedor do monorepo, o objetivo é ter **ESLint**, **Prettier**, **Vitest** e os scripts `npm test`, `npm run lint` e `npm run build` rodando no container, para que os comandos de `project.mdc` existam desde cedo.

Ela cobre três critérios:

- **Lint** — `docker compose run --rm app npm run lint` termina com código 0.
- **Testes** — com `APP_ENV=test` e `SQLITE_PATH=/tmp/suite.sqlite`, `npm test` roda a suíte Vitest e termina com código 0. A suíte não chama Gemini nem Groq ao vivo.
- **Build** — `npm run build` compila o cliente Vue e os services e termina com código 0.

Fica de fora o pipeline do GitHub Actions (US0011), os testes Playwright (US0010) e a cobertura das regras de negócio das US funcionais.

Status no backlog: **done** (lote A mergeado no PR #2). Depende da US0001.

## [2] Usuário — Thursday, Dec 10, 2026, 9:17 AM (UTC-3)

o eslint formata ou só acusa?

### Assistente

Verificando como ESLint e Prettier estão configurados neste projeto.

<details><summary>Chamadas de ferramenta</summary>

- `Grep` — path: c:\Users\renan\iuri\develop\personal\challenges\contracts-connected · pattern: eslint|prettier
- `Glob` — glob_pattern: **/.prettier* · target_directory: c:\Users\renan\iuri\develop\personal\challenges\contracts-connected
- `Glob` — glob_pattern: **/eslint* · target_directory: c:\Users\renan\iuri\develop\personal\challenges\contracts-connected
- `Read` — path: c:\Users\renan\iuri\develop\personal\challenges\contracts-connected\package.json
- `Read` — path: c:\Users\renan\iuri\develop\personal\challenges\contracts-connected\eslint.config.js

</details>

No geral, o **ESLint não é um formatador** no mesmo sentido do Prettier. Ele **analisa** o código e **aponta** problemas (estilo, más práticas, bugs prováveis). Algumas regras são **auto-corrigíveis**: com `eslint --fix` o ESLint **altera** o arquivo só nesses casos (imports não usados, aspas, etc.). Não cuida de indentação, quebra de linha e espaçamento “de ponta a ponta” como um formatador dedicado.

Neste monorepo a divisão é explícita (US0004):

| Ferramenta | Papel aqui |
|------------|------------|
| **ESLint** | Lint nos workspaces backend e frontend (`eslint .`) — **só verifica**, sem `--fix` no script. |
| **Prettier** | Formatação — no `npm run lint` da raiz roda `prettier --check`, ou seja, **só verifica** se está formatado; não grava. |
| **eslint-config-prettier** | Desliga regras do ESLint que batem com o Prettier, para não brigarem. |

Resumindo: **ESLint acusa** (e *poderia* corrigir trechos se você rodasse manualmente `eslint --fix`). **Prettier formata** quando você usa `prettier --write`; no fluxo oficial de lint do projeto, **os dois só acusam**. Para formatar localmente, use algo como `npx prettier --write …` e, se quiser, `eslint --fix` nos workspaces.

## [3] Usuário — Thursday, Dec 10, 2026, 9:18 AM (UTC-3)

com que frequencia os agents developers estão utilizando esses comandos, e quanto isso impacta nas suas performances?

### Assistente

Buscando nas instruções dos agents e em transcrições/evidências de uso dos comandos de qualidade.

<details><summary>Chamadas de ferramenta</summary>

- `Grep` — path: c:\Users\renan\iuri\develop\personal\challenges\contracts-connected\.cursor · pattern: npm (run )?(lint|test|build)|docker compose.*(lint|test|build)
- `Grep` — path: c:\Users\renan\iuri\develop\personal\challenges\contracts-connected\.ai · pattern: npm (run )?(lint|test|build)|docker compose.*(lint|test|build)
- `Grep` — path: C:\Users\renan\.cursor\projects\c-Users-renan-iuri-develop-personal-challenges-contracts-connected\agent-transcripts · pattern: npm run lint|npm test|docker compose run
- `Read` — path: c:\Users\renan\iuri\develop\personal\challenges\contracts-connected\.cursor\agents\developer.md
- `Grep` — path: C:\Users\renan\.cursor\projects\c-Users-renan-iuri-develop-personal-challenges-contracts-connected\agent-transcripts · pattern: docker compose run.*npm (test|run lint|run build)|npm test|npm run lint|npm run build
- `Grep` — path: C:\Users\renan\.cursor\projects\c-Users-renan-iuri-develop-personal-challenges-contracts-connected\agent-transcripts · pattern: docker compose run --rm.*app npm test
- `Grep` — path: C:\Users\renan\.cursor\projects\c-Users-renan-iuri-develop-personal-challenges-contracts-connected\agent-transcripts · pattern: docker compose run --rm.*app npm run lint
- `Grep` — path: C:\Users\renan\.cursor\projects\c-Users-renan-iuri-develop-personal-challenges-contracts-connected\agent-transcripts · pattern: docker compose run --rm.*app npm run build
- `Read` — path: c:\Users\renan\iuri\develop\personal\challenges\contracts-connected\.cursor\skills\demand-flow\references\ambiente.md
- `Read` — path: c:\Users\renan\iuri\develop\personal\challenges\contracts-connected\.cursor\agents\qa-engineer.md
- `Read` — path: c:\Users\renan\iuri\develop\personal\challenges\contracts-connected\.cursor\skills\testing\SKILL.md
- `Grep` — path: C:\Users\renan\.cursor\projects\c-Users-renan-iuri-develop-personal-challenges-contracts-connected\agent-transcripts · pattern: APP_ENV=test.*npm test|npm test.*host|block_until_ms.*300000

</details>

A resposta mistura **o que o fluxo manda**, **o que aparece nas transcrições** e **onde está o custo**.

## O que está escrito (por papel)

| Papel | Frequência esperada |
|--------|---------------------|
| **developer / backend-dev / frontend-dev** | Entre iterações: `npm test` e `npm run build` **no host** com `APP_ENV=test` e `SQLITE_PATH` em `/tmp`. **Container** (lint/test/build) só após mudança de deps/Dockerfile ou **uma vez** na verificação final da leva. Não fazem o papel do QA. |
| **qa-engineer** | Cada ciclo de QA: os **três** comandos de `project.mdc` **no container**. |
| **delivery-engineer** | Reexecuta testes aceitos pelo QA antes do PR. |
| **plan.md (T7 etc.)** | Muitas US fecham com a tríade lint + test + build no Docker — isso vira “obrigatório no fim da US”, não a cada arquivo. |

Há uma tensão útil: `ambiente.md` diz para não usar o host quando o projeto declara container; a subseção **Desenvolvimento** em `project.mdc` (que você pediu para gravar em dez/2026) é a exceção explícita para **iteração rápida**.

## O que os agents developers **de fato** fazem (evidência)

Nas transcrições deste repo (principalmente o fluxo **Lote C / US 0005–0006**), o padrão **não** segue só a diretiva de host:

- Dezenas de menções a `docker compose run … npm test` / `lint` / `build` em subagents `developer`.
- Um único subagent de correção do Lote C chegou a **várias** execuções completas de `npm test` no container (timeouts de até **5 min** por chamada) e **vários** `npm run lint` (timeouts ~**2 min**), muitas vezes após pequenas correções.
- `npm run build` no container aparece com frequência nos planos iniciais; no Lote C o humano **proibiu** build na rodada de correção — mesmo assim test + lint no Docker continuaram altos.
- Host `npm test` aparece depois da diretiva (ex.: checagem rápida no Windows com `SQLITE_PATH` em `%TEMP%`), mas **não** substituiu o hábito de `docker compose run` para “fechar” a leva.

Em resumo: **na prática, developers rodam a suíte inteira e o lint no Docker com frequência de “a cada bloco de fix”**, não só “uma vez no fim”. QA e delivery concentram o uso **canônico** dos três comandos; developers **repetem** sobretudo **test** (e **lint** quando ESLint/vue-tsc quebram).

## Impacto em “performance” (tempo de sessão e custo do agent)

Não há telemetria formal no repo; dá para separar **ferramenta** vs **envoltório**:

| Comando | Custo relativo | O que pesa |
|---------|----------------|------------|
| **ESLint + Prettier `--check`** | Baixo a médio sozinhos | No projeto, `lint` da raiz também roda ESLint nos dois workspaces, **`vue-tsc --noEmit`** no frontend e Prettier em **muitos paths** — costuma ser **dezenas de segundos a ~1–2 min**. |
| **`npm test` (Vitest)** | **Alto** | Suíte já na casa de **~50+ testes**; com SuperDoc real no container houve timeouts de hook (30s+) e reexecuções; mocks globais foram criados justamente por **cold start**. Cada `docker compose run` ainda paga **subida de container** no Windows. |
| **`npm run build`** | **Mais alto** | `vue-tsc` + Vite + `tsc` backend — minutos; por isso planos e humanos às vezes dispensam entre iterações. |

**Impacto no agent (não só na CPU):**

1. **Wall-clock**: várias `docker compose run` por sessão multiplicam minutos ociosos (container + suíte completa).
2. **Turnos do agent**: cada falha de lint/test gera leitura de log, patch, **nova** suíte — ciclos longos dominam a sessão (como na correção Lote C).
3. **Tokens/contexto**: logs grandes de Vitest/ESLint entram no histórico.
4. **Rebuild Docker** (quando confundem imagem fechada com código no mount): custo **muito** maior que lint — motivo da diretiva que você adicionou; transcripts anteriores mostravam **vários** `docker compose build` encadeados.

ESLint/Prettier em si **não** são o gargalo; o gargalo é **`vitest run` completo no Docker**, **`vue-tsc` no lint** e **`build`** quando não estão limitados a uma passada final.

## Leitura para decisão

- **US0004** define a **trilha oficial** (QA/delivery); developers **deveriam** usar host entre iterações e container só no fechamento.
- **Uso real**: developers **superutilizam** test (e lint) no container — impacto **alto** em duração de demandas e **moderado** em CPU, porque repete trabalho que o QA faria de novo.
- Ganho se alinhar comportamento à regra: **testes filtrados ou host** durante debug; **um** `docker compose run` da tríade (ou só o que o plano exige) antes de devolver; **lint local** (`npm run lint` no host) sem subir container a cada typo.

Se quiser, no próximo passo dá para propor texto único em `ambiente.md` + `developer.md` que resolve a contradição com `ambiente.md` e um checklist “mínimo antes de retornar ao orquestrador” (sem métricas automáticas, só regra operacional).
