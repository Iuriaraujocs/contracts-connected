# Lições

## 2026-12-12 — spec

- Fato: O teste SuperDoc da geração passa com um DOCX sintético que já tem content control. O Palmetto de exemplo não tem tag.
- Próxima vez: na spec de geração, conferir o fixture real antes de tratar `selectByTag` como suficiente.
- Evidência: `.ai/specs/contracts-connected/user-stories/BUG0001-empty-fill-merge-marks/spec.md`, estado atual do código.

## 2026-12-12 — desenvolvimento

- Fato: O template real de exemplo (Palmetto) não tem content controls/tags, então a geração só por `selectByTag` não substituía nada. A regra adotada é: com tag, `setValue` sem conferir contagem; sem tag, ocorrência do `snippet` contada por parte (corpo, cabeçalho, rodapé) — contagem divergente lança e não salva (`FileUnreadableError`), contagem zero deixa a parte intacta.
- Próxima vez: Na spec de geração, conferir o fixture real antes de tratar `selectByTag` como suficiente. Definir ocorrência uma única vez (texto contíguo normalizado, espaço flexível, variantes de hífen/aspas, `...`/`…` como token literal) e espelhar a mesma regra no backend e no frontend.
- Evidência: `src/backend/modules/contracts/utils/apply-merge-field-tags.ts`, `snippet-pattern.ts` (backend e frontend), `generate-docx.superdoc.test.ts`.

## 2026-12-12 — desenvolvimento

- Fato: A contagem de ocorrências da folha de resumo não pode vir do texto do DOM; o SuperDoc repinta e o DOM não representa header/footer com fidelidade. A contagem passou a usar a Document API do viewer (`query.match` + `headerFooters.parts.list`), pré-computada antes do save, e o save é abortado se a contagem não pôde ser obtida (falha fechada, não silenciosa).
- Próxima vez: Onde a contagem alimenta uma decisão (salvar, gerar), obtê-la do modelo do documento, nunca do DOM pintado.
- Evidência: `src/frontend/src/components/summary/SummaryDocument.vue` (`countOccurrences`), `TemplateSummaryView.vue` (`onSave`).

## 2026-12-12 — desenvolvimento

- Fato: A preview da conferência trocando texto no DOM depois da pintura não reflui: valor bem maior que o original estoura linha/página e sobrepõe o conteúdo seguinte; valor menor deixa buracos. Nenhum CSS resolve, porque a paginação não vem do DOM. A tentativa intermediária (solução B: `doc.replace` no modelo do viewer em modo viewing) continuou com problema de formatação.
- Próxima vez: Para preview fiel de DOCX, montar o documento já gerado pelo servidor (solução C) em vez de trocar texto no cliente, seja no DOM ou no modelo em modo somente-leitura. Manter fallback para o blob original com a decoração antiga quando a geração falha (campo vazio, template legado), para a UX da tela não mudar.
- Evidência: `src/frontend/src/views/ContractReviewView.vue` (gera via `downloadDocxFromSession` ao entrar, fallback para `getTemplateDocxBlob`), `GenerationReviewViewer.vue` (prop `marksOnly`), `decorate-generation-marks.ts` (modo `marksOnly` só envolve o texto já pintado).

## 2026-12-12 — desenvolvimento

- Fato: `scope_amount` com formato USD obrigatório rejeitava texto livre digitado pela pessoa (`422 empty_field` mesmo com o campo preenchido), e a correção não surtia efeito porque o backend dentro do container continuava com o código antigo em memória — o `tsx watch` do serviço `app` não recarregou a alteração feita no volume. Só o restart do container (`docker compose restart app` + `GET /health` 200) aplicou o código novo.
- Próxima vez: `scope_amount` é texto livre (sem máscara e sem rejeição de formato no cliente nem no backend); o extenso só é derivado quando o valor é um montante USD válido. Depois de alterar o backend em desenvolvimento, confirmar que o processo recarregou (health check) antes de concluir que a correção não funciona.
- Evidência: `src/backend/modules/contracts/utils/build-effective-values.ts`, `src/frontend/src/lib/generation/empty-required-fields.ts`, `decorate-generation-marks.ts` (extenso não é marcado como vazio quando a moeda tem texto livre).

## 2026-12-12 — desenvolvimento

- Fato: O formulário avançava para a conferência com obrigatórios vazios, e o grid de 2 colunas gerava o cenário proibido de um campo sozinho em meia linha com o outro lado vazio. Também não havia orientação visual dentro do campo vazio.
- Próxima vez: Bloquear o avanço enquanto houver obrigatório vazio, mostrando as mensagens clássicas só depois da tentativa de avançar (e removendo-as ao preencher). Mostrar o `sourceValue` original como `placeholder` (input continua vazio; o placeholder some ao digitar). No grid: 2 por linha por padrão; linha inteira para os naturalmente grandes (`wide`/`long`: endereços `*_address`, `scope_amount`, `TextArea`, snippet > 80/120 chars) e para o último campo ímpar de cada sequência normal, para nunca sobrar meia linha vazia.
- Evidência: `ContractFillView.vue`, `FillFieldGrid.vue` (`fullWidthNames`), `FillField.vue` (placeholder e span), `MoneyField.vue` (forward de `placeholder`).

## 2026-12-12 — testes e lint

- Fato: A suíte passava com testes obsoletos e um spec que nem rodava: `occurrence-count.spec.ts` importava função removida; `decorate-generation-marks.spec.ts` declarava `// @vitest-environment jsdom` sem o pacote instalado; `ContractReviewView.spec` fazia fetch real para a geração; e o caso de montante inválido esperava `empty_field`, comportamento revogado. No lint, o `vue-tsc` pegou um bug real: `:provider="provider.value"` no template era `undefined` em runtime (ref de topo já vem desempacotado).
- Próxima vez: Ambiente de teste é o do projeto (`happy-dom`, via config) — nada de pacote novo para um spec. Mockar a borda de rede nos specs de view. Tratar erro de tipo em template como bug de runtime provável, não só ruído de lint.
- Evidência: `decorate-generation-marks.spec.ts`, `ContractReviewView.spec.ts`, `build-effective-values.test.ts`, remoção de `occurrence-count.spec.ts`, `TemplateSummaryView.vue` (`providerName`).

## 2026-12-12 — lint

- Fato: O `prettier --check` do `npm run lint` reprova arquivos do repo inteiro por formatação pré-existente (checkout Windows em CRLF + formatação nunca aplicada), não por esta demanda. Formatar a suíte inteira colocaria dezenas de arquivos alheios no diff do bug.
- Próxima vez: Formatar só os arquivos tocados pela demanda e manter o restante como dívida de formatação separada (chore próprio de `prettier --write` repo-wide), em vez de misturar com a entrega funcional.
- Evidência: `npm run lint` — backend eslint e frontend eslint + `vue-tsc` verdes; prettier com 51 arquivos pré-existentes ao final do ciclo.
