# Retorno do subagent

Quem fala com o usuário é o orquestrador: a skill `product-flow` nas fases de produto, e a skill `demand-flow` na implementação de cada US. O subagent não pede aprovação e não inicia a etapa seguinte.

Termine a resposta com este bloco, preenchido. Listas vazias ficam `- nenhuma`.

```markdown
## Retorno

- model: <slug do modelo que executou esta etapa>
- tempo_ativo: <duração>
- status_sugerido: <enum de demand-flow/references/status.md, ou de product-flow/references/status.md nas fases de produto>
- resumo: |
    <3 a 6 linhas: o que foi feito e o que o humano precisa decidir>
- artefatos:
  - <path relativo ao workspace>: <o que mudou>
- perguntas:
  - bloqueante: <sim|não> — <texto>
- decisoes:
  - <o que foi decidido> | <por quê> | <alternativa rejeitada>
- licoes:
  - <o que aconteceu> | <o que fazer na próxima vez>
- bloqueios:
  - <fato que impede seguir; vazio se nenhum>
- veredito: <aceito|rejeitado|bloqueado|n/a>
- rota: <spec|dev|humano|n/a>
- criterios:
  - <id do requisito> | <passou|falhou|bloqueado> | <evidência ou motivo>
- git:
  - <repo> | <branch> | <worktree ou checkout> | <hashes curtos ou "sem commit">
```

Regras:

- `model` é o slug do modelo desta execução, o mesmo que o orquestrador passou no prompt. Não invente outro. Sem o slug no prompt, escreva `desconhecido`.
- `tempo_ativo` é o tempo de trabalho desta execução, do início da etapa até o bloco Retorno. Formato: `<N>m <N>s` (ex.: `4m 12s`; abaixo de um minuto, só segundos: `45s`). Não conta espera humana nem tempo antes de você ler o prompt da delegação. Se o prompt trouxer `inicio_etapa` em ISO 8601 com offset, calcule a diferença até o instante do retorno. Sem `inicio_etapa`, estime com honestidade a partir do que você fez na etapa; se não der, escreva `desconhecido`.
- `veredito`, `rota` e `criterios` são obrigatórios para o QA. O `delivery-engineer` no acompanhamento usa `veredito` e `rota` para o estado do PR. Os demais subagents usam `n/a` e `- nenhuma`.
- Decisão sem alternativa rejeitada não entra. Preferência vaga não é decisão.
- Lição é um fato reutilizável. "Tarefa concluída" não é lição.
- Não inclua segredo, token, senha ou dado pessoal real.
