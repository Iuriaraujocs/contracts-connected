# Plano — US0020: Página de sucesso após baixar o Contrato gerado

> Solução aprovada: Solução 1 emendada em [spec.md](./spec.md) — nova view `contracts-success` em `/contracts/success`, fora de `/contracts/new` mas no conjunto do fluxo de geração. Sem endpoint novo, sem backend, sem `design-spec.md`.
>
> Repo: monorepo `.` (só `src/frontend/` neste plano) · Worktree: `contracts-connected-us0020` · Branch: `feature/0020-success-after-download`, base `origin/main`.
>
> Dependências: **T1 → T2 → T3**. Lint/testes só no fechamento do ciclo de desenvolvimento (T3), nunca entre T1/T2.

## T1 — Nova view de sucesso + contador

**Criar:** `src/frontend/src/views/ContractSuccessView.vue`

- Frase exata em `Callout variant="success"` (mesmo componente/uso de `ContractReviewView.vue:147-155`): `Downloaded. The file stays with you. We don't keep a list of subcontracts here.`
- Contador como texto visível, `ref` iniciado em `5`. Em `onMounted`, `setInterval` de 1000 ms decrementando de 1 em 1; ao atingir `0`, limpar o intervalo e `router.push({ name: 'templates-new' })` (nome já existe em `router.ts:28-32`; nunca path fixo `/templates`).
- Cleanup copiando `components/AnalysisWait.vue:13-38`: variável `ReturnType<typeof setInterval> | undefined`, `onBeforeUnmount` → `clearInterval`.
- Sem lista de Contratos, sem controle/link/botão.

**Depende de:** nada.

**Validar (inspeção; não rodar lint/teste aqui):** frase idêntica à da spec; leitura inicial 5; intervalo 1000 ms; `push` só no tick do 0 e só por nome; cleanup presente; nenhum controle renderizado.

## T2 — Fiação: rota + guarda + push na conferência

**Modificar:** `src/frontend/src/router.ts`, `src/frontend/src/views/ContractReviewView.vue`

1. `router.ts`: importar `ContractSuccessView`; registrar após `contracts-new-review` (l.63-67): `path: '/contracts/success'`, `name: 'contracts-success'`.
2. `router.ts`: incluir `'contracts-success'` em `generationRouteNames` (l.71-75). Essencial: a limpeza existente (l.83-90) age por **nome** no conjunto + prefixo `/contracts/new`; sem a inclusão, review → success limparia a sessão na entrada. Com a inclusão, success → `templates-new` continua limpando pela regra existente.
3. `router.ts`: guarda junto à de `fill`/`review` (l.97-102): em `contracts-success`, sem sessão ou `downloaded=false` → `{ name: 'contracts-new' }`. Reusar `getGenerationSession()` já exportado por `generation/useGenerationSession.ts:32` (acrescentar ao import de l.15-18, sem alterar esse arquivo).
4. `ContractReviewView.vue`: em `onDownload()` (l.83-111), só no ramo `result.ok`, logo após `triggerBrowserDownload(...)` (l.106) e `markDownloaded()` (l.107): `void router.push({ name: 'contracts-success' })` (`router` já vem de `useRouter()` em l.25). Ramo `!result.ok` (l.92-105), `canDownload` e o `Callout` de sucesso da conferência ficam intactos.

**Depende de:** T1 (componente importado).

**Validar (inspeção; não rodar lint/teste aqui):** ordem `result.ok` → `triggerBrowserDownload` → `markDownloaded()` → `push` por nome; guarda cobre sem-sessão e `downloaded=false`; nome no conjunto de geração apesar do path fora do prefixo; nenhum outro arquivo tocado.

## T3 — Testes nas suítes existentes + lint/teste finais

**Criar:** `src/frontend/src/views/ContractSuccessView.spec.ts` (arquivo-irmão da nova view, na suíte Vitest existente — sem framework/suíte nova; padrão de router em memória + fake timers de `views/ContractFillView.spec.ts:90-98`)

**Modificar:** `src/frontend/src/router.spec.ts`, `src/frontend/src/views/ContractReviewView.spec.ts`

- `ContractSuccessView.spec.ts`: frase exata; sem lista/controles; texto 5 na entrada e 4, 3, 2, 1, 0 a cada tick de 1s (registrar o valor após cada tick; o `push` para `templates-new` só no tick do 0); desmontar antes de zero (ex.: em 3) e avançar timers → nenhum `push` posterior (cleanup).
- `router.spec.ts` (router real, padrão atual): sem sessão → `contracts-success` redireciona para `contracts-new`; sessão com `downloaded=false` → idem; `downloaded=true` → abre; review → success não limpa a sessão; success → `templates-new` limpa (regra existente).
- `ContractReviewView.spec.ts` (estender as rotas stub de l.39-45 com `contracts-success` ou espionar `router.push`): `result.ok` → `triggerBrowserDownload` antes do `push` (espionar/registrar ordem, mockando também `triggerBrowserDownload` em vez de executar o download real); `!result.ok` → permanece com erro atual, sem `push`; campo obrigatório vazio → sem download nem `push` (comportamento US0018 já coberto em l.91-127).

**Depende de:** T1 + T2.

**Validar — único momento de lint/teste do ciclo**, da raiz do monorepo na worktree, dentro do container (comandos de `.cursor/rules/project.mdc`; Node do host não é runtime):

```bash
docker compose run --rm app npm run lint
docker compose run --rm -e APP_ENV=test -e SQLITE_PATH=/tmp/suite.sqlite app npm test
```

Se algo falhar, corrigir e rerodar apenas no fechamento do novo ciclo de correção.

## QA manual do humano (na worktree, após T3 verde)

Cliente em `http://localhost:8080` (`.cursor/rules/project.mdc`). Roteiro mínimo:

1. Gerar um Contrato com todos os Merge fields obrigatórios preenchidos e, na conferência, clicar **Download Word file** — conferir o arquivo Word entregue antes de trocar de página.
2. Na página de sucesso, observar a frase exata `Downloaded. The file stays with you. We don't keep a list of subcontracts here.` e o contador visível 5 → 0, um valor por segundo, sem lista nem controles.
3. Ao zerar, confirmar o destino: entrada "Set up a template" (`templates-new` hoje; `/templates` após o BUG0002).
4. Deixar um campo obrigatório vazio: download indisponível, nenhum arquivo, nenhuma página de sucesso. Extra (RF05): acesso direto a `#/contracts/success` sem download → volta para `contracts-new`.

## Fora deste plano

- Backend (nenhum endpoint/payload/storage), `lib/generation/download-docx.ts`, `generation/useGenerationSession.ts`, paths/histórico das rotas existentes (BUG0002) e `design-spec.md`/`prototypes/`.
- Delivery/versionamento: nenhuma tarefa aqui — commit, push e PR em inglês, sem rodar testes, são etapa posterior da `demand-flow`, após o OK do QA manual.
