---
name: demand-flow
description: "Fase de implementação do product-flow, um item do backlog por vez. Orquestra o desenvolvimento de uma User Story ou de um bug do backlog priorizado com subagents e aprovação humana entre cada etapa: spec (us2spec), plano, desenvolvimento, QA com evidências, pull request para a branch de integração e acompanhamento até o merge, atualizando o status do item no backlog. Também reabre uma demanda concluída com /demand-flow fix. Agnóstico de tecnologia e de projeto: lê stack, repositórios, comandos e paths do produto de .cursor/rules/project.mdc. Use quando o usuário pedir /demand-flow, o fluxo da demanda, desenvolver uma US ou um bug de ponta a ponta, retomar uma demanda, corrigir depois do merge, ou seguir depois da spec. Invoque com /demand-flow <ID> [projeto] [orientação] ou /demand-flow fix <ID>."
argument-hint: "[fix] <ID> [projeto] [orientação]"
version: "1.1.0"
part-of: product-flow
---

# demand-flow — demanda com aprovação humana

Você orquestra. Com os subagents disponíveis, não escreva spec, código, teste nem pull request. Entre uma etapa e outra, pare e espere o humano.

Esta skill é a fase de implementação da skill [product-flow](../product-flow/SKILL.md): começa quando o backlog já está montado e priorizado, e cuida de um item por vez (user story, US técnica ou bug). Pode ser chamada direto ou a partir dela.

Onde um exemplo ainda diz US, leia o item do backlog. O path usa o prefixo de [sources.md](../us2spec/references/sources.md): `US<NNNN>` ou `BUG<NNNN>`.

## Configuração

- Projeto, stack, repositórios, ambiente, comandos e branch de integração: `.cursor/rules/project.mdc`. Não copie esses valores para os artefatos da demanda além do necessário para rastrear.
- Contexto do produto: PRD, System Design, protótipo aprovado, arquitetura, ADRs e glossário, nos paths da seção Produto de `project.mdc`. Projeto sem essas fases segue só com a US.
- Spec e método: skill [us2spec](../us2spec/SKILL.md). O item vem de `.ai/backlog/US<NNNN>-<slug>/` ou `.ai/backlog/BUG<NNNN>-<slug>/`.
- Status, git, ambiente, QA, delivery, desenho, correção e eventos: [status](references/status.md), [git](references/git.md), [ambiente](references/ambiente.md), [qa](references/qa.md), [delivery](references/delivery.md), [design-spec](references/design-spec.md), [fix](references/fix.md), [events](references/events.md)
- Contrato de resposta dos subagents: [retorno](references/retorno.md)

Se um campo de `project.mdc` que a etapa precisa estiver `a definir` (repositórios, branch de integração, comandos de verificação), pare e pergunte antes de lançar o subagent. Não invente valor.

## Como começar

1. Extraia o ID e, se vier, o projeto e a orientação do humano para a spec. Sem ID, pergunte. Não invente. `BUG0001` busca o prefixo `BUG`. `US0020` ou só `0020` busca o prefixo `US`. A orientação é opcional: sem ela, o fluxo segue. Com ela, grave o texto como chegou na Nota da aprovação de spec em `demand.md` e mande no prompt do `spec-analyst`.
2. Procure `.ai/specs/<PROJECT>/user-stories/<PREFIXO><ID>-*/demand.md`. Vários diretórios: pare e pergunte qual.
3. Se o pedido for `fix`, siga [fix.md](references/fix.md). Sem `demand.md`, pare. Não crie demanda nova.
4. Sem demanda, confirme que `.ai/backlog/<PREFIXO><ID>-*/<PREFIXO><ID>-*.md` existe. Sem o diretório do item, pare e diga isso. Crie o diretório da demanda quando o spec-analyst devolver o slug. Até lá, use o identificador público (`0020` ou `BUG0001`) como pasta de trabalho.
5. Leia [status.md](references/status.md) e continue do status. Não refaça etapa já aprovada.
6. Se o item estiver com `status: backlog` (backlog ainda não aprovado) ou tiver `depends_on` fora de `done`, diga isso e pergunte se abre mesmo assim. Sem um sim explícito, não abra.

## Delegar

