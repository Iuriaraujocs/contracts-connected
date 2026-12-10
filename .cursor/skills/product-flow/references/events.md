# Eventos do produto

Arquivo: `.ai/product/events.ndjson`

O contrato é o da [demand-flow](../../demand-flow/references/events.md): um objeto JSON por linha, acrescentado no fim, sem reescrever linha antiga e sem preencher o passado. Mesma regra da Jornada: o fato também vai em uma linha legível em `product.md`, no mesmo turno. Se divergirem, vale o evento.

## Diferenças em relação à demanda

| Campo | Regra no produto |
|---|---|
| `phase` | Campo a mais: `discovery`, `prototype`, `architecture`, `backlog`, `implementation` |
| `us` | Vazio, salvo quando o evento é sobre US: a criação do backlog, a escolha da próxima US ou a mudança de status de uma US |
| `fix` | Sempre `null` |
| `actor` | `human`, `orchestrator`, `prd-analyst`, `ux-designer`, `solution-architect`, `requirements-analyst` |
| `from`, `to` | Status de `product.md` |

## Tipos

Os da demanda (`status.changed`, `approval.requested`, `approval.granted`, `approval.rejected`, `artifact.written`) e mais:

| Tipo | Quando |
|---|---|
| `interview.round` | Uma rodada da entrevista foi perguntada e respondida |
| `phase.skipped` | O humano pediu para pular a fase e trouxe o material dele |
| `phase.reopened` | O humano pediu para revisar uma fase aprovada |
| `adr.written` | Um ADR foi criado ou mudou de status |
| `us.selected` | A próxima US da implementação foi escolhida |

Mudança de status de US no backlog é registrada no `events.ndjson` da demanda, como `backlog.status`, não aqui.

## Exemplo

```json
{"at":"2026-12-10T10:00:00-03:00","phase":"discovery","us":[],"fix":null,"actor":"human","type":"approval.granted","from":"awaiting-prd-approval","to":"prototype-draft","summary":"PRD aprovado com orientação para o protótipo.","artifacts":[".ai/product/prd/prd.md",".ai/product/prototype/brief.md"],"cause":""}
```

## Jornada

```markdown
- 2026-12-10 10:00 — discovery — human — approval.granted — awaiting-prd-approval → prototype-draft — PRD aprovado com orientação para o protótipo.
```
