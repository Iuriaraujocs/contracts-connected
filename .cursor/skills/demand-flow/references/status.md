# Status da demanda

Arquivo: `.ai/specs/<PROJECT>/user-stories/<PREFIXO><NNNN>-<slug>/demand.md`
Template: [demand-template.md](../assets/demand-template.md)

US com protótipo ou aceite visual também tem `design-spec.md` e `prototypes/`. Regra: [design-spec.md](design-spec.md).

O desenvolvedor grava `changes.md`. O delivery commita a partir dele. Regra: [git.md](git.md).

O orquestrador é o único que grava `demand.md`, `decisions.md` e `lessons.md`. Subagents devolvem o bloco de [retorno.md](retorno.md).

## Enum `status`

| Status | Etapa visível | Quem age | Só sai quando |
|---|---|---|---|
| `spec-draft` | Spec | spec-analyst | A spec e as soluções estão salvas |
| `awaiting-spec-approval` | Spec | humano | Humano escolhe a solução ou pede ajuste |
| `awaiting-plan-approval` | Plano | humano | Humano aprova o `plan.md` ou pede ajuste |
| `awaiting-dev-start` | Desenvolvimento | humano | Humano manda desenvolver. Se a US mexe em backend e frontend, escolhe fullstack ou especialistas |
| `in-development` | Desenvolvimento | developer, ou backend-dev e depois frontend-dev | O retorno do desenvolvimento chegou |
| `awaiting-qa-start` | QA | humano | Humano manda testar |
| `in-qa` | QA | qa-engineer | O relatório de QA chegou |
| `awaiting-qa-decision` | QA | humano | Humano aceita, ou rejeita e confirma a rota. Com critério bloqueado e nenhum falho, só aceita depois da pergunta que explica o bloqueio e o motivo de aceitar mesmo assim |
| `in-delivery` | Delivery | delivery-engineer | Os pull requests existem, ou o delivery parou com bloqueio |
| `awaiting-merge` | Merge | humano, e delivery-engineer em acompanhamento | O merge manual na branch de integração aparece no host, verificado pelo acompanhamento |
| `done` | Concluída | — | O humano confirma `/demand-flow fix`. A saída segue [fix.md](fix.md) |
| `blocked` | Bloqueada | humano | Humano desbloqueia com uma instrução explícita |

Existir `spec.md` ou `plan.md` não significa aprovação. Sem registro na tabela de aprovações, a etapa continua pendente.

## Retomada

1. Se o pedido for `fix`, siga [fix.md](fix.md). Não trate `done` como convite para recomeçar a spec da raiz.
2. Se `demand.md` existir, continue do `status`. Não recomece a spec.
3. Se só existir `spec.md`, crie a demanda com `awaiting-spec-approval`.
4. Se `spec.md` e `plan.md` existirem e não houver aprovação registrada, use `awaiting-plan-approval`.
5. Mensagem ambígua ("ok", "pode ser", "segue") não aprova. Repita a pergunta com as opções, no formulário clicável. Sem o formulário, repita no chat. O modo de perguntar está em `SKILL.md`, seção Como perguntar.

A tabela de aprovações da entrega não é apagada quando uma correção abre. A correção tem a própria tabela. O `qa_cycles` da entrega também fica. O contador da correção começa em zero.

## Logs

`decisions.md` — uma linha por decisão fechada:

```markdown
| Data | Etapa | Decisão | Por quê | Alternativa rejeitada |
|---|---|---|---|---|
```

`lessons.md` — uma entrada por fato reutilizável:

```markdown
## YYYY-MM-DD — <etapa>

- Fato:
- Próxima vez:
- Evidência:
```

Grave os dois ao fechar cada aprovação e em toda rejeição de QA. Não copie a spec para esses arquivos.

## Status do item no backlog

O status detalhado da demanda fica em `demand.md`. O `status` no frontmatter do item em `.ai/backlog/` e a coluna Status do `BACKLOG.md` mostram a etapa atual em forma resumida, para quem olha o backlog. Atualize os dois no mesmo turno em que o `status` da demanda mudar, e grave o evento `backlog.status`. Do arquivo do item, só esse campo muda. Bug usa o mesmo mapa. O `id` do bug é o token `BUG<NNNN>`; o da US continua o número.

| `status` da demanda | `status` do item |
|---|---|
| — (item aprovado no backlog, sem demanda) | `ready` |
| `spec-draft`, `awaiting-spec-approval`, `awaiting-plan-approval` | `in-spec` |
| `awaiting-dev-start`, `in-development` | `in-development` |
| `awaiting-qa-start`, `in-qa`, `awaiting-qa-decision` | `in-qa` |
| `in-delivery`, `awaiting-merge` | `in-review` |
| `done` | `done` |
| `blocked` | `blocked` |

Quem grava: o orquestrador, em toda mudança. Exceção: `done` é gravado pelo `delivery-engineer` na fase de acompanhamento, depois de ver o merge no host. Numa correção, o item segue a mesma tabela e volta a `done` no merge da correção.

## Ferramentas externas

Se a US também existir numa ferramenta externa (issue, board), não mude o estado dela. Comente só se o humano pedir, com o status, a branch e o link do pull request.