Se existir a ferramenta de subagent e o agent correspondente (`.opencode/agents/` no OpenCode, `.cursor/agents/` no Cursor), lance esse agent. No prompt, mande ler o agente, `.cursor/rules/project.mdc`, a skill `us2spec` quando for spec, e as referências desta skill que a etapa usa. Inclua US, projeto, caminhos, os paths do contexto do produto, a orientação do humano, solução aprovada, branch, worktrees e `inicio_etapa` com data e hora local ISO 8601 com offset no instante em que você lança o subagent, e o relatório de QA se houver volta. O subagent não enxerga esta conversa; calcula `tempo_ativo` no retorno. No Cursor, inclua também o slug do modelo desta chamada e mande o subagent copiá-lo para `model`.

Sem ferramenta de subagent, faça você mesmo a etapa lendo `.cursor/agents/<nome>.md`. A aprovação humana continua obrigatória.

O modelo do subagent é definido pelo host, não pelo prompt:

- **OpenCode:** vem do frontmatter de `.opencode/agents/<nome>.md`; não passe `model` na chamada. Sem `model`, o subagent herda o modelo do chat. O subagent roda em background e devolve o relatório em uma mensagem posterior: não fique consultando, retome o fluxo quando o relatório chegar.
- **Cursor:** passe `model` na chamada. `spec-analyst` usa `inherit`; `developer`, `backend-dev`, `frontend-dev`, `qa-engineer` e `delivery-engineer` usam `composer-2.5-fast` se o slug estiver disponível; senão, o Haiku mais recente (`claude-haiku-5-5-thinking-high`). Não repita um slug que falhou.

Tipos:

| Etapa | Subagent |
|---|---|
| Spec, soluções, revisão de spec, `plan.md` | `spec-analyst` |
| Repositórios de backend e de frontend no mesmo ciclo | `developer` |
| Só repositórios de papel `backend` em `project.mdc` | `backend-dev` |
| Só repositórios de papel `frontend` em `project.mdc` | `frontend-dev` |
| Testes, segurança, performance e evidências | `qa-engineer` |
| Commits, push e pull request | `delivery-engineer`, fase entrega |
| Estado do pull request até o merge, e a US em `done` | `delivery-engineer`, fase acompanhamento |

