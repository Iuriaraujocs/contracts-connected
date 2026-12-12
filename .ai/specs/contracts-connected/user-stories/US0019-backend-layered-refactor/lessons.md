# Lições

## 2026-12-10 — spec

- Fato: O CA14 chama a sugestão de multipart, e o cliente envia JSON `{ snippet, provider }`.
- Próxima vez: Quando o cenário diz “corpos que o cliente já envia”, conferir o `fetch` antes de tratar a palavra do content-type como contrato.
- Evidência: `.ai/specs/contracts-connected/user-stories/US0019-backend-layered-refactor/spec.md`, decisão D2.

## 2026-12-11 — desenvolvimento

- Fato: O build do monorepo via Compose pode morrer com `unexpected EOF` e deixar o engine do Docker Desktop respondendo 500.
- Próxima vez: Conferir `docker compose ps` antes do bloco final de lint, build e SuperDoc.
- Evidência: retorno do developer da US 0019, 2026-12-11.

## 2026-12-12 — desenvolvimento

- Fato: O Vitest da suíte SuperDoc, com config na raiz e script no workspace backend, usa cwd `src/backend` e não acha o teste.
- Próxima vez: Fixar `root` no config SuperDoc antes de fechar o T9.
- Evidência: `vitest.superdoc.config.ts` e o retorno do developer em 2026-12-12.

- Fato: O lint da raiz para no frontend antes do Prettier, mesmo quando a branch só mexe no backend.
- Próxima vez: Registrar o bloqueio herdado no T9 e não tratar como falha nova da US.
- Evidência: ESLint em `Modal.vue`, `MoneyField.vue` e `SummaryDocument.vue`; `git diff origin/main -- src/frontend` vazio.

## 2026-12-12 — delivery

- Fato: Em PowerShell com `$ErrorActionPreference = Stop`, `git add -u` com pathspec inexistente aborta o script.
- Próxima vez: Testar se o path existe antes do `-u`, ou tratar o erro sem parar o script.
- Evidência: retorno do delivery-engineer da US 0019, 2026-12-12.
