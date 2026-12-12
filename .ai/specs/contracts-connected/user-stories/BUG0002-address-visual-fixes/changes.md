## 2026-12-12 — desenvolvimento

- O que mudou:
  - BUG0002: `createWebHistory()` com os 8 paths sem `/new` (`/` → `/templates`), nomes de rota mantidos, catch-all `not-found` e guard comparando `/contracts`; nova página 404 simples no padrão do stub existente, voltando para `templates-new`; gate de navegação no Express antes dos routers (`GET` + `Accept: text/html`, fora `/health`): dev → proxy Vite existente, produção → `sendFile(indexPath)`; API intacta. `router.spec.ts` atualizado para os paths novos, com casos novos para rota desconhecida e URL antiga (`/templates/new`) caindo em `not-found`.
  - BUG0003: `overflow-wrap: anywhere` no `h2` do título do `ReviewPanel.vue` — o id longo quebra dentro do card, sem truncar nem rotular.
  - BUG0004: fileira de ações do `TemplateChoiceCard.vue` à direita (`justify-end`, `flex-nowrap`), "Choose" com largura natural na mesma fileira (`w-auto! sm:w-auto! shrink-0`, sem `flex-1`) e "Remove" como botão sólido inline.
  - BUG0005: `SummaryCounters.vue` com as três faixas `bg-[var(--color-primary-soft)]` (rótulo à esquerda, número à direita) e a frase exata "Additional blanks are included in the blanks that change." sempre visível abaixo, sem hint condicional; `ButtonSecondary.vue` no padrão do protótipo (`bg-navy`, texto branco).
  - BUG0006: `TemplateReadyView.vue` sem o "✓" em texto — entra o novo `IconCheck.vue` (SVG `currentColor` no padrão dos ícones existentes) dentro do círculo; parágrafo centrado vira a faixa manila com título·categoria à esquerda (sem categoria, sem " · ") e pill "Saved" à direita.
  - Ajuste do teste manual (BUG0005): `goReviewAgain()` volta ao primeiro blank (`reviewIndex: 0`, "Blank 1 of N") em vez do último; teste novo em `useTemplateDraft.spec.ts` cobre a volta ao índice 0.
  - Ajuste do teste manual (BUG0004): "Remove" em vermelho vivo estilo Bootstrap 4 danger (`#dc3545`, hover `#c82333`, texto branco) no lugar do `bg-[var(--color-danger)]` da spec; "Choose" vence o `w-full sm:w-full` da raiz do `ButtonPrimary` com utilities important e a fileira perde o `flex-wrap`, para nada quebrar para baixo.
  - Nenhum build executado neste ciclo (mode dev apenas, por instrução do humano); o `dist/` parcial do build interrompido antes dessa instrução foi removido.
- Por quê: endereços visíveis sem `#` e sem `/new` abrindo a mesma tela (inclusive no refresh direto, via gate de navegação), página 404 para endereço desconhecido e os ajustes visuais pedidos nos cinco bugs do backlog; os dois ajustes finais vêm do teste manual do humano e prevalecem sobre a spec onde conflitam (cor do "Remove" e retorno do "Review again" ao primeiro blank).
- Arquivos:
  - `src/frontend/src/router.ts`
  - `src/frontend/src/router.spec.ts`
  - `src/frontend/src/views/NotFoundView.vue` (novo)
  - `src/backend/app.ts`
  - `src/frontend/src/components/review/ReviewPanel.vue`
  - `src/frontend/src/components/contracts/TemplateChoiceCard.vue`
  - `src/frontend/src/components/summary/SummaryCounters.vue`
  - `src/frontend/src/components/ButtonSecondary.vue`
  - `src/frontend/src/drafts/useTemplateDraft.ts`
  - `src/frontend/src/drafts/useTemplateDraft.spec.ts`
  - `src/frontend/src/views/TemplateReadyView.vue`
  - `src/frontend/src/components/icons/IconCheck.vue` (novo)

## 2026-12-12 — desenvolvimento / ajustes do teste manual rodada 2

