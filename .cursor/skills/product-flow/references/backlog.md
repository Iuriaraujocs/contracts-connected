# Backlog funcional

Agent: [requirements-analyst](../../../agents/requirements-analyst.md). Template da US: [user-story-template.md](../../us2spec/assets/user-story-template.md). Template do bug: [bug-template.md](../../us2spec/assets/bug-template.md). Índice: [backlog-index-template.md](../assets/backlog-index-template.md). Fonte: [sources.md](../../us2spec/references/sources.md).

Só começa com o backlog técnico aprovado.

## Insumos

- `prd/prd.md`: as funcionalidades do MVP e os IDs `F<NN>`
- o protótipo aprovado: as telas por id e as screenshots da versão aprovada
- `system-design/system-design.md`
- `architecture/architecture.md`, os ADRs aceitos e as US técnicas
- `GLOSSARY.md`

## O que o analista entrega

1. Uma US por fatia vertical de valor para o usuário, em `.ai/backlog/US<NNNN>-<slug>/US<NNNN>-<slug>.md`, pelo template de user story, `type: user-story`. O número continua a sequência das US técnicas e funcionais.
2. Narrativa Como / Quero / Para, no vocabulário do glossário.
3. Critérios de aceite em Gherkin (`Scenario`, `Given`, `When`, `Then`), com ID (`CA01`), cobrindo caminho feliz, borda e falha. Mensuráveis, sem "rápido" nem "intuitivo".
4. Regras de negócio da US e o que fica fora dela.
5. `refs`: a funcionalidade do PRD (`F<NN>`), a tela do protótipo (`prototype#/<tela>`) e a seção do System Design. A screenshot da tela aprovada é copiada para o diretório da US e entra em `attachments`.
6. `depends_on`: as US técnicas e funcionais de que ela depende.
7. Prioridade (`alta`, `média`, `baixa`) e a ordem no `BACKLOG.md`, com a justificativa: valor, risco, dependência.
8. `status: backlog`. Vira `ready` na aprovação.

Cobertura: cada funcionalidade do MVP no PRD tem ao menos uma US. O `BACKLOG.md` tem a matriz funcionalidade → US. Funcionalidade sem US é pergunta em aberto, não omissão.

US grande demais para uma demanda (mais de uma tela nova com fluxo próprio, ou mais de um contrato novo sem relação) é dividida. Spike ou dúvida técnica vira pergunta em aberto ou US técnica, não US funcional.

## Bug

Bug é correção de comportamento que o produto já deveria ter. Não é fatia nova de valor e não usa narrativa Como / Quero / Para.

1. Um bug por defeito, em `.ai/backlog/BUG<NNNN>-<slug>/BUG<NNNN>-<slug>.md`, pelo template de bug, `type: bug`, `status: backlog`. A sequência `BUG0001` é própria e não continua o número da US.
2. Sintoma, comportamento esperado e onde, no vocabulário do glossário. Critérios Gherkin do comportamento corrigido, com caminho feliz, borda e falha. Sem causa técnica e sem solução.
3. `refs`: a US de origem, a funcionalidade `F<NN>` e a tela `prototype#/<tela>`. `depends_on`: o que precisa estar entregue para o conserto valer.
4. `severity` (`baixa`, `média`, `alta`, `crítica`) descreve o impacto. `priority` só ordena o índice.
5. O `BACKLOG.md` lista o bug na mesma ordem de execução, com tipo `bug`. A matriz de cobertura do PRD não ganha linha nova: a seção de correções aponta bug → US e funcionalidade já cobertas.
6. Capacidade que o PRD e o protótipo não têm continua user story, mesmo quando o humano a pede junto com bugs.

Na implementação, bug e US nova entram com `status: backlog` até o humano aprovar. Aprovar não reabre a fase de backlog do produto: o orquestrador passa cada item aprovado para `ready` e o produto segue em `implementation`. Item aprovado não bloqueia o encerramento do MVP se não fizer parte da cobertura `F<NN>`.

## Aprovação

`awaiting-backlog-approval`. Mostre o `BACKLOG.md` ordenado, a matriz de cobertura e as perguntas em aberto. O humano pode reordenar, cortar, dividir ou juntar US.

No sim, o orquestrador muda o `status` de cada US aprovada para `ready`, no frontmatter e no `BACKLOG.md`, e o produto vai para `implementation`.

## Quem altera a US depois

| O quê | Quem | Quando |
|---|---|---|
| Conteúdo da US ou do bug | `requirements-analyst` ou `solution-architect` (só US técnica), por pedido do humano | Revisão de backlog. Item em andamento segue a volta pela spec da demand-flow |
| `status` no frontmatter e no `BACKLOG.md` | orquestrador da demand-flow, e o `delivery-engineer` para `done` | A cada mudança de etapa, como em [status da demanda](../../demand-flow/references/status.md#status-da-us-no-backlog) |
| Ordem e prioridade no `BACKLOG.md` | humano, ou o orquestrador por pedido dele | A qualquer momento |
| Nova US ou novo bug | `requirements-analyst`, por pedido do humano | A qualquer momento, com aprovação |
