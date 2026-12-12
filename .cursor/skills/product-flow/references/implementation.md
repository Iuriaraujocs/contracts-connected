# Implementação

Com o backlog aprovado, o produto fica em `implementation`. Cada US é uma demanda da skill [demand-flow](../../demand-flow/SKILL.md): spec, plano, desenvolvimento, QA, pull request e merge, com os gates dela.

## Próxima US

Em `/product-flow next`, ou depois do sim ao backlog e de cada merge:

1. Leia o `BACKLOG.md` e o frontmatter de cada item.
2. Candidatas: `status: ready`, com todas as dependências de `depends_on` em `done`. US técnicas antes das funcionais que dependem delas. Bug entra na mesma regra, na ordem do índice.
3. Sugira a primeira candidata na ordem do `BACKLOG.md`, e mostre as duas seguintes.
4. Pergunte qual iniciar, uma opção por candidata e Ainda não. Grave `us.selected` quando o humano escolher.
5. No turno seguinte, siga a demand-flow com o ID escolhido.

Uma demanda por vez é o padrão. O humano pode abrir outra em paralelo, desde que não dependa da que está aberta. Avise se as duas tocarem os mesmos arquivos do plano.

## Contexto que toda demanda recebe

O `spec-analyst` e os desenvolvedores leem, além da US: o PRD, o System Design, o protótipo aprovado, `architecture.md`, os ADRs aceitos e o glossário, nos paths de `project.mdc`. A demand-flow manda esses paths no prompt.

## Fim do MVP

Quando todas as US do MVP estiverem em `done`, faça a pergunta de encerramento de SKILL.md. Melhorias futuras do PRD não entram sozinhas: viram nova discovery ou nova US só por pedido do humano.