- O que mudou:
  - BUG0004: `TemplateChoiceCard.vue` vira uma fileira só — ícone e título/meta (`min-w-0 flex-1`) à esquerda e a fileira de ações (`flex shrink-0 flex-nowrap items-center justify-end gap-3`, ordem Remove → Choose) na mesma linha, à direita, sem div de ações abaixo. Remove sólido `#dc3545` (hover `#c82333`) e Choose `w-auto! sm:w-auto! shrink-0` mantidos, com alturas iguais.
  - BUG0004: "Remove" abre confirmação em vez de apagar direto. Novo `RemoveTemplateModal.vue` (espelha `LeaveGenerationModal.vue`, reusando `Modal.vue`, `labelled-by` no título "Remove this template?", texto nomeando o template, Cancel em `ButtonSecondary` navy e Remove sólido `#dc3545`/`#c82333` — não `ButtonPrimary`). Em `ContractsChooseView.vue`, o clique guarda `pendingRemove`; só o confirmar chama a exclusão existente (`deleteTemplate`, atualização da lista e tratamento `not_found`/outros erros como antes, via Callout); Cancelar, Esc e clique no fundo apenas fecham. Guarda `removeConfirming` contra duplo clique no confirmar.
  - BUG0004/spinner: `ButtonPrimary.vue` força a altura do `.file-spin` à linha do texto com `h-4!` (utility important), sem tocar o `.file-spin` global de 28px (`AnalysisWait`/`FileDropzone`/`ReviewDocument` dependem dele) — a altura do botão fica idêntica com e sem loading, igual à do "Remove" na fileira.
  - Ajuste de alturas nos modais (pedido do humano): no `RemoveTemplateModal.vue`, o Cancel (`ButtonSecondary`, `mt-3` na raiz) ganha `mt-0!` para igualar a altura do Remove sólido; no `AdditionalBlankDialog.vue`, o "Add blank" (`ButtonPrimary`, `mt-5` na raiz) ganha `mt-0!` e o Cancel avulso ganha `inline-flex items-center justify-center` — sem mexer na raiz dos componentes compartilhados.
  - Testes: `ContractsChooseView.spec.ts` ganha três casos — abrir o modal não chama `deleteTemplate`; Cancelar fecha sem chamar; confirmar chama `deleteTemplate` uma vez com o id e o item sai da lista (spy em `templatesApi`, como os testes atuais).
  - Ajuste do Remove (loading e sucesso): enquanto `removeConfirming`, o confirmar do `RemoveTemplateModal.vue` mostra spinner (`.file-spin` com `h-4!`, mesmo padrão do `ButtonPrimary`), texto "Removing…", `aria-busy` e desabilitado, e o Cancel também fica desabilitado. Ao excluir com sucesso, `ContractsChooseView.vue` mostra `Template "<título>" removed.` num `Callout variant="success" role="status"` junto ao de erro (limpo ao abrir novo Remove, ao escolher template e ao carregar a lista; erros continuam no warning, sem sucesso). Testes novos: estado "Removing…" com spinner antes de resolver a promise adiada e mensagem de sucesso ao resolver.
  - Ajuste do vermelho do Remove (token): `--color-danger` vira `#dc3545` e ganha `--color-danger-hover: #c82333` nos tokens (registrado no System Design); card e modal passam a usar `bg-[var(--color-danger)] hover:bg-[var(--color-danger-hover)]`, sem hex hardcoded em componente. Outros usos do token (ex.: outline das marcas) acompanham o novo padrão.
- Por quê: o teste manual da rodada 2 pediu os botões na mesma linha do conteúdo do card, uma confirmação antes de apagar um template (hoje a exclusão era imediata ao clique) e altura estável do "Choose" durante o loading.
- Arquivos:
  - `src/frontend/src/components/contracts/TemplateChoiceCard.vue`
  - `src/frontend/src/components/contracts/RemoveTemplateModal.vue` (novo)
  - `src/frontend/src/views/ContractsChooseView.vue`
  - `src/frontend/src/views/ContractsChooseView.spec.ts`
  - `src/frontend/src/components/ButtonPrimary.vue`
  - `src/frontend/src/components/summary/AdditionalBlankDialog.vue` (ajuste de alturas)
  - `src/frontend/src/styles/tokens.css` (ajuste do Remove: `--color-danger`/`--color-danger-hover`)
  - `.ai/product/system-design/system-design.md` (tokens `--color-danger`/`--color-danger-hover`)
