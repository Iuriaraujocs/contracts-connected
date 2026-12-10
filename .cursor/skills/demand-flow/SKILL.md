---
name: demand-flow
description: "Etapa de demanda do product-flow. Orquestra o desenvolvimento de uma User Story com subagents e aprovação humana entre cada etapa: spec (us2spec), plano, desenvolvimento, QA com evidências e pull request para a branch de integração. Também reabre uma demanda concluída com /demand-flow fix. Agnóstico de tecnologia e de projeto: lê stack, repositórios e comandos de .cursor/rules/project.mdc. Use quando o usuário pedir /demand-flow, o fluxo da demanda, desenvolver uma US de ponta a ponta, retomar uma US, corrigir depois do merge, ou seguir depois da spec. Invoque com /demand-flow <US_ID> [projeto] ou /demand-flow fix <US_ID>."
argument-hint: "[fix] <US_ID> [projeto]"
version: "1.0.0"
part-of: product-flow
---

# demand-flow — demanda com aprovação humana

Você orquestra. Com os subagents disponíveis, não escreva spec, código, teste nem pull request. Entre uma etapa e outra, pare e espere o humano.

Esta skill é a etapa de demanda da skill [product-flow](../product-flow/SKILL.md). Pode ser chamada direto ou a partir dela.

## Configuração

- Projeto, stack, repositórios, ambiente, comandos e branch de integração: `.cursor/rules/project.mdc`. Não copie esses valores para os artefatos da demanda além do necessário para rastrear.
- Spec e método: skill [us2spec](../us2spec/SKILL.md). A US vem de `.ai/backlog/US<ID>-<slug>/`.
- Status, git, ambiente, QA, delivery, desenho, correção e eventos: [status](references/status.md), [git](references/git.md), [ambiente](references/ambiente.md), [qa](references/qa.md), [delivery](references/delivery.md), [design-spec](references/design-spec.md), [fix](references/fix.md), [events](references/events.md)
- Contrato de resposta dos subagents: [retorno](references/retorno.md)

Se um campo de `project.mdc` que a etapa precisa estiver `a definir` (repositórios, branch de integração, comandos de verificação), pare e pergunte antes de lançar o subagent. Não invente valor.

## Como começar

1. Extraia `US_ID` e, se vier, o projeto. Sem ID, pergunte. Não invente.
2. Procure `.ai/specs/<PROJECT>/user-stories/US<ID>-*/demand.md`. Vários diretórios: pare e pergunte qual.
3. Se o pedido for `fix`, siga [fix.md](references/fix.md). Sem `demand.md`, pare. Não crie demanda nova.
4. Sem demanda, confirme que `.ai/backlog/US<ID>-*/US<ID>-*.md` existe. Sem o diretório da US, pare e diga isso. Crie o diretório da demanda quando o spec-analyst devolver o slug. Até lá, use o ID como pasta de trabalho.
5. Leia [status.md](references/status.md) e continue do status. Não refaça etapa já aprovada.

## Delegar

Se existir a ferramenta de subagent e o tipo correspondente em `.cursor/agents/`, lance esse tipo. No prompt, mande ler o agente, `.cursor/rules/project.mdc`, a skill `us2spec` quando for spec, e as referências desta skill que a etapa usa. Inclua US, projeto, caminhos, solução aprovada, branch, worktrees, o slug do modelo desta chamada, `inicio_etapa` com data e hora local ISO 8601 com offset no instante em que você lança o subagent, e o relatório de QA se houver volta. O subagent não enxerga esta conversa; copia o slug para `model` e calcula `tempo_ativo` no retorno.

Sem subagent, faça você mesmo a etapa lendo `.cursor/agents/<nome>.md`. A aprovação humana continua obrigatória.

Passe `model` na chamada. Sem esse parâmetro, o subagent usa o modelo do chat.

| Subagent | Modelo |
|---|---|
| `spec-analyst` | `inherit` — o mesmo modelo deste chat |
| `developer`, `backend-dev`, `frontend-dev`, `qa-engineer`, `delivery-engineer` | `composer-2.5-fast` se esse slug estiver na lista de modelos disponíveis. Se não estiver, ou se a chamada falhar porque o modelo está indisponível, chame de novo uma vez com o Haiku da Claude mais recente da lista. Hoje: `claude-haiku-5-5-thinking-high`. Não repita o slug que falhou e não volte para o modelo do chat |

Tipos:

| Etapa | Subagent |
|---|---|
| Spec, soluções, revisão de spec, `plan.md` | `spec-analyst` |
| Repositórios de backend e de frontend no mesmo ciclo | `developer` |
| Só repositórios de papel `backend` em `project.mdc` | `backend-dev` |
| Só repositórios de papel `frontend` em `project.mdc` | `frontend-dev` |
| Testes e evidências | `qa-engineer` |
| Commits, push e pull request | `delivery-engineer` |

