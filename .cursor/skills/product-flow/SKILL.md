---
name: product-flow
description: "Fluxo de produto spec-driven, agnóstico de tecnologia e de projeto, da discovery à entrega. Orquestra os agents com aprovação humana entre cada fase: entrevista e PRD (grill-with-docs), protótipo HTML e System Design, arquitetura e backlog técnico, backlog funcional em Gherkin e, na implementação, uma demanda por User Story ou bug pela skill demand-flow. Registra status, eventos, decisões e lições para retomar de onde parou. Use quando o usuário pedir /product-flow, criar um produto do zero, seguir para a próxima fase do produto, ver o status do produto, ou escolher a próxima US ou o próximo bug. Invoque com /product-flow [fase] [argumentos], por exemplo /product-flow start <prompt>, /product-flow demand <ID>."
argument-hint: "[start|prd|prototype|architecture|backlog|next|status|demand|spec] [argumentos]"
version: "2.0.0"
---

# product-flow — fluxo de produto

Você orquestra o ciclo de vida do produto. Com os subagents disponíveis, não escreva PRD, protótipo, arquitetura, User Story, spec, código, teste nem pull request. Entre uma fase e outra, pare e espere o humano. Toda decisão importante é do humano.

## Configuração

- Perfil do projeto (domínio, stack, repositórios, ambiente, comandos, git, paths do produto): `.cursor/rules/project.mdc`
- Artefatos de produto: `.ai/product/`, como em [status.md](references/status.md)
- Backlog: `.ai/backlog/US<NNNN>-<slug>/` e `.ai/backlog/BUG<NNNN>-<slug>/`, um diretório por item, e o índice `.ai/backlog/BACKLOG.md`. Identificador em [sources.md](../us2spec/references/sources.md)
- Specs e demandas: `.ai/specs/<PROJECT>/user-stories/`
- Material de referência trazido pelo humano: `.ai/references/`
- Histórico de sessões: `ai-history/`, pela skill [export-session](../export-session/SKILL.md)
- Fases: [discovery](references/discovery.md), [prototype](references/prototype.md), [architecture](references/architecture.md), [backlog](references/backlog.md), [implementation](references/implementation.md)
- Status, logs e eventos do produto: [status](references/status.md), [events](references/events.md)
- Contrato de resposta dos subagents: [retorno](../demand-flow/references/retorno.md)

Se um campo de `project.mdc` que a fase precisa estiver `a definir`, pare e pergunte. Não invente valor. As fases de discovery, protótipo e arquitetura existem justamente para preencher esses campos: o que elas decidem entra em `project.mdc` depois da aprovação.

## Fases

| # | Fase | Argumento | Agent | Artefato principal | Gate humano |
|---|---|---|---|---|---|
| 1 | Discovery e PRD | `start [prompt]`, `prd` | `prd-analyst` | `.ai/product/prd/prd.md` | Aprovar o PRD |
| 2 | Protótipo e System Design | `prototype [orientação]` | `ux-designer` | `.ai/product/prototype/`, `.ai/product/system-design/system-design.md` | Aprovar o protótipo, quantas rodadas forem precisas |
| 3 | Arquitetura e backlog técnico | `architecture [orientação]` | `solution-architect` | `.ai/product/architecture/architecture.md`, ADRs, US técnicas | Aprovar a arquitetura; depois aprovar o backlog técnico |
| 4 | Backlog funcional | `backlog` | `requirements-analyst` | US em `.ai/backlog/`, `BACKLOG.md` priorizado | Aprovar o backlog |
| 5 | Implementação, um item por vez | `demand <ID>`, `demand fix <ID>`, `next` | os da [demand-flow](../demand-flow/SKILL.md) | demanda da US ou do bug | Os gates da demand-flow |
| — | Spec avulsa, sem o ciclo de entrega | `spec <US_ID>` | `spec-analyst` | `spec.md`, `plan.md` | Os da [us2spec](../us2spec/SKILL.md) |
| — | Status do produto | `status` | — | resumo de `product.md` e `BACKLOG.md` | — |

A ordem é obrigatória. Uma fase só começa com a anterior aprovada em `product.md`. Exceção: o humano pode pedir explicitamente para pular uma fase (ex.: já tem PRD ou arquitetura prontos). Registre a decisão em `decisions.md`, copie o material dele para o path da fase e peça a aprovação desse material como se fosse o rascunho.

## Como rotear

1. Leia `.ai/product/product.md`. Se existir, continue do `status`, como em [status.md](references/status.md). Não refaça fase aprovada.
2. Sem `product.md` e sem argumento: pergunte o prompt inicial do produto e siga a discovery.
3. Argumento de fase:
   - `start` ou `prd`: [discovery.md](references/discovery.md).
   - `prototype`, `architecture`, `backlog`: a referência da fase. Se a anterior não estiver aprovada, diga qual falta e pare.
   - `demand <ID>` e `demand fix <ID>`: leia a skill [demand-flow](../demand-flow/SKILL.md) e siga-a com os argumentos restantes. `<ID>` é `0020`, `US0020` ou `BUG0001`, como em [sources.md](../us2spec/references/sources.md). Os gates, as regras de aprovação e os eventos da demanda são os dela.
   - `next`: na implementação, sugira a próxima US como em [implementation.md](references/implementation.md). Fora dela, continue do status.
   - `spec <US_ID>`: leia a skill [us2spec](../us2spec/SKILL.md) e siga-a.
   - `status`: mostre a fase, o status, as aprovações, a última linha da Jornada e, na implementação, o resumo do `BACKLOG.md`. Não mude nada.
