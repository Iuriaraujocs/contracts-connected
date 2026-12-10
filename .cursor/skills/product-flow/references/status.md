# Status do produto

Arquivo: `.ai/product/product.md`
Template: [product-template.md](../assets/product-template.md)

O orquestrador é o único que grava `product.md`, `decisions.md`, `lessons.md` e `events.ndjson` do produto. Subagents devolvem o bloco de [retorno](../../demand-flow/references/retorno.md).

## Estrutura

```text
.ai/product/
  product.md              # status, aprovações, próxima ação e Jornada
  events.ndjson           # registro de eventos, contrato em events.md
  decisions.md
  lessons.md
  GLOSSARY.md             # skill domain-modeling, criado no primeiro termo
  adr/NNNN-<slug>.md      # skill domain-modeling, criado no primeiro ADR
  discovery/
    brief.md              # prompt inicial do humano, como chegou
    interview.md          # rodadas da entrevista
  prd/prd.md
  prototype/
    brief.md              # orientação do humano para o protótipo, se houver
    index.html, styles.css, app.js, data.js
    screenshots/          # uma imagem por tela, gravada a cada rodada
    revisions.md
  system-design/system-design.md
  architecture/
    brief.md              # orientação técnica do humano, se houver
    architecture.md
    diagrams/             # quando o diagrama não couber em Mermaid dentro do documento
```

Os paths de glossário e ADR valem no lugar do padrão da skill domain-modeling (`GLOSSARY.md` e `docs/adr/` na raiz). Eles também ficam em `project.mdc`.

## Enum `status`

| Status | Fase | Quem age | Só sai quando |
|---|---|---|---|
| `discovery-interview` | Discovery | orquestrador no papel de `prd-analyst`, e humano | A fronteira da entrevista está vazia e o humano confirma o entendimento comum |
| `prd-draft` | Discovery | `prd-analyst` | `prd.md` está salvo |
| `awaiting-prd-approval` | Discovery | humano | Humano aprova o PRD ou pede ajuste |
| `prototype-draft` | Protótipo | `ux-designer` | Protótipo, screenshots e System Design salvos |
| `awaiting-prototype-approval` | Protótipo | humano | Humano aprova ou pede outra rodada |
| `architecture-draft` | Arquitetura | `solution-architect` | `architecture.md` e ADRs propostos salvos |
| `awaiting-architecture-approval` | Arquitetura | humano | Humano aprova ou pede ajuste |
| `tech-backlog-draft` | Arquitetura | `solution-architect` | US técnicas salvas e `project.mdc` atualizado |
| `awaiting-tech-backlog-approval` | Arquitetura | humano | Humano aprova o backlog técnico ou pede ajuste |
| `backlog-draft` | Backlog | `requirements-analyst` | US funcionais e `BACKLOG.md` salvos |
| `awaiting-backlog-approval` | Backlog | humano | Humano aprova o backlog e a prioridade, ou pede ajuste |
| `implementation` | Implementação | demand-flow, uma demanda por US | Todas as US do MVP em `done` e o humano encerra |
| `done` | Concluído | — | Humano reabre uma fase, como em SKILL.md, Revisar uma fase aprovada |
| `blocked` | Bloqueado | humano | Humano desbloqueia com uma instrução explícita |

Existir `prd.md`, protótipo ou `architecture.md` não significa aprovação. Sem registro na tabela de aprovações, a fase continua pendente.

## Retomada

1. Se `product.md` existir, continue do `status`. Não recomece a fase.
2. Sem `product.md`, mas com artefatos em `.ai/product/`: crie `product.md` no status de aprovação da última fase com artefato e pergunte. Não aprove sozinho.
3. Sem nada: comece em `discovery-interview`.
4. Na implementação, a etapa de cada US está no `demand.md` dela. `product.md` não repete esse detalhe.
5. Mensagem ambígua ("ok", "pode ser", "segue") não aprova. Repita a pergunta com as opções.

## Logs

`decisions.md` e `lessons.md` seguem o formato da [demand-flow](../../demand-flow/references/status.md#logs). A coluna `Etapa` recebe a fase do produto. Grave os dois ao fechar cada aprovação e em todo pedido de ajuste.

Decisão de produto que muda a demanda de uma US em andamento também entra no `decisions.md` da demanda.
