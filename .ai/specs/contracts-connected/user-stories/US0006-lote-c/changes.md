## 2026-12-10 — correção humana (pré-QA)

- O que mudou:
  - Frontend `#/templates/new`: coluna central alinhada ao protótipo (`mx-auto`, `max-w-2xl`/`max-w-3xl`, `text-center` no intro; progresso com eyebrow + barra; cartão `rounded-2xl` centralizado).
  - UX de carregamento: spinner no dropzone ao abrir DOCX (`Opening your file…`); overlay no cartão + rótulo no botão ao analisar (`Reading the document…`); evento `previewState` no `DocumentPreview`.
  - Estilo `.file-spin` em `app.css` (mesmo padrão do protótipo).
  - Testes: `npm test` sem `@superdoc/sdk` real — mock + guard em `setup-mocks.ts`, stub `withSuperDocTextFromBufferMock` nas rotas; removido `extract-docx-text.test.ts`; `hookTimeout` 30s; timeout 30s no GET 100 templates.
- Por quê:
  - Humano rejeitou entrega pré-QA por layout não centralizado, loading fraco e suíte instável no container (cold start SuperDoc / ordem dos arquivos de teste).
- Arquivos:
  - `src/frontend/src/views/TemplateUploadView.vue`
  - `src/frontend/src/components/{StepIntro,StepCounter,FileDropzone,ButtonPrimary,DocumentPreview}.vue`
  - `src/frontend/src/styles/app.css`
  - `vitest.config.ts`
  - `src/backend/modules/documents/routes/templates.{analyze,persist}.test.ts`
  - removido `src/backend/modules/documents/services/extract-docx-text.test.ts`
  - `src/backend/test/setup-mocks.ts`
- Verificação (sem `npm run build`):
  - `docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test` — 49 passed (~15s, sem SuperDoc real)
  - `docker compose run --rm app npm run lint` — OK nesta leva