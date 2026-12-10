# Pull request — US 0001

## Status

Aberto via API REST em 2026-12-10.

## Metadados

| Campo | Valor |
|---|---|
| Repositório | `Iuriaraujocs/contracts-connected` |
| Base | `main` |
| Head | `feature/0001-scaffold-monorepo-container` |
| Commit | `d9be5c20e27206e2500958f591de75c9ae4657e5` |
| Título | US 0001: Scaffold do monorepo e container único |

## Corpo

## Summary
Monorepo npm com workspaces `src/frontend` e `src/backend`, um processo Express na porta 8080 servindo o build do Vue e health com módulos `documents` e `ai` montados no mesmo processo (Solução 1 / ADR 0007). Imagem com build fechado, Compose com volume `document-data` e healthcheck.

## Spec
- Solução: Solução 1: Imagem com build fechado e estático servido pelo mesmo processo
- Entrega: `spec.md` e `plan.md` da raiz da US

## Test plan
- [x] Comandos reexecutados no delivery: `docker compose build`, `docker compose up -d`, `GET /health`, `docker compose run --rm app npm run build` — todos OK
- [x] QA dispensado em `demand.md`
- [x] Critérios de aceitação CA01–CA05 validados no delivery

## Riscos
nenhum além do escopo da US

## URL

https://github.com/Iuriaraujocs/contracts-connected/pull/1