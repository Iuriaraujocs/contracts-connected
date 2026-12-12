# QA — BUG0002–BUG0006 — 2026-12-12 (ciclo 1, somente sintaxe)

- Veredito: aceito
- Rota: n/a
- Branch: `fix/BUG0002-address-visual-fixes` (checkout principal, HEAD `490bf36`, working tree não commitado)
- Ambiente: checkout principal inspecionado por leitura/diff; nenhum serviço subiu
- Banco de testes: não se aplica — nada executado (ver Observações)
- Escopo deste ciclo: **somente sintaxe**, por instrução explícita do humano aprovada em 2026-12-12, que prevalece sobre o fluxo padrão de `qa.md`/`project.mdc` nesta demanda. O aceite funcional é o teste manual do humano (rodadas registradas em `changes.md`); critérios comportamentais ficam fora de escopo e não são marcados como `bloqueado`.

## Comandos

Nenhum comando de teste, lint, build, Docker, browser ou HTTP foi executado. Build: não executado (escopo sintaxe apenas). Suíte/browser/HTTP: não executados por instrução do humano.

| Comando / ação | Resultado |
|---|---|
| Leitura de `.cursor/rules/project.mdc`, `spec.md`, `changes.md`, `decisions.md`, `qa.md`, `retorno.md`, `ambiente.md`, `status.md` | Fontes lidas antes da inspeção |
| `git status --porcelain` + `git branch --show-current` + `git diff HEAD --stat` | Branch confirmada; working tree = arquivos do escopo (22 modificados rastreados + novos da demanda); nenhum `dist/` |
| `git diff HEAD -- <arquivos de código e docs do escopo>` | Diff conferido arquivo a arquivo contra o HEAD da branch |
| Leitura integral dos SFCs novos/alterados, dos specs alterados, de `router.ts`, `app.ts` e `tokens.css` | Blocos, tags, imports e chaves conferidos por inspeção estática |
| Buscas de resolução (glob/grep): `Modal.vue`, `IconFile.vue`, `export function goReviewAgain`, marcadores `<<<<<<<`/`>>>>>>>` nos arquivos novos e no diff de `src/` | Imports resolvem para arquivos existentes; export localizado em `useTemplateDraft.ts:368`; nenhum marcador de conflito |
| `Test-Path src/frontend/dist` e `Test-Path dist` | Ausentes nos dois caminhos |
| Não executados (proibidos neste ciclo): `npm test`, lint, `npm run build`/Vite build, qualquer comando Docker, Playwright/browser, requisições HTTP | Declarado: nenhum além de leitura/diff |

## Critérios

Critérios de sintaxe (um por grupo, conforme o pedido do ciclo):

