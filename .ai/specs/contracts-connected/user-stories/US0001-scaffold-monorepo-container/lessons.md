# Lições

## 2026-12-10 — spec

- Fato: Com o container único já fechado no ADR 0006, a escolha que ainda pede aprovação é o empacotamento da imagem, não um segundo modelo de processo.
- Próxima vez: quando o ADR já fixar o processo, a spec compara só o que continua em aberto.
- Evidência: `.ai/specs/contracts-connected/user-stories/US0001-scaffold-monorepo-container/spec.md`

## 2026-12-10 — plano

- Fato: No Debian de `node:22-bookworm`, `npm start` só entrega SIGTERM ao processo da aplicação se o script fizer `exec` do `node`.
- Próxima vez: US que sobe processo por npm prova `docker compose stop` com código 0.
- Evidência: `.ai/specs/contracts-connected/user-stories/US0001-scaffold-monorepo-container/plan.md`

## 2026-12-10 — desenvolvimento

- Fato: Com `main` suja em artefatos `.ai/`, o código da demanda deve ir para worktree dedicado na branch da US.
- Próxima vez: Antes de `developer`, confirmar checkout limpo ou criar worktree conforme `git.md`.
- Evidência: `.worktrees/US0001-scaffold-monorepo-container/`, retorno do `developer` na US 0001.

## 2026-12-10 — delivery

- Fato: PAT sem escopo de pull request retorna 403 na API REST; `gh` pode não estar no PATH do host Windows.
- Próxima vez: Confirmar escopo `pull_requests:write` no token do MCP ou usar Submit no formulário GitHub MCP.
- Evidência: retorno do `delivery-engineer` na US 0001, `delivery/pr.md`.
