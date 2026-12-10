---
status: draft
us: ["0015", "0016"]
project: contracts-connected
---

# Design spec: Resumo, Template pronto e escolha de Template (F04 + F05)

Complementa [`spec.md`](./spec.md). Tokens e padrões: [`.ai/product/system-design/system-design.md`](../../../../product/system-design/system-design.md). A regra de comparação está em `.cursor/skills/demand-flow/references/design-spec.md`.

## Arquivos locais

| Arquivo | US | Papel |
|---|---|---|
| `prototypes/us0015-summary.png` | 0015 | Alvo — `#/templates/new/summary` (protótipo Preview `error-title`: layout de resumo com callout de título duplicado; captura headless sobre `.ai/product/prototype/index.html`) |
| `prototypes/us0015-ready.png` | 0015 | Alvo — `#/templates/new/ready` (Preview `success-template`) |
| `prototypes/us0016-contracts-choose.png` | 0016 | Alvo — `#/contracts/new` com dois cards (localStorage de specimen no protótipo) |
| `prototypes/us0016-contracts-empty.png` | 0016 | Alvo — `#/contracts/new` vazio (Preview `empty`) |

Não há screenshot aprovada no mapa de produto para essas telas; estas PNG são referência estável para implementação e QA nesta demanda.

Anotação do autor (seta, retângulo, grifo) não é controle da interface.

---

## US 0015 — Resumo (`#/templates/new/summary`)

`prototypes/us0015-summary.png`

### Cabeçalho de fluxo

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Barra superior | Wordmark + `Read files with` | `AppHeader.vue` |
| Modo | `Set up a template` ativo | `ModeTabs.vue` |
| Contador | `Step 3 of 4` | `StepCounter` `step=3` `total=4` |
| Intro | Eyebrow `Summary`; título `You're almost done.`; subtítulo sobre revisar e clicar passagem | `StepIntro.vue` |

### Workspace

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Toolbar documento | Nome do arquivo; legenda `Click a passage to add a blank` | `SummaryDocumentShell.vue` (novo) |
| Folha | Documento com marcas de revisão (variável/fixo) e passagens clicáveis não marcadas | `SummaryDocument.vue` — SuperDoc + decoração (reuso `decorate-snippets` / Solução 1 da US 0014) |
| Painel — kicker | `Review summary` | `SummaryPanel.vue` |
| Painel — título | `All reviewed.` | `SummaryPanel.vue` |
| Painel — cópia | Texto sobre contagens, voltar, clicar passagem | `SummaryPanel.vue` |
| Callout erro | Danger: título duplicado (figura); warning possível: sem blank variável | `Callout.vue` `variant=danger|warning` |
| Campos | `Template title`, `Category (optional)` | `TextField.vue` |
| Contadores | Três linhas: `Blanks that change`, `Kept as written`, `Additional blanks` + hint que adicionais entram no total que muda | `SummaryCounters.vue` (novo) |
| Ações | `Review again` (secundário); `Save my template` + ícone seta (primário, disabled se `variableCount===0`) | `ButtonSecondary.vue`, `ButtonPrimary.vue` |
| Info | `Click a passage… There is no type to choose.` | `Callout.vue` ou `p` com classe hint do design system |

### Modal Campo adicional (estado não na PNG; protótipo + PRD)

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Título modal | `What should change in this passage?` | `AdditionalBlankDialog.vue` |
| Passage | Bloco somente leitura com trecho | `Modal.vue` + área scroll |
| Campos | Name, Description | `TextField.vue` |
| Loading sugestão | Indicador curto enquanto `POST /templates/suggest-field` | `role="status"` texto `Suggesting a name…` |
| Erro validação | `Give this blank a name and a short description.` | `role="alert"` |

---

## US 0015 — Template pronto (`#/templates/new/ready`)

`prototypes/us0015-ready.png`

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Contador | `Step 4 of 4`, eyebrow `Ready` | `StepCounter` + intro mínima (`hideIntro` no protótipo) |
| Centro | Círculo sucesso verde + check | ícone SVG + tokens `success-soft` / `success-ink` |
| Título | `Your template is ready.` | `h1` display |
| Lede | Cópia sobre usar no subcontract e cláusulas mantidas | parágrafo muted |
| Meta | Título · categoria + pill `Saved` | linha contador estilo protótipo |
| Primário | `Create a subcontract with this template` | `ButtonPrimary.vue` |
| Secundário | `Set up another template` | botão texto full width |

Layout `finish`: coluna centralizada, max-width ~2xl, sem workspace documento.

---

## US 0016 — Escolha (`#/contracts/new`)

### Estado vazio

`prototypes/us0016-contracts-empty.png`

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Modo | `Create a subcontract` ativo | `ModeTabs.vue` |
| Contador | `Step 1 of 3` | `StepCounter` |
| Intro | `New subcontract` / `Which subcontract are you creating?` | `StepIntro.vue` |
| Centro | Ícone arquivo em círculo, `No template yet.`, lede, botão `Set up a template` | `ContractsEmptyState.vue` (novo) |

### Com Templates

`prototypes/us0016-contracts-choose.png`

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Intro | Igual acima, com subtítulo sobre escolher template | `StepIntro.vue` |
| Lista | Coluna de `article` cards (não grade 3× documento) | `TemplateChoiceCard.vue` (novo) |
| Card — ícone | Retângulo manila com ícone arquivo | token `--color-manila` / protótipo |
| Card — texto | Título display; linha `Schools · 12 blanks to fill` | props `title`, `category`, `mergeFieldCount` |
| Card — ações | `Remove` (text); `Choose` (primário) | botões; `Choose` conforme P4 da spec |

---

## Divergências entre desenho e texto da US

| Desenho | Texto da US | O que vale |
|---|---|---|
| Preview `error-title` mostra resumo já com erro de título | CA03 fala em orientação quando não há blank aceito | **Texto da US** para mensagens exatas; a figura de resumo é referência de layout; warning de “save stays off” pode não aparecer na mesma captura |
| Protótipo usa `passage` discretos no HTML estático | CA02: clique em trecho do documento real | **Texto da US** — interação no SuperDoc (Solução 1); aparência das marcas segue tokens da revisão |
| Faixa `Preview only` no rodapé das capturas | Não é produto | Ignorar no QA da aplicação Vue |

## Variações propostas

| Ponto do desenho | Variação | Motivo | Dentro do System Design |
|---|---|---|---|
| Clique em passagem | Seleção de texto + botão flutuante “Add blank” quando a seleção é válida | SuperDoc pode não expor hit-test por passagem como o HTML estático | sim — mesma modal e contadores |
| Sugestão falhou | Campos vazios com hint `You can type the name and description yourself.` | CA02; protótipo Gemini inicia `failed` | sim |
| `Choose` no card | Stub `Coming soon` se US 0017 não estiver pronta | P4 | sim — botão primário desabilitado ou destino stub |

## Fora da comparação

- Formulário `#/contracts/new/fill`, conferência e download (F06–F07).
- Diálogo `Leave before saving?` do protótipo (P3).
- Rodapé `Preview only` e botão `Accept all blanks`.