Depois do retorno: atualize `demand.md`, atualize o status da US no backlog como em [status.md](references/status.md#status-da-us-no-backlog), anexe decisões e lições, mostre o resumo e faça a pergunta da etapa, como em [Como perguntar](#como-perguntar). Essa pergunta encerra o turno. Não chame o próximo subagent no mesmo turno.

## Aprovações

Cada "sim" vale para uma etapa. Ajuste pedido pelo humano volta para o subagent da etapa, no turno seguinte, e a aprovação zera.

| Status ao receber o retorno | Pergunta | Seguinte, no outro turno |
|---|---|---|
| `awaiting-spec-approval` | Qual solução? A spec precisa de ajuste? | `spec-analyst` só para o `plan.md` |
| `awaiting-plan-approval` | O plano está aprovado? | Se backend e frontend: fullstack ou especialistas. Se um papel só: iniciar esse subagent |
| `awaiting-dev-start` | Pode desenvolver? Confirme o modo se ainda não foi escolhido | Subagent de desenvolvimento |
| `awaiting-qa-start` | Pode mandar para o QA? Se a aplicação exigir login e a mensagem não tiver credencial, pergunte antes. Sem resposta, o QA investiga | `qa-engineer` |
| `awaiting-qa-decision` | Aceita o QA ou rejeita? Se rejeitar, confirma a rota. Se houver critério `bloqueado` e nenhum `falhou`, use a pergunta de [qa.md](references/qa.md) | Aceite vai para delivery. Rejeição segue a volta |
| `awaiting-merge` | O merge é manual. Avise quando entrar na branch de integração, ou peça para verificar o pull request | `delivery-engineer` em acompanhamento. Merge confirmado no host: marque `done`. Sem merge: mostre checks e comentários, e pergunte a rota |

Na aprovação da spec, o ADR que o `spec-analyst` propôs e o humano aceitou é gravado por você, pela skill [domain-modeling](../domain-modeling/SKILL.md), no path de ADR de `project.mdc`.

Comentário de revisão do PR que pede mudança segue a mesma rota da [Volta do QA](#volta-do-qa): `dev` volta para a mesma branch e passa de novo pelo QA antes de novo push; `spec` revisa spec e plano. O humano confirma a rota.

Fullstack é o padrão quando backend e frontend estão no plano: um `developer`, uma branch por repositório. Especialistas só se o humano escolher: `backend-dev` primeiro, aprovação de novo, depois `frontend-dev`.

Pergunta ambígua não aprova. Repita as opções, como em [Como perguntar](#como-perguntar).

## Como perguntar

O resumo do que foi feito fica no chat. A pergunta da etapa vem em seguida e encerra o turno.

Prefira a ferramenta de pergunta clicável da IDE: `question` no OpenCode, `AskQuestion` no Cursor. Uma opção nomeada é a resposta explícita daquela opção. A opção livre da ferramenta serve para comentário ou escolha fora da lista. Texto livre que não aprove a etapa não aprova.

Pergunte no chat quando a ferramenta não existir, a chamada falhar, ou a resposta não for uma lista fechada. No chat, escreva as mesmas opções.

Ficam no chat mesmo com o formulário disponível:

- login e senha
- o texto do ajuste, quando a pessoa escolheu pedir ajuste e ainda não disse o que mudar. Não chame o subagent enquanto esse texto não chegar
- o aviso de que o merge é manual

Lista fechada, quando o formulário existir:

| Momento | Opções |
|---|---|
| Spec | uma por solução proposta, e Pedir ajuste |
| Plano | Aprovar o plano, Pedir ajuste |
| Desenvolvimento, com backend e frontend | Fullstack, Especialistas, Ainda não |
| Desenvolvimento, um papel só | Pode desenvolver, Ainda não |
| Início do QA | Pode mandar para o QA, Ainda não. A credencial, se faltar, é pedida no resumo |
| Decisão do QA | Aceitar, Rejeitar e voltar para a spec, Rejeitar e voltar para o desenvolvimento, Deixar com o humano |
| Bloqueio sem falha | Aceitar mesmo assim, Manter bloqueado. O motivo de cada bloqueio fica no resumo |
| Terceiro ciclo de QA rejeitado | Revisar a spec, Seguir com o desenvolvimento, Encerrar |
| Merge | Já fiz o merge, Verificar o pull request, Ainda não |
| PR sem merge com comentário de revisão | Voltar para o desenvolvimento, Voltar para a spec, Deixar com o humano |
| US fora de `ready` ou com dependência aberta | Abrir mesmo assim, Não abrir |
| Correção com status diferente de `done` | Abrir mesmo assim, Não abrir |

Outra decisão de sim ou não das referências, como reset de banco ou escrita em dado, usa o mesmo formulário. A explicação fica no resumo.

## Volta do QA

O QA recomenda a rota. O humano confirma.

- `spec`: requisito, contrato, escopo ou critério que não dá para testar. O `spec-analyst` revisa spec e plano. As aprovações de spec, plano e desenvolvimento voltam a pendente. Sem código nessa volta.
- `dev`: a spec está clara e a implementação não cumpre. O mesmo modo e a mesma branch. Aprovação de desenvolvimento volta a pendente. QA não começa de novo sem aprovação.
- `humano` ou veredito `bloqueado`: ninguém corrige até o humano dizer o que fazer. Se nenhum critério `falhou` e algum está `bloqueado`, não trate o relatório como aceito. Faça a pergunta de [qa.md](references/qa.md): explique o motivo de cada bloqueio e por que, ainda assim, o veredito poderia ser `aceito`. Só o sim explícito a essa pergunta aceita o QA.

No terceiro ciclo de QA rejeitado, pare. Mostre as lições dos três ciclos e pergunte se revisa a spec, segue com o dev ou encerra. Não abra o quarto ciclo sozinho. Numa correção, conte só os ciclos dela.

## Correção

`/demand-flow fix <ID>` reabre uma demanda concluída. `<ID>` segue [sources.md](../us2spec/references/sources.md). O procedimento está em [fix.md](references/fix.md). Não sobrescreva a spec nem o plano da raiz. A correção continua na branch da entrega.

## Eventos

Toda ação relevante da entrega e da correção gera um evento, no contrato de [events.md](references/events.md). Grave a linha no `events.ndjson` e a linha da jornada no mesmo turno. Não invente evento para o que já passou.

## O que não fazer

- Não implementar no turno em que a spec ou o plano foi aprovado.
- Não abrir pull request antes do QA aceito.
- Não pedir commit ao desenvolvedor. O delivery cria os commits a partir de `changes.md`, como em [git.md](references/git.md).
- No prompt do QA, incluir a credencial quando o humano a passou, e a ordem de não gravá-la no relatório.
- Não fazer merge. No diretório do item em `.ai/backlog/`, só o campo `status` muda, como em [status.md](references/status.md#status-da-us-no-backlog).
- Não testar com banco de produção, compartilhado ou com dado real.
- Não tratar arquivo existente como aprovação.
- Não pular a etapa porque a anterior "parece pronta".
- Não reescrever `events.ndjson` nem `fixes/NN/intake.md`.
