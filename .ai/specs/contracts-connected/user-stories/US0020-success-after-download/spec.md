---
status: draft
us: "0020"
project: contracts-connected
---

# Spec: Página de sucesso após baixar o Contrato gerado

> **US #0020** · Projeto: `contracts-connected` · Fonte: [.ai/backlog/US0020-sucesso-apos-download/US0020-sucesso-apos-download.md](../../../../backlog/US0020-sucesso-apos-download/US0020-sucesso-apos-download.md)

Complexidade **simples**: 1 tela nova no cliente, reuso integral do download já entregue (US0018) e nenhum contrato novo. Uma solução no fim.

Visual: sem `design-spec.md` nem `prototypes/` — não há screenshot aprovada nem tela dessa página no protótipo (só a frase, reutilizada do estado de download em `prototype#/contracts/new/review`); o visual se reduz à frase + contador, abaixo.

> **Emenda do teste manual (2026-12-12, humano):** título "Download complete.", contador de **10s** com número em destaque, e botão "Go now" ao lado do aviso de retorno para ir antes do zero (limpa o timer e navega por nome). Esta emenda sobrescreve "5" e "sem controles" abaixo; o restante da spec vale.

---

## Contexto e problema

Hoje, após baixar o Word em `#/contracts/new/review`, o usuário fica na própria conferência e vê só um aviso (`session.downloaded`). Não há confirmação em página própria nem retorno automático à entrada "Set up a template". Esta US entrega a página de sucesso: arquivo primeiro, frase de confirmação + contador regressivo visível (5 → 0), e em zero a entrada `/templates`.

## Referências do produto

- US: [US0020](../../../../backlog/US0020-sucesso-apos-download/US0020-sucesso-apos-download.md) (CA01–CA03, frase exata, contador de 5s). Depende da US0018 (conferência/download, já `done`) e do BUG0001 (conteúdo do DOCX, já `done`).
- Protótipo: `prototype#/contracts/new/review` — só a frase do estado de download. A página de sucesso não existe no protótipo.
- Orientação do humano para esta spec: worktree `contracts-connected-us0020` (branch `feature/0020-success-after-download`); spec e plano simplificados, só o essencial; QA será manual pelo humano (aguardar o OK antes de passar da worktree ao diretório principal); lint/testes só no fim dos ciclos de desenvolvimento; delivery sem testes, só commit/push/PR em inglês e docs necessárias. Esta fase é só spec: sem `plan.md`, sem código.

## Estado atual do código

- `src/frontend/src/views/ContractReviewView.vue` — conferência: `canDownload` (sem campo obrigatório vazio, US0018) desabilita o botão; `onDownload()` chama `downloadDocxFromSession` → se `result.ok`, `triggerBrowserDownload(blob, filename)` e `markDownloaded()` (`generation/useGenerationSession.ts`, flag `downloaded` em memória). Em `!result.ok` mostra o erro existente e fica na tela. Não há navegação após download. A frase exata já existe como `Callout variant="success"` quando `session.downloaded`.
- `src/frontend/src/lib/generation/download-docx.ts` — `downloadDocxFromSession` (reusa `POST /templates/:templateId/generate`, contrato da US0017/US0018) e `triggerBrowserDownload` (âncora temporária + clique). É o mecanismo de entrega do arquivo; nada novo aqui.
- `src/frontend/src/router.ts` — Vue Router com `createWebHashHistory()`: `/contracts/new` → `/fill` → `/review` (irmãos sob `/contracts/new`), `/templates/new` é a entrada "Set up a template". Guardas existentes: `fill`/`review` sem sessão redirecionam para `contracts-new`; sair do fluxo de geração limpa a sessão. Padrões de teste: `router.spec.ts`, `views/ContractFillView.spec.ts` (memória + fake timers), cleanup de `setInterval` em `components/AnalysisWait.vue` (`onBeforeUnmount` → `clearInterval`).

## Goals

- [ ] Após download concluído, abrir a página de sucesso com a frase exata e o contador visível 5 → 0 (intervalo de 1s).
- [ ] Em zero, abrir a entrada "Set up a template" (destino `/templates`).
- [ ] Campo obrigatório vazio continua sem download e sem página de sucesso (comportamento US0018, sem reimplementar).

## Non-Goals

