# Decisions — US0020

| Data | Etapa | Decisão | Por quê | Alternativa rejeitada |
|---|---|---|---|---|
| 2026-12-12 | abertura | Abrir a US0020 mesmo com BUG0002 em `ready` | O humano aprovou expressamente; destino `/templates` é premissa e a navegação é por nome de rota | Aguardar o BUG0002 concluir |
| 2026-12-12 | spec | Solução 1 (única): página de sucesso mínima no cliente, irmã de fill/review | Complexity simples; reusa download/sessão/guardas da US0018 e o padrão de timer existente | Path fixo `/templates` agora, que quebraria no hash atual e anteciparia o BUG0002 |
| 2026-12-12 | spec | Sem design-spec.md/prototypes | Não há screenshot aprovada nem tela no protótipo; o visual é frase + contador | Inventar protótipo para justificar o arquivo |
| 2026-12-12 | spec | Rota de sucesso `contracts-success` em `/contracts/success`, fora de `/contracts/new`, mas no conjunto do fluxo de geração (sessão/guarda) | Pedido do humano no turno de aprovação; a rota já nasce no formato do BUG0002 | `contracts-new-success` sob `/contracts/new/success` |
| 2026-12-12 | desenvolvimento | Não executar lint, testes nem build; testes escritos sem rodar | Instrução explícita do humano: "apenas em worktree, não rode lint e tests, não gere build" | Rodar lint/teste no fechamento da T3, como dizia o plano |
| 2026-12-12 | correção teste manual | Suprimir o Callout de `downloaded` com flag local `navigatingToSuccess` e aguardar o push | Evita a pintura intermediária no topo da conferência (layout shift/scroll anchoring) sem tocar router/viewer | `scrollBehavior` global ou mexer no `GenerationReviewViewer` |
| 2026-12-12 | correção teste manual | Sucesso no padrão de `templates/ready` (finish-column, StepCounter Done 3/3, check, título), frase exata em parágrafo, zero controles | Feedback do humano: página simples demais; RF02/testes mantidos | Copiar botões/links do ready |