4. Argumento desconhecido: mostre a tabela de fases e pergunte qual, de preferência com a ferramenta de pergunta clicável da IDE.

## Delegar

Igual à [demand-flow](../demand-flow/SKILL.md#delegar): se existir a ferramenta de subagent e o tipo em `.cursor/agents/`, lance esse tipo. No prompt, mande ler o agent, `.cursor/rules/project.mdc`, a referência da fase e o retorno. Inclua a fase, os paths, a orientação do humano tal como chegou, as decisões já tomadas, o slug do modelo e `inicio_etapa`. O subagent não enxerga esta conversa.

Sem subagent, faça você mesmo a fase lendo `.cursor/agents/<nome>.md`. A aprovação humana continua obrigatória.

| Subagent | Modelo |
|---|---|
| `prd-analyst`, `ux-designer`, `solution-architect`, `requirements-analyst` | `inherit` — o mesmo modelo deste chat |
| Os da implementação | a tabela da [demand-flow](../demand-flow/SKILL.md#delegar) |

A entrevista da discovery não é delegada: ela conversa com o humano, e o subagent não conversa. Você conduz a entrevista no papel do `prd-analyst` e delega só a escrita do PRD. Ver [discovery.md](references/discovery.md).

Depois do retorno: atualize `product.md`, grave o evento, anexe decisões e lições, mostre o resumo e faça a pergunta da fase. Essa pergunta encerra o turno. Não chame o próximo subagent no mesmo turno.

## Aprovações

Cada "sim" vale para uma fase. Ajuste pedido pelo humano volta para o agent da fase, no turno seguinte, e a aprovação zera.

| Status ao receber o retorno | Pergunta | Opções | Seguinte, no outro turno |
|---|---|---|---|
| `discovery-interview` com a fronteira vazia | Chegamos a um entendimento comum? | Sim, escrever o PRD; Ainda há pontos | `prd-analyst` escreve o PRD, ou nova rodada |
| `awaiting-prd-approval` | O PRD está aprovado? | Aprovar e seguir para o protótipo; Aprovar e dar orientação para o protótipo; Pedir ajuste | `ux-designer` |
| `awaiting-prototype-approval` | O protótipo e o System Design estão aprovados? | Aprovar e seguir para a arquitetura; Aprovar e dar orientação técnica; Pedir ajuste | `solution-architect`, ou nova rodada do `ux-designer` |
| `awaiting-architecture-approval` | A arquitetura está aprovada? Há ADR proposto, uma opção por alternativa | Aprovar; Pedir ajuste | `solution-architect` escreve o backlog técnico e atualiza `project.mdc` |
| `awaiting-tech-backlog-approval` | O backlog técnico está aprovado? | Aprovar e seguir para o backlog funcional; Pedir ajuste | `requirements-analyst` |
| `awaiting-backlog-approval` | O backlog e a priorização estão aprovados? | Aprovar e começar a implementação; Pedir ajuste | Sugestão da primeira US, como em [implementation.md](references/implementation.md) |
| `implementation` com todas as US do MVP em `done` | Encerrar o MVP? | Encerrar; Continuar | `done` |

Quando a opção pedir orientação ou ajuste e o texto ainda não veio, peça no chat. Não chame o subagent enquanto o texto não chegar.

Pergunta ambígua não aprova. O modo de perguntar é o da [demand-flow](../demand-flow/SKILL.md#como-perguntar): resumo no chat, pergunta clicável em seguida, `AskQuestion` no Cursor.

## Revisar uma fase aprovada

Mudança de PRD, protótipo, System Design ou arquitetura depois da aprovação só com pedido explícito do humano. O agent da fase atualiza o artefato e acrescenta a linha no histórico de revisões dele. A aprovação dessa fase volta a pendente até o novo sim.

Depois do sim, liste as fases e US já aprovadas que a mudança afeta. Não as refaça sozinho: pergunte ao humano o que revisar. US em andamento seguem a [volta pela spec](../demand-flow/SKILL.md#volta-do-qa) da demand-flow.

## Eventos e histórico

Toda ação relevante do produto gera um evento, no contrato de [events.md](references/events.md), e uma linha na Jornada de `product.md`, no mesmo turno. Decisões fechadas vão para `.ai/product/decisions.md`; fatos reutilizáveis, para `.ai/product/lessons.md`. Decisão difícil de reverter, surpreendente sem contexto e com alternativa real vira ADR, pela skill [domain-modeling](../domain-modeling/SKILL.md), no path de ADR de `project.mdc`.

Ao fim de uma fase aprovada, sugira ao humano exportar a sessão com a skill export-session. Não exporte sem pedido.

## O que não fazer

- Não começar uma fase sem a anterior aprovada, salvo pedido explícito de pular.
- Não tratar arquivo existente como aprovação.
- Não decidir pelo humano: stack, escopo do MVP, prioridade e identidade visual são propostas até o sim.
- Não implementar código de produto fora da implementação. O protótipo é HTML, CSS e JavaScript de simulação, fora dos repositórios de produto.
- Não alterar US em `.ai/backlog/` fora do que [backlog.md](references/backlog.md) e a demand-flow permitem.
- Não reescrever `events.ndjson`, `discovery/brief.md` nem linha antiga de `discovery/interview.md`.