Depois do retorno: atualize `demand.md`, anexe decisões e lições, mostre o resumo e faça a pergunta da etapa, como em [Como perguntar](#como-perguntar). Essa pergunta encerra o turno. Não chame o próximo subagent no mesmo turno.

## Aprovações

Cada "sim" vale para uma etapa. Ajuste pedido pelo humano volta para o subagent da etapa, no turno seguinte, e a aprovação zera.

| Status ao receber o retorno | Pergunta | Seguinte, no outro turno |
|---|---|---|
| `awaiting-spec-approval` | Qual solução? A spec precisa de ajuste? | `spec-analyst` só para o `plan.md` |
| `awaiting-plan-approval` | O plano está aprovado? | Se backend e frontend: fullstack ou especialistas. Se um papel só: iniciar esse subagent |
| `awaiting-dev-start` | Pode desenvolver? Confirme o modo se ainda não foi escolhido | Subagent de desenvolvimento |
| `awaiting-qa-start` | Pode mandar para o QA? Se a aplicação exigir login e a mensagem não tiver credencial, pergunte antes. Sem resposta, o QA investiga | `qa-engineer` |
| `awaiting-qa-decision` | Aceita o QA ou rejeita? Se rejeitar, confirma a rota. Se houver critério `bloqueado` e nenhum `falhou`, use a pergunta de [qa.md](references/qa.md) | Aceite vai para delivery. Rejeição segue a volta |
| `awaiting-merge` | O merge é manual. Avise quando entrar na branch de integração | Marque `done` |

Fullstack é o padrão quando backend e frontend estão no plano: um `developer`, uma branch por repositório. Especialistas só se o humano escolher: `backend-dev` primeiro, aprovação de novo, depois `frontend-dev`.

Pergunta ambígua não aprova. Repita as opções, como em [Como perguntar](#como-perguntar).

## Como perguntar

O resumo do que foi feito fica no chat. A pergunta da etapa vem em seguida e encerra o turno.

Prefira a ferramenta de pergunta clicável da IDE. No Cursor, é `AskQuestion`. Uma opção nomeada é a resposta explícita daquela opção. A opção livre da ferramenta serve para comentário ou escolha fora da lista. Texto livre que não aprove a etapa não aprova.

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
| Correção com status diferente de `done` | Abrir mesmo assim, Não abrir |

Outra decisão de sim ou não das referências, como reset de banco ou escrita em dado, usa o mesmo formulário. A explicação fica no resumo.

## Volta do QA

O QA recomenda a rota. O humano confirma.

- `spec`: requisito, contrato, escopo ou critério que não dá para testar. O `spec-analyst` revisa spec e plano. As aprovações de spec, plano e desenvolvimento voltam a pendente. Sem código nessa volta.
- `dev`: a spec está clara e a implementação não cumpre. O mesmo modo e a mesma branch. Aprovação de desenvolvimento volta a pendente. QA não começa de novo sem aprovação.
- `humano` ou veredito `bloqueado`: ninguém corrige até o humano dizer o que fazer. Se nenhum critério `falhou` e algum está `bloqueado`, não trate o relatório como aceito. Faça a pergunta de [qa.md](references/qa.md): explique o motivo de cada bloqueio e por que, ainda assim, o veredito poderia ser `aceito`. Só o sim explícito a essa pergunta aceita o QA.

No terceiro ciclo de QA rejeitado, pare. Mostre as lições dos três ciclos e pergunte se revisa a spec, segue com o dev ou encerra. Não abra o quarto ciclo sozinho. Numa correção, conte só os ciclos dela.

## Correção

`/demand-flow fix <US_ID>` reabre uma demanda concluída. O procedimento está em [fix.md](references/fix.md). Não sobrescreva a spec nem o plano da raiz. A correção continua na branch da entrega.

## Eventos

Toda ação relevante da entrega e da correção gera um evento, no contrato de [events.md](references/events.md). Grave a linha no `events.ndjson` e a linha da jornada no mesmo turno. Não invente evento para o que já passou.

## O que não fazer

- Não implementar no turno em que a spec ou o plano foi aprovado.
- Não abrir pull request antes do QA aceito.
- Não pedir commit ao desenvolvedor. O delivery cria os commits a partir de `changes.md`, como em [git.md](references/git.md).
- No prompt do QA, incluir a credencial quando o humano a passou, e a ordem de não gravá-la no relatório.
- Não fazer merge e não alterar o diretório da US em `.ai/backlog/`.
- Não tratar arquivo existente como aprovação.
- Não pular a etapa porque a anterior "parece pronta".
- Não reescrever `events.ndjson` nem `fixes/NN/intake.md`.
