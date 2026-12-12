---
status: draft
us: BUG0002
us_ids: ["BUG0002", "BUG0003", "BUG0004", "BUG0005", "BUG0006"]
project: contracts-connected
---

# Spec: Endereço sem `#` e sem `/new` + ajustes visuais (revisão, listagem, resumo, template pronto)

> **BUG0002–BUG0006** · Projeto: `contracts-connected` · Fontes:
> [BUG0002](../../../../backlog/BUG0002-endereco-sem-hash-e-sem-new/BUG0002-endereco-sem-hash-e-sem-new.md),
> [BUG0003](../../../../backlog/BUG0003-id-longo-estoura-card/BUG0003-id-longo-estoura-card.md),
> [BUG0004](../../../../backlog/BUG0004-listagem-template-acoes-na-linha/BUG0004-listagem-template-acoes-na-linha.md),
> [BUG0005](../../../../backlog/BUG0005-resumo-contador-review-again/BUG0005-resumo-contador-review-again.md),
> [BUG0006](../../../../backlog/BUG0006-template-pronto-marca-sucesso/BUG0006-template-pronto-marca-sucesso.md)

Não é user story: os cinco sintomas, critérios e fora-de-escopo permanecem os do backlog. Spec conjunta e simplificada por orientação do humano: solução única por bug, sem `plan.md`, sem `design-spec.md` e sem cópia de `prototypes/` neste ciclo (os bugs já trazem tokens e critérios; nenhuma screenshot aprovada existe). O diretório usa o primeiro ID, BUG0002, como âncora.

## Restrição de processo

Texto do humano, como chegou:

```
"simplifique a o desenvolvimento — spec conjunta e simplificada focada nos arquivos a serem alterados e seus porques, sem plano, desenvolvimento objetivo e rapido apenas com o contexto da spec, testes de lint e testes com vite e afins apenas no final do ciclo de desenvolvimento, qa avalia sintaxe apenas, espera teste manual por mim, roda lint e tests apenas nos arquivos afetados, delivery apenas commita, push, abre PR tudo em ingles, atualiza docs necessarias"
```

Leitura operacional: desenvolvimento objetivo só com esta spec; lint, testes e build só no fim do ciclo e escopados aos arquivos afetados; QA avalia sintaxe; aceite é o teste manual do humano; delivery só commita, push, abre PR em inglês e atualiza a documentação necessária.

## Referências

