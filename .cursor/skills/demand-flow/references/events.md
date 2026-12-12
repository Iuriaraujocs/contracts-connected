# Eventos da demanda

Arquivo: `.ai/specs/<PROJECT>/user-stories/<PREFIXO><NNNN>-<slug>/events.ndjson`

Um objeto JSON por linha. Sem vírgula entre linhas e sem pretty-print. Acrescente no fim. Não reescreva linha antiga. Não preencha o passado: a primeira linha é a primeira ação depois que este contrato passou a valer. O que aconteceu antes permanece em `demand.md`, `decisions.md` e `lessons.md`.

`events.ndjson` é o registro. `demand.md`, seção `Jornada`, repete o mesmo fato em uma linha legível, no mesmo turno. Se divergirem, vale o evento.

## Contrato

| Campo | Tipo | Regra |
|---|---|---|
| `at` | string | Data e hora local com offset, `YYYY-MM-DDTHH:mm:ss-03:00` |
| `us` | array de strings | IDs da demanda, como no frontmatter `id` da US no backlog, na ordem do `demand.md` |
| `fix` | string ou `null` | `null` no fluxo de entrega. `"01"`, `"02"` na correção |
| `actor` | string | `human`, `orchestrator`, `spec-analyst`, `developer`, `backend-dev`, `frontend-dev`, `qa-engineer`, `delivery-engineer`. Os agents de produto estão em `product-flow/references/events.md` |
| `type` | string | Um tipo da lista abaixo |
| `from` | string | Status anterior. Vazio se não houve mudança |
| `to` | string | Status novo. Igual a `from` quando o status não muda |
| `summary` | string | Uma frase. Sem senha, token ou dado pessoal |
| `artifacts` | array de strings | Paths relativos ao workspace. Vazio se não houver arquivo |
| `cause` | string | Por que a ação aconteceu. Vazio se a causa já está no `summary` |

## Tipos

| Tipo | Quando |
|---|---|
| `fix.opened` | O humano confirmou a abertura da correção e o `intake.md` foi gravado |
| `status.changed` | O `status` do `demand.md` mudou |
| `approval.requested` | O turno parou numa pergunta de aprovação |
| `approval.granted` | O humano aprovou a etapa |
| `approval.rejected` | O humano pediu ajuste ou rejeitou |
| `artifact.written` | Um artefato da demanda foi criado ou atualizado |
| `qa.verdict` | O relatório de QA ficou salvo |
| `delivery.pr` | O pull request foi aberto, ou o corpo foi salvo em `pr.md` |
| `pr.checked` | O acompanhamento consultou o pull request no host e ele ainda não foi mergeado |
| `merge.confirmed` | O merge na branch de integração foi confirmado pelo humano ou visto no host pelo acompanhamento |
| `backlog.status` | O `status` da US no backlog mudou. `from` e `to` levam o status da US, não o da demanda |

## Exemplo

```json
{"at":"2026-12-09T11:00:00-03:00","us":["0001"],"fix":"01","actor":"human","type":"fix.opened","from":"done","to":"spec-draft","summary":"Aberta a correção 01.","artifacts":[".ai/specs/<PROJECT>/user-stories/US0001-slug/fixes/01/intake.md"],"cause":"Falha vista em homologação."}
```

## Jornada

Uma linha, do mais antigo para o mais novo:

```markdown
- 2026-12-09 11:00 — correção 01 — human — fix.opened — done → spec-draft — Aberta a correção 01.
```

No fluxo de entrega, o lugar de `correção 01` fica `entrega`.