- Última lista de Contratos gerados, histórico ou persistência do download.
- Qualquer controle na página de sucesso (continuar, cancelar, link) — não foram pedidos.
- Endpoint, payload ou download novos; alteração do conteúdo do DOCX (BUG0001).
- Mudar o formato das rotas existentes (`#`, `/new`) ou o modo de histórico — é o BUG0002 (a rota de sucesso nova já nasce sem `/new`; ver Premissa).
- Reimplementar o bloqueio por campo vazio da US0018.

## Requisitos Funcionais

| # | Requisito | Critérios de Aceitação (BDD) |
|---|-----------|------------------------------|
| RF01 | Download primeiro, sucesso depois (CA01) | **Given** todos os Merge fields obrigatórios preenchidos e download disponível (US0018) **When** clico "Download Word file" **Then** o arquivo Word é entregue pelo mecanismo atual (`result.ok` → `triggerBrowserDownload`) **And** só então a tela seguinte é a página de sucesso |
| RF02 | Frase e contador na página (CA01/CA02) | **Given** a página de sucesso recém-aberta **Then** ela mostra exatamente `Downloaded. The file stays with you. We don't keep a list of subcontracts here.` **And** mostra o contador em texto visível e em destaque, começando em 10 **And** não mostra lista de Contratos gerados (único controle: botão "Go now" ao lado do aviso, emenda acima) |
| RF03 | Contador 10 → 0 e destino em zero (CA01/CA02) | **Given** a página de sucesso aberta **When** observo em leituras sucessivas, uma por segundo **Then** os valores são 10, 9, …, 1, 0 **And** ao atingir 0 a página de sucesso não permanece **And** a tela aberta é a entrada "Set up a template" (`/templates`). **Given** toco "Go now" antes do zero **Then** navega na hora para o mesmo destino |
| RF04 | Campo vazio não abre a página (CA03) | **Given** pelo menos um Merge field obrigatório vazio **When** estou na conferência **Then** o download permanece indisponível como na US0018 (`canDownload` falso; clique não dispara download) **And** a página de sucesso não abre |
| RF05 | Bordas mínimas do timer e do acesso direto | **Given** acesso direto à rota de sucesso sem sessão de geração ou com `downloaded=false` **Then** redireciona para a escolha de Template (`contracts-new`), como nas guardas de `fill`/`review` atuais. **Given** saio da página antes de zero (ex.: voltar do navegador; nenhum controle é oferecido) **Then** o timer é cancelado ao desmontar e nenhuma navegação ocorre depois |

Falha de download (caminho já existente, sem mudança): `!result.ok` mantém o usuário na conferência com o erro atual e não navega. Só `result.ok` somado ao disparo de `triggerBrowserDownload` conta como "download entregue" — não há evento de conclusão do navegador a aguardar.

## Contratos

**Nenhum endpoint novo ou alterado.** O download continua sendo o contrato já entregue pela US0018 (`POST /templates/{templateId}/generate`, via `downloadDocxFromSession`/`triggerBrowserDownload`); esta US não toca backend, payload nem storage. Os únicos contratos novos são de navegação no cliente — sempre por nome de rota, nunca por path fixo:

| De | Para | Disparo |
|----|------|---------|
| `contracts-new-review` | `contracts-success` — path `/contracts/success` (fora do prefixo `/contracts/new` das rotas irmãs atuais `fill`/`review`) | `result.ok` + `triggerBrowserDownload` concluído + `markDownloaded()`, nessa ordem |
| `contracts-success` | `templates-new` (entrada "Set up a template") | contador atinge 0 |
| (acesso direto sem download) | `contracts-new` | guarda: sem sessão ou `downloaded=false` |

## Solução 1: Página de sucesso mínima no cliente (recomendada)

### Descrição

Nova view de sucesso com a frase exata e o contador; no `onDownload` atual, navegar para ela logo após `markDownloaded()`; no zero, navegar para `templates-new` pelo nome da rota. Racional: reusa tudo que já existe (download, sessão, guardas, padrão de timer com cleanup) e muda só o pós-download — qualquer coisa além disso seria escopo inventado.

### Implementação (esboço)

**Monorepo `.` — frontend (`src/frontend/`)**:

