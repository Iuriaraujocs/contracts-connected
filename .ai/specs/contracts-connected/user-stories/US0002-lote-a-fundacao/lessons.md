# Lições

## 2026-12-10 — desenvolvimento

- Fato: O humano pediu checkout principal em vez de worktree no Lote A.
- Próxima vez: Com `main` ou branch da demanda no workspace raiz limpo o suficiente, preferir branch direta; worktree só se o checkout estiver sujo com outra demanda.
- Evidência: `demand.md` `dev_checkout: main`; branch `feature/lote-a-fundacao` na raiz.

## 2026-12-10 — desenvolvimento

- Fato: `docker compose run app` usa imagem já buildada, não o working tree do host.
- Próxima vez: Após mudanças de código, `docker compose build app` antes de `lint`/`test` no container.
- Evidência: retorno do developer, T9 do plano.