- PRD: [F03](../../../../product/prd/prd.md#f03--validar-uma-sugestão-por-vez-com-sim-ou-não), [F04](../../../../product/prd/prd.md#f04--resumir-a-revisão-marcar-campo-adicional-e-confirmar-o-template), [F05](../../../../product/prd/prd.md#f05--manter-e-remover-o-template-confirmado), [F06](../../../../product/prd/prd.md#f06--escolher-o-template-em-card-e-preencher-os-merge-fields-juntos)
- System Design: [componentes](../../../../product/system-design/system-design.md#componentes), [mapa de telas](../../../../product/system-design/system-design.md#mapa-de-telas)
- Arquitetura/ADR: [0007 — um Express](../../../../product/adr/0007-um-express.md) (cliente e API no mesmo Express na 8080)
- Glossário: Template, Sugestão, Campo adicional

---

## BUG0002 — Endereço visível sem `/new` e sem `#`

Sintoma: o browser mostra `#/templates/new/...` e `#/contracts/new/...` (`createWebHashHistory` em `src/frontend/src/router.ts`). Esperado: endereço visível vira path limpo — `/templates`, `/templates/analysis`, `/templates/review`, `/templates/summary`, `/templates/ready`, `/contracts`, `/contracts/fill`, `/contracts/review` — abrindo a mesma tela; entrada `/` mostra `/templates`; endereço que não é rota abre página 404 simples no design system, sem redirect da URL antiga.

Critérios do backlog: CA01 (navegação pelas ações do produto só produz path novo, sem `#` nem `/new`); CA02 (path novo abre a mesma tela; entrada mostra `/templates`); CA03 (volta do fluxo para `/templates` ou `/contracts`); CA04 (endereço desconhecido abre a página 404).

**Solução única**

- `router.ts`: trocar para `createWebHistory()`; remover o segmento `/new` dos 8 paths e do redirect da entrada (`/` → `/templates`); acrescentar a rota catch-all `/:pathMatch(.*)*` (`name: 'not-found'`) por último; ajustar o único uso de path no guard (`startsWith('/contracts/new')` → `startsWith('/contracts')`). **Os nomes de rota ficam os mesmos** (`templates-new`, `contracts-new` etc.) porque todas as telas navegam por nome — nenhuma view ou componente muda por isto. URL antiga (`/templates/new`, `#/...`) simplesmente não casa rota e cai no catch-all (decisão registrada no backlog: sem redirect).
- Nova `NotFoundView.vue`: página 404 simples reaproveitando o padrão já existente de página solta (`ContractsStubView.vue`: card centralizado `rounded-2xl border-line bg-paper shadow-card` em `flow-column`, dentro do layout `App.vue` atual), com uma ação de volta para `templates-new` e texto de interface em inglês. O desenho interno além disto é do implementador.
- `src/backend/app.ts` (o ponto não óbvio): hoje o Express monta os routers da API (`/templates`, `/contracts` — ADR 0007) **antes** de servir o estático/proxy, e o fallback final é um 404 vazio. Um fallback SPA simples depois dos routers quebraria o refresh direto: `GET /templates` é a listagem da API e `GET /templates/analysis` casa `GET /templates/:templateId`. Por isso, antes dos routers da API, entra um **gate de navegação**: request `GET` com `Accept` contendo `text/html` é navegação de página — em dev vai para o proxy do Vite já existente (`FRONTEND_DEV_URL`), em produção responde `sendFile(indexPath)`; qualquer outro request (o `fetch` da API não manda `Accept: text/html`, assets viajam depois dos routers como hoje) segue para os routers sem mudança. `/health` fica fora do gate. Rota desconhecida com `Accept: text/html` recebe o shell e o catch-all do Vue renderiza a página 404 — nos dois modos. `vite.config.ts` não muda (o Vite dev já faz fallback SPA; quem fala com o browser na 8080 é o proxy do Express).

Contrato que muda: só este gate de navegação. Método, path, payload e erro da API não mudam.

## BUG0003 — Id longo de Sugestão ultrapassa o card da revisão

Sintoma: no painel "Review together" da revisão do Template, o título é o nome sugerido (`suggestion.name` no `h2` de `src/frontend/src/components/review/ReviewPanel.vue`) e um id como `buying_company_issuing_office_address` não tem onde quebrar — vaza do painel de 22rem e pode dar rolagem horizontal. Esperado: o id ocupa várias linhas dentro do card, inteiro e inalterado.

Critérios do backlog: CA01 (id longo quebra dentro do card, sem vazar nem gerar rolagem horizontal); CA02 (nome curto continua inteiro, com as escolhas "Yes, this changes" e "No, keep it as written" dentro do card); CA03 (o texto exibido é o id sugerido, sem rótulo substituto).

**Solução única**: só CSS no `h2` do título em `ReviewPanel.vue` — quebra de palavra (`overflow-wrap: anywhere`). Não trunca, não renomeia, não troca o texto; snippet, pergunta sim/não, contador e avanço de um blank por vez ficam como estão.

## BUG0004 — Botões do card à direita e Remove em perigo

Sintoma: em "Create a subcontract", a fileira de ações do card (`TemplateChoiceCard.vue`) joga "Remove" à esquerda e estica "Choose" (`flex-1`); "Remove" é `ButtonText` transparente, sem a cor de perigo. Esperado: "Choose" e "Remove" alinhados à direita do card, e o fundo de "Remove" é `--color-danger`.

Critérios do backlog: CA01 (ambos os botões à direita do card); CA02 (fundo de "Remove" = `--color-danger`).

**Solução única**, só em `TemplateChoiceCard.vue`: a fileira de ações ganha `justify-end` e "Choose" perde o `flex-1` (largura natural, na ordem Remove → Choose). "Remove" deixa de ser `ButtonText` e vira um botão sólido inline no card, com as classes-base do `ButtonPrimary` (mesmo raio/padding/font-semibold) e fundo `bg-[var(--color-danger)]` com texto branco — padrão `bg-[var(--color-*)]` já usado para `--color-primary-soft` no repo, já que `--color-danger` não está mapeado no `@theme`. Sem componente novo neste ciclo.

## BUG0005 — Resumo da revisão com contador e Review again

Sintoma: no painel "Review summary", os três contadores são linhas simples (`SummaryCounters.vue`) sem faixa, a frase de rodapé só aparece quando há Campo adicional e com texto diferente, e "Review again" usa o `ButtonSecondary` atual (`bg-paper`, texto `ink`). Esperado, como no protótipo: três faixas manila (`--color-primary-soft`) com rótulo à esquerda e número à direita — "Blanks that change", "Kept as written", "Additional blanks" — a frase exata "Additional blanks are included in the blanks that change." abaixo dos três blocos, sempre visível; "Review again" no padrão secundário do protótipo (fundo `--color-navy`, texto branco).

Critérios do backlog: CA01 (ordem, faixas, frase e cor de "Review again"); CA02 (sem Campo adicional, o terceiro bloco mostra 0 e a frase e as faixas continuam).

**Solução única**, em dois arquivos: em `SummaryCounters.vue`, cada linha vira uma faixa `flex items-center justify-between gap-3 rounded-md bg-[var(--color-primary-soft)] px-3 py-2.5 text-sm` (o `counter`/`bg-manila` do protótipo) e o hint condicional (`additionalHint`, só quando `additionalCount > 0`, com outro texto) vira a frase exata sempre renderizada abaixo dos blocos. Em `ButtonSecondary.vue`, o token secundário passa a ser o do protótipo (`bg-navy`, texto branco, sem a borda clara). O `SummaryPanel.vue` não muda: ele já renderiza `SummaryCounters` e usa `ButtonSecondary` no "Review again". Efeito colateral aceito: o único outro uso de `ButtonSecondary` ("Stay on this page" em `LeaveGenerationModal.vue`) passa a usar o mesmo padrão secundário — sem mudança de comportamento.

## BUG0006 — Marca de sucesso e faixa Saved no template pronto

Sintoma: em "Your template is ready." (`TemplateReadyView.vue`), a marca de sucesso é o glifo de texto "✓" solto dentro do círculo, e título/categoria/"Saved" são um parágrafo centrado. Esperado, como no protótipo: check SVG dentro do círculo (`bg-success-soft`, cor `success-ink`) e a faixa manila do contador — "[título] · [categoria]" à esquerda, pill "Saved" à direita com `success-soft`/`success-ink`; sem Categoria, a faixa mostra só o título.

Critérios do backlog: CA01 (check em círculo, não emoji; faixa com título, separador e categoria à esquerda; pill à direita nas cores de sucesso); CA02 (sem Categoria, sem " · ", pill permanece); CA03 (sem Template salvo, a página não abre — regra atual do guard/`getLastSavedTemplate`, que não muda).

**Solução única**: em `TemplateReadyView.vue`, o "✓" sai e entra um ícone SVG de check (novo `components/icons/IconCheck.vue`, espelhando `IconArrow.vue`/`IconFile.vue`: svg 24, `stroke="currentColor"`, path do check do protótipo `M5 13l4 4L19 7`) dentro do círculo existente, que já tem `bg-success-soft`/`text-success-ink`; o parágrafo centrado vira a faixa manila do protótipo (`flex items-center justify-between gap-3 rounded-md bg-[var(--color-primary-soft)] px-3 py-2.5 text-sm`, span à esquerda com a lógica `categoryLine` atual — que já omite o " · " sem categoria — e `strong` pill à direita, `bg-success-soft`/`text-success-ink`). Nenhuma lógica da tela muda.

---

## Arquivos a alterar e porquês

| Arquivo | Bug(s) | O que muda e por quê |
|---|---|---|
| `src/frontend/src/router.ts` | BUG0002 | `createWebHistory()`; paths sem `/new`; `/` → `/templates`; catch-all `not-found`; guard compara `/contracts`. Nomes mantidos = nenhuma view muda |
| `src/frontend/src/views/NotFoundView.vue` (novo) | BUG0002 | Página 404 simples no padrão do `ContractsStubView.vue`; ação volta para `templates-new` |
| `src/backend/app.ts` | BUG0002 | Gate de navegação (`GET` + `Accept: text/html`) antes dos routers: dev → proxy Vite existente; prod → `sendFile(indexPath)`. Sem isto, refresh direto em `/templates*` bate na API e não serve a SPA |
| `src/frontend/src/router.spec.ts` | BUG0002 | Pushes passam para os paths novos; casos novos: rota desconhecida e URL antiga (`/templates/new`) resolvem para `not-found` |
| `src/frontend/src/components/review/ReviewPanel.vue` | BUG0003 | `overflow-wrap: anywhere` no `h2` do título — única quebra necessária para o id longo caber no painel |
| `src/frontend/src/components/contracts/TemplateChoiceCard.vue` | BUG0004 | Fileira `justify-end`, "Choose" sem `flex-1`; "Remove" vira botão sólido `bg-[var(--color-danger)]` texto branco |
| `src/frontend/src/components/summary/SummaryCounters.vue` | BUG0005 | Linhas viram faixas `bg-[var(--color-primary-soft)]`; frase exata sempre visível abaixo; removido o hint condicional |
| `src/frontend/src/components/ButtonSecondary.vue` | BUG0005 | Token secundário do protótipo: `bg-navy` + texto branco — corrige a cor do "Review again" na fonte |
| `src/frontend/src/views/TemplateReadyView.vue` | BUG0006 | Sai o "✓" em texto, entra o `IconCheck`; parágrafo centrado vira faixa manila com título/categoria à esquerda e pill "Saved" à direita |
| `src/frontend/src/components/icons/IconCheck.vue` (novo) | BUG0006 | SVG de check `currentColor` no padrão dos ícones existentes (`IconArrow`, `IconFile`) |

Não entra na tabela porque não muda: `vite.config.ts` (Vite dev já serve a SPA), `src/frontend/src/api/templates.ts` e os mounts `/templates`/`/contracts` do backend (paths da API intactos), `tokens.css`/`app.css` (todos os tokens já existem; o repo referencia `--color-primary-soft`/`--color-danger` via `bg-[var(--color-*)]`) e os specs locais com router próprio (`AppHeader.spec.ts`, `ModeTabs.spec.ts`, specs de view), que não dependem do router real.

## Fora de escopo

- Conteúdo das telas existentes, protótipo e System Design (os `prototype#/...` continuam identidade de tela no protótipo); DOCX (BUG0001).
- Redirect ou compatibilidade das URLs antigas com `#`/`/new`: deixaram de ser rota e caem na página 404, como decidido no backlog do BUG0002.
- Mudança de contrato da API (método/path/payload/erro), do `vite.config.ts` e dos nomes de rota.
- BUG0003: renomear o id sugerido; pergunta sim/não, contador "Blank N of M" e avanço um blank por vez.
- BUG0004: largura da listagem/card e empilhamento em janela estreita; diálogo e efeito da remoção; formulário depois de "Choose".
- BUG0005: significado das contagens e regra de salvar (inclusive "Save my template" desligado); Campo adicional, Título e Categoria no painel.
- BUG0006: os caminhos "Create a subcontract with this template" e "Set up another template"; persistência do Template.

## Validação ao final

No meio do ciclo, nenhum lint/teste/build — só implementar. No fim, dentro do container (`docker compose run --rm …`):

- **Testes escopados aos arquivos afetados**: `npm test --` apenas sobre `src/frontend/src/router.spec.ts` (atualizado), `src/frontend/src/components/review/ReviewPanel.spec.ts`, `src/frontend/src/components/summary/SummaryCounters.spec.ts`, `src/frontend/src/views/ContractsChooseView.spec.ts`, `src/frontend/src/views/TemplateSummaryView.spec.ts` e os testes de rota que montam o `createApp` (`src/backend/__test__/documents/routes/templates.persist.test.ts`, `src/backend/__test__/contracts/routes/contracts.generate.test.ts`, representantes do GET/POST que o gate não pode quebrar), com `APP_ENV=test` e SQLite em `/tmp` conforme `project.mdc`.
- **Lint escopado**: ESLint apenas nos arquivos alterados (frontend `.vue`/`.ts` e `src/backend/app.ts`).
- **Build final**: `npm run build` (Vite + `vue-tsc`/tsc) só ao fechar o ciclo.
- **QA**: avalia sintaxe apenas, sem rodar suíte nem browser.
- **Teste manual do humano** (roteiro curto): navegar pelo produto conferindo os 8 endereços novos sem `#`/`/new`; refresh/abrir direto `/templates` e uma etapa; abrir `/templates/new` e um endereço inventado esperando a página 404; revisão com id longo no painel; card com botões à direita e Remove em fundo de perigo; resumo com faixas, frase e "Review again" navy (inclusive com 0 adicionais); template pronto com check em círculo e faixa com "Saved" (com e sem Categoria).
- **Delivery**: commit, push e PR em inglês, atualizando só a documentação que citar o endereço antigo (nenhuma fora de specs/protótipo foi encontrada — verificar).
