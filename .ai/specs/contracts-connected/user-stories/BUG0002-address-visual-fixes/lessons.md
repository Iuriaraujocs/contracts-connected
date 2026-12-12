# Lições

## 2026-12-12 — spec

- Fato: Paths de página `/templates*` e `/contracts*` colidem com os mounts da API no mesmo Express (ADR 0007); trocar hash history por web history sem tratar isso quebra just-refresh.
- Próxima vez: Antes de trocar o modo de histórico, conferir a colisão entre paths de página e paths de API no serving atual (dev via proxy e prod via estático).
- Evidência: `src/backend/app.ts` monta routers antes do estático/proxy; `src/backend/modules/documents/index.ts` monta em `/templates` com `GET /` e `GET /:templateId`.

## 2026-12-12 — desenvolvimento

- Fato: O `w-full sm:w-full` da raiz do `ButtonPrimary` vence o `w-auto` do consumidor e joga o botão para a linha de baixo ocupando tudo; componentes com width total na raiz escondem esse contrato de quem consome.
- Próxima vez: Para largura natural em consumidor, usar utilities important (`w-auto! sm:w-auto!`) na mesma fileira com `shrink-0` e sem `flex-wrap`; conferir as classes-base do componente antes de assumir que o override do consumidor vence.
- Evidência: `src/frontend/src/components/contracts/TemplateChoiceCard.vue`, `src/frontend/src/components/ButtonPrimary.vue`.

## 2026-12-12 — desenvolvimento (rodada 2)

- Fato: A regra global `.file-spin` (`height: 28px`, sem layer em `app.css`) vence a utility `h-4` do Tailwind em layer mesmo com especificidade igual — o spinner esticava o botão só no loading.
- Próxima vez: Para forçar altura sobre CSS global não-layered, usar utility important (`h-4!`), sem alterar o global que outros componentes usam.
- Evidência: `src/frontend/src/components/ButtonPrimary.vue`, `src/frontend/src/styles/app.css`.

## 2026-12-12 — delivery

- Fato: Arquivo que aparece em duas entradas do `changes.md` (ex.: `TemplateChoiceCard.vue`) inviabiliza split limpo por staging parcial interativo.
- Próxima vez: Particionar os commits por arquivo, deixando o estado final do arquivo sobreposto na entrada que o supersede.
- Evidência: commits `8459eb6` e `07fffa3` (PR #14).

## 2026-12-12 — acompanhamento (merge)

- Fato: O `base.sha` de um PR mergeado é o SHA pré-merge da base, não o merge commit; o merge commit aparece no topo de `main`.
- Próxima vez: Citar o merge commit a partir do topo da branch de integração, não do `base.sha` do PR.
- Evidência: PR #14, merge commit `308229f` em `main`.
