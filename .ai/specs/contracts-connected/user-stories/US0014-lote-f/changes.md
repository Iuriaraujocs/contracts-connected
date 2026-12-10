## 2026-12-10 — desenvolvimento

- O que mudou:
  - Estendido `useTemplateDraft` com `DraftSuggestion` (`s-${i}`), `FieldDecision`, `reviewIndex`, `reviewNote` e helpers `recordDecision`, `goPrevField`, `goToSuggestion`, `currentSuggestion` (sem persistência; removido stub `setDecisions`).
  - Módulos puros em `lib/review/` (normalização de snippet, navegação, validação incerta, merge de campos, `decorate-snippets` com marcas `<button class="mark">`).
  - Composable `useSuperDocView` extraído; `DocumentPreview` e `ReviewDocument` reutilizam mount SuperDoc.
  - Tokens CSS (`--color-pending-line`, `--color-variable-line`, `--color-fixed-line`, `--panel-width`) e `review-marks.css`; workspace de revisão.
  - Componentes `components/review/*`, `TextArea`, `TemplateReviewView` + `ReviewPanel` conforme design-spec; rota real em `router.ts` com guardas RF07/RF11.
  - Suíte Vitest: draft, lib/review, componentes de revisão, `TemplateReviewView`, `router.spec` (incl. RF09).
- Por quê:
  - Entregar US 0014 Lote F (F03): um blank por vez com sim/não, marcas no SuperDoc por `snippet`, avanço automático ao resumo, sem API nova.
- Arquivos:
  - `src/frontend/src/drafts/useTemplateDraft.ts`, `useTemplateDraft.spec.ts`
  - `src/frontend/src/lib/review/*`
  - `src/frontend/src/composables/useSuperDocView.ts`
  - `src/frontend/src/components/DocumentPreview.vue`, `TextArea.vue`, `components/review/*`
  - `src/frontend/src/views/TemplateReviewView.vue`, `TemplateReviewView.spec.ts`
  - `src/frontend/src/router.ts`, `router.spec.ts`
  - `src/frontend/src/styles/tokens.css`, `review-marks.css`, `main.ts`

### Verificação

| Comando | Resultado |
|---|---|
| `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` | **Não executado** — Docker Desktop indisponível no host (`Docker Desktop is unable to start`). |
| `npx vitest run src/frontend` (host) | **43 passed** (suíte frontend US 0014 + regressão Lote E no cliente). |
| `npm test` (host, monorepo) | Backend com `better-sqlite3` falha no Windows host (binário Linux do container); não substitui gate Docker. |
| `docker compose run --rm app npm run lint` / `build` | Não executado (mesmo bloqueio Docker). |

### Roteiro manual QA (`http://localhost:8080`, após `docker compose up -d`)

1. Demo + `docs/subcontract-palmetto-drywall.docx` → analysis → review: `Blank 1 of M`, marcas no documento, sim/não avançam; comparar com `.ai/specs/contracts-connected/user-stories/US0014-lote-f/prototypes/us0014-review.png`.
2. Incerta: editar nome/descrição; **Yes** com vazio → alerta; **No** com campos vazios → defaults da sugestão (P2).
3. `Previous blank` e clique em marca → RF06.
4. Último blank → `#/templates/new/summary` sem botão extra (RF03).
5. `standIn` → callout de amostra (RF08).
6. `phase failed` → não entra em review (RF07).
7. Trocar provider em review → sem `fetch` em `/templates/analyze` (RF09).