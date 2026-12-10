## Summary
- Monorepo npm (workspaces `src/frontend`, `src/backend`)
- Um Express em `0.0.0.0:8080`: `GET /health`, estático Vue placeholder, routers stub `documents` e `ai`
- Docker Compose: build fechado, só porta 8080, healthcheck, volume `document-data`
- ADR 0007: sem portas 3001/3002

## Spec
- Solução 1: imagem com build fechado e estático servido pelo mesmo processo
- `.ai/specs/contracts-connected/user-stories/US0001-scaffold-monorepo-container/`

## Test plan
- [x] `docker compose build` / `docker compose up -d` — container healthy
- [x] `GET http://localhost:8080/health` → 200 (`documents` e `ai` montados)
- [x] Apenas 8080 publicada
- [x] `docker compose run --rm app npm run build`
- QA formal dispensado nesta US (registrado em `demand.md`)

Commit: `d9be5c2`