- Nova view (ex.: `views/ContractSuccessView.vue`): frase exata em `Callout variant="success"` ou texto equivalente com tokens existentes; contador como texto visível iniciando em 5; `setInterval` de 1000 ms decrementando de 1 em 1; ao atingir 0, `router.push({ name: 'templates-new' })`; `onBeforeUnmount` limpa o intervalo (padrão de `AnalysisWait.vue`). Sem lista, sem controles.
- `views/ContractReviewView.vue`: em `onDownload()`, após `triggerBrowserDownload(...)` e `markDownloaded()` (só no ramo `result.ok`), `router.push({ name: 'contracts-success' })`. Nada mais muda — inclusive o `Callout` de sucesso existente na conferência (voltar a ela pelo navegador continua mostrando o estado `downloaded`).
- `router.ts`: registrar a rota `contracts-success` (`/contracts/success`, fora do prefixo `/contracts/new`); incluí-la explicitamente no conjunto de rotas do fluxo de geração — o pertencimento é para fins de sessão/guarda, não por prefixo de path (senão a guarda atual limparia a sessão na entrada) — e na guarda de sessão/`downloaded` (RF05: sem sessão ou `downloaded=false` → `contracts-new`). A saída sucesso → `templates-new` limpa a sessão pela regra de geração já existente.

**Dados**: nenhum. Sem migration, sem storage novo; a sessão continua só em memória.

### Tradeoffs

| | |
|---|---|
| ✅ Prós | Diff mínimo e localizado no frontend; download, bloqueio CA03 e sessão intactos; navegação por nome torna o BUG0002 mecânico (só paths/histórico) |
| ❌ Contras | O 0 aparece só no instante do tick que dispara a navegação (o teste o registra como último valor antes do `push`); sair antes de zero depende do voltar do navegador, sem controle dedicado — ambos aceitos pelo pedido |

### Avaliação de Risco

| Fator | Avaliação |
|-------|-----------|
| Sistemas envolvidos | Só o frontend (1 view nova, 1 push, 1 rota) |
| Impacto em produção | `BAIXO` — fluxo de download inalterado; falha continua na conferência |
| Risco de regressão | `BAIXO` — guardas de `fill`/`review` intocadas; sucesso entra explicitamente no conjunto do fluxo de geração (apesar do path fora de `/contracts/new`) |
| Migração de dados | `NENHUMA` |

**Esforço estimado**: `BAIXO` · **Recomendação**: `✅ RECOMENDADA` (única solução — complexidade simples; alternativa artificial não se justificaria)

## Testes exigidos

Encaixe nas suítes existentes (Vitest + Vue Test Utils), sem suíte nova:

| Nível | O que cobre | Critérios |
|-------|-------------|-----------|
| Componente (nova view, fake timers — padrão de `ContractFillView.spec.ts`) | Frase exata presente; sem lista/controles; texto do contador 5 na entrada e, avançando 1s por vez com registro após cada tick, 4, 3, 2, 1, 0 — o `push` para `templates-new` ocorre só no tick do 0 | CA01, CA02 |
| Componente (cleanup) | Desmontar antes de zero (ex.: com 3) e avançar os timers: nenhum `push` posterior | RF05 |
| Router (`router.spec.ts`) | Sem sessão ou `downloaded=false` → success redireciona para `contracts-new`; com `downloaded=true` abre; review → success não limpa a sessão; success → `templates-new` limpa (regra existente) | CA01, RF05 |
| Conferência (`ContractReviewView`) | `result.ok`: `triggerBrowserDownload` antes do `push` para o sucesso (ordem via spy); `!result.ok`: permanece, erro atual, sem `push`; campo vazio: sem download nem `push` | CA01, CA03 |
| Manual (QA do humano, conforme orientação) | Baixar o Word conferindo o arquivo entregue; observar frase + contador 5→0; confirmar destino "Set up a template" ao zerar | CA01–CA03 |

## Dependências e premissa

- US0018 e BUG0001: `done` — pré-requisitos entregues. BUG0002 (`ready`): o humano aceitou abrir esta US antes dele (registrado pelo orquestrador).
- **Premissa (não é segunda entrega)**: o destino em zero é `/templates` definido pelo BUG0002. Como o roteador de hoje ainda usa `#` e `/new`, a implementação navega por nome (`templates-new` hoje; `/templates` depois do BUG0002), sem alterar o path das rotas existentes nem o modo de histórico. A rota de sucesso já nasce no formato que o BUG0002 adotará para todo o fluxo — `/contracts/success`, sem `/new` (e, quando o histórico deixar de ser hash, sem `#`): ao implementar o BUG0002, ela não precisará de remapeamento de path (só o histórico `#` muda, se aplicável). As demais rotas (`fill`/`review`) continuam como estão hoje; esta US não antecipa o BUG0002 nelas.

## Perguntas em Aberto

- Nenhuma bloqueante. Sair antes de zero não foi pedido: nenhum controle é criado; vale só o cleanup do timer (RF05).
