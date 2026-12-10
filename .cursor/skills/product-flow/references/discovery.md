# Discovery e PRD

Agent: [prd-analyst](../../../agents/prd-analyst.md). Método da entrevista: skill [grill-with-docs](../../grill-with-docs/SKILL.md), que carrega [grilling](../../grilling/SKILL.md) e [domain-modeling](../../domain-modeling/SKILL.md). Template: [prd-template.md](../assets/prd-template.md).

## Início

1. Grave o prompt inicial do humano em `.ai/product/discovery/brief.md`, como chegou. Não reescreva esse arquivo depois. Se o prompt chegar em partes, acrescente com data.
2. Crie `product.md` pelo template, com `status: discovery-interview`, e grave o evento.
3. Leia `.ai/references/`, se houver material, e o código existente, se houver. Fato que se descobre lendo não vira pergunta ao humano.

## Entrevista

Você conduz, no papel do `prd-analyst`. Não delegue: o subagent não conversa com o humano. Use um subagent só para levantar fato (ler referência, procurar no código), como a skill grilling manda.

Siga a skill grilling: árvore de decisões, rodadas com a fronteira inteira, uma recomendação por pergunta, espera pela resposta. A skill domain-modeling grava termo resolvido em `GLOSSARY.md` e propõe ADR só quando as três condições dela valerem, nos paths de `project.mdc`.

A entrevista precisa cobrir o que o [template do PRD](../assets/prd-template.md) pede. A ordem é a da árvore, não a do template:

- problema, público e personas, contexto de uso
- objetivo do produto e métrica de sucesso do MVP
- funcionalidades do MVP, com a justificativa de cada uma
- o que fica fora do MVP e o que vira melhoria futura
- jornadas principais e regras de negócio
- restrições: prazo, orçamento, integração obrigatória, dado sensível, conformidade
- requisitos não funcionais que o humano já sabe (volume, latência, idioma, acessibilidade)
- preferências técnicas e visuais, se o humano já tiver. Elas não são decididas aqui: viram insumo do protótipo e da arquitetura

Formato da rodada: o da skill grilling, no chat. Quando a pergunta tiver opções fechadas, use também a ferramenta de pergunta clicável, uma pergunta por item da fronteira, com a recomendação como primeira opção e `(Recomendado)` no rótulo. Pergunta aberta fica só no chat.

Depois de cada rodada respondida, acrescente em `.ai/product/discovery/interview.md`:

```markdown
## Rodada N — YYYY-MM-DD HH:mm

| # | Pergunta | Recomendação | Resposta do humano |
|---|---|---|---|

- Fatos levantados sem perguntar:
- Termos resolvidos no glossário:
- ADR proposto:
```

Grave `interview.round` a cada rodada. Não reescreva rodada antiga: correção de resposta entra na rodada seguinte.

A entrevista termina quando a fronteira estiver vazia. Pergunte se há entendimento comum. Só o sim explícito leva a `prd-draft`.

## PRD

Delegue ao `prd-analyst` a escrita de `.ai/product/prd/prd.md` pelo template. Mande no prompt os paths de `brief.md`, `interview.md`, `GLOSSARY.md`, ADRs e `.ai/references/`.

O PRD é completo: todas as funcionalidades do MVP, a justificativa de cada uma, o que fica fora do escopo, as melhorias futuras, regras, restrições, riscos e perguntas em aberto. Cada funcionalidade tem um ID (`F01`, `F02`) que o protótipo, a arquitetura e o backlog citam.

Status `awaiting-prd-approval`. Mostre um resumo no chat: funcionalidades do MVP, fora do escopo e perguntas em aberto. A pergunta é a de SKILL.md, Aprovações.

## Ajuste

Ajuste pequeno, de texto ou de escopo já discutido: volta ao `prd-analyst`. Ajuste que abre decisão nova: volte a `discovery-interview` com uma rodada só sobre ela, depois o `prd-analyst` reescreve.

Depois da aprovação, o `prd.md` recebe `status: reviewed` no frontmatter e uma linha no histórico de revisões.