| ID | Resultado | Evidência | Nota |
|---|---|---|---|
| SIN01 — SFCs Vue novos/alterados bem-formados | passou | `NotFoundView.vue:1-9` (`<script setup lang="ts">` fechado) e `:11-29` (`<template>` fechado, `main`/`article`/`p`/`button` balanceados); `RemoveTemplateModal.vue:1-15` e `:17-45` (`Modal`/`h2`/`p`/`div`/`button`/`span`/`ButtonSecondary` balanceados); `IconCheck.vue:1-16` (só `<template>`, `<svg>`/`<path>` auto-fechados); `TemplateChoiceCard.vue:1-28` e `:30-59`; `ContractsChooseView.vue:1-104` e `:106-158`; `TemplateReadyView.vue:1-42` e `:44-80`; `ButtonPrimary.vue:1-22`; `ButtonSecondary.vue:1-15`; `ReviewPanel.vue:1-84` e `:86-197` (incl. `<template v-if>` `:128-144`); `SummaryCounters.vue:1-33`; `AdditionalBlankDialog.vue:1-73` e `:75-113` | Classes arbitrárias/important com colchetes fechados e sem espaço interno quebrando o atributo: `[overflow-wrap:anywhere]` (`ReviewPanel.vue:113`), `bg-[var(--color-danger)]`/`hover:bg-[var(--color-danger-hover)]` (`TemplateChoiceCard.vue:44`, `RemoveTemplateModal.vue:28`), `bg-[var(--color-primary-soft)]` (`SummaryCounters.vue:12,18,24`, `TemplateReadyView.vue:61`), `h-4!` (`ButtonPrimary.vue:17`, `RemoveTemplateModal.vue:35`), `w-auto!`/`sm:w-auto!` (`TemplateChoiceCard.vue:50`), `mt-0!` (`RemoveTemplateModal.vue:40`, `AdditionalBlankDialog.vue:103`). Sem truncamento em nenhum SFC |
| SIN02 — TypeScript/imports/exports consistentes, sem conflito nem desbalanceamento | passou | `router.ts:1` importa `createWebHistory`; `router.ts:15` importa `NotFoundView` de `./views/NotFoundView.vue` (arquivo existe, lido por inteiro); `ContractsChooseView.vue:13` importa `RemoveTemplateModal` (existe); `TemplateReadyView.vue:7` importa `IconCheck` (existe); `RemoveTemplateModal.vue:2-3` importa `ButtonSecondary.vue` e `Modal.vue` (ambos existem); `TemplateChoiceCard.vue` remove o import de `ButtonText` junto com o uso (diff); `SummaryCounters.vue` remove `computed`/`props`/`additionalHint` sem referência pendente no template; `app.ts:3` importa `type NextFunction`, usado em `app.ts:67`; funções alteradas com chaves fechadas, ex. `ContractsChooseView.vue:54-77` (try/catch/finally) e gate de `app.ts:67-82` | Nenhum marcador `<<<<<<<`/`>>>>>>>` nos 3 arquivos novos nem no diff de `src/` (busca vazia). `IconCheck.vue` sem bloco `<script>` é SFC válido (só template), espelhando os ícones existentes |
| SIN03 — Specs alterados sintaticamente válidos e consistentes | passou | `router.spec.ts:1-14` imports coerentes; pushes usam os paths novos (`:20,24,46,62,67,79,84,90,96,110,121,123,146,148`) e os casos novos `:156-164` esperam `name` `not-found`, nome definido em `router.ts:70-73`; `ContractsChooseView.spec.ts` fecha o `describe` em `:156`, helpers `:45-68` (`Awaited<ReturnType<...>>` válido), `let resolveDelete!: () => void` (`:124`) e asserções `!` balanceadas; `useTemplateDraft.spec.ts:9` importa `goReviewAgain`, exportado em `useTemplateDraft.ts:368` (`export function goReviewAgain`), e o caso novo `:224-256` fecha chaves até `:257` | Arquivos de spec sem newline no fim do arquivo (diff) não são erro de sintaxe TS. O router local de `ContractsChooseView.spec.ts` mantém `/contracts/new` (`:8,15,36,58`): é router de memória próprio do spec, coerente dentro do arquivo; sem impacto de sintaxe (ver Observações) |
| SIN04 — Backend `app.ts`: Express válido, ordem gate → routers → fallback, proxy único | passou | `app.ts:54-61` cria **uma única** instância de `createProxyMiddleware` (`viteProxy`); gate em `:67-82` (`GET` + `Accept: text/html`, fora `/health`, dev → `viteProxy(req,res,next)`, senão `res.sendFile(indexPath)`); routers em `:84-86`; `/health` em `:88-95`; fallback em `:97-103` (`app.use(viteProxy)` em dev, senão `express.static` + 404 vazio); `domainErrorHandler` em `:106`; `createApp` fecha em `:109` | Sem duplicação do proxy: a antiga montagem pós-routers foi substituída pelo reuso da mesma instância (`app.use(viteProxy)`, `:98`). Ordem legível e sintaxe de middlewares/arrows balanceada |
| SIN05 — Nenhum `dist/` e nenhum arquivo estranho ao escopo | passou | `git status`: 22 arquivos rastreados modificados exatamente nos paths do pedido (código dos 5 bugs, specs, `tokens.css`, backlog dos 5 itens + `BACKLOG.md`, `system-design.md`) + 3 arquivos novos de código esperados (`NotFoundView.vue`, `RemoveTemplateModal.vue`, `IconCheck.vue`) + artefatos da pasta da spec; `src/frontend/dist` e `dist` ausentes (`Test-Path`); nenhum path `dist/` no status | O untracked `ai-history/20261212-132329-opencode-sdd-adaptation-prs/` é de outra sessão: ignorado totalmente (não tocado nem avaliado), conforme o pedido. Docs conferidas sem truncamento/quebra óbvia: `system-design.md:90-91` (linhas da tabela dos tokens danger), frontmatter/status dos 5 itens do backlog e linhas 20–24 de `BACKLOG.md` |

## Segurança

Não avaliada neste ciclo — fora do escopo estrito de sintaxe (instrução do humano). Nenhum achado de sintaxe com marcador de segredo foi observado na leitura, mas isso não constitui revisão de segurança.

## Performance

Não avaliada neste ciclo — fora do escopo estrito de sintaxe (instrução do humano); nenhuma requisição de medição foi feita.

## Observações

- Funcional/browser/HTTP/suíte/build/lint ficaram fora por instrução explícita do humano aprovada em 2026-12-12 (escopo sintaxe apenas, sobrepondo o fluxo padrão). O aceite comportamental é o teste manual do humano, com rodadas e ajustes registrados em `changes.md`/`decisions.md` — não reavaliado aqui e não marcado como `bloqueado`.
- Build: não executado (escopo sintaxe apenas). Suíte/browser/HTTP: não executados por instrução do humano. Comandos de `project.mdc` (testes/lint/build via container) não foram rodados, sem Docker e sem login no produto; banco de testes não se aplica.
- `ContractsChooseView.spec.ts` usa router de memória próprio com o path local `/contracts/new` (linhas 8, 15, 36, 58) — coerente dentro do próprio arquivo e sem quebra de sintaxe; a consistência comportamental desse stub com o router real é matéria do teste manual/suíte, fora deste ciclo.
- `evidence/` não foi criada: neste escopo a evidência são as referências arquivo/linha da tabela acima (inspeção estática), sem artefato executável a guardar.

## Bloqueios

- Nenhum para a inspeção de sintaxe: o diff e os arquivos novos foram lidos por inteiro.
