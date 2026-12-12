---
status: draft
us: ["BUG0001", "BUG0007", "BUG0008"]
project: contracts-connected
---

# Design spec: Formulário de geração e conferência do Subcontrato

Complementa [`spec.md`](./spec.md). Cada protótipo está decomposto aqui. A regra de comparação está em `.cursor/skills/demand-flow/references/design-spec.md`. Identidade visual, tokens e padrões de interação: [`.ai/product/system-design/system-design.md`](../../../../product/system-design/system-design.md).

Não há screenshot aprovada no backlog dos três bugs nem em `.ai/product/prototype/screenshots/`. O mapa de telas marca `#/contracts/new/fill` e `#/contracts/new/review` como pendentes. As figuras abaixo foram gravadas nesta fase de spec, headless, com o Playwright do projeto sobre `.ai/product/prototype/index.html` servido em `http://127.0.0.1:8765` (o protocolo `file:` é bloqueado neste ambiente). Não são screenshots aprovadas de produto.

A barra "Preview only" que aparece no meio das capturas longas é do arquivo de protótipo. Não é controle da interface. Anotação de autor não há.

## Arquivos locais

| Arquivo | Bug | Papel |
|---|---|---|
| `prototypes/bug0008-fill-prefilled.png` | BUG0008 | O que o protótipo desenha em `#/contracts/new/fill` depois de Choose. Os campos vêm do Contrato de origem. É a divergência, não o alvo |
| `prototypes/bug0008-fill-empty.png` | BUG0008 | Variação pedida pelo bug. O protótipo não tem este estado: a captura esvaziou os inputs da mesma tela. O alvo da comparação dos campos é este arquivo mais o texto do bug |
| `prototypes/bug0001-review-filled.png` | BUG0001 | Conferência `#/contracts/new/review` com blanks preenchidos. Cópia dos mesmos pixels de `bug0007-review-ready.png`. No fluxo do protótipo ninguém editou, então o texto visível ainda é o do Contrato de origem |
| `prototypes/bug0007-review-ready.png` | BUG0007 | Alvo da faixa de sucesso e do sublinhado `mark is-variable`, antes do download |
| `prototypes/bug0007-review-empty.png` | BUG0007 | Alvo do estado vazio. Preview `error-empty` do protótipo: um Merge field sem valor, os demais preenchidos com o cenário Bayside |

## BUG0008 — Formulário (`#/contracts/new/fill`)

### Como o protótipo desenha

`prototypes/bug0008-fill-prefilled.png`

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Barra superior | Wordmark "Contracts connected" e `Read files with` | `AppHeader.vue` |
| Modo | `Create a subcontract` ativo | `ModeTabs.vue` |
| Contador | Eyebrow `Fill in`, `Step 2 of 3` | `StepCounter` |
| Intro | Título `Let's fill in this subcontract.` Subtítulo: "These are the only details this one needs." | `StepIntro.vue` |
| Cartão | Kicker `Details for this subcontract`. Grade de campos vazios. O valor do Contrato de origem não entra no input | `FillFormCard.vue`, `FillFieldGrid.vue` |
| Rótulo | Nome humano do blank, por exemplo `General contractor name` | No produto o rótulo visível já é `mergeField.description` (US 0017). O protótipo usa o nome curto |
| Moeda | `Contract amount` com linha `Written out as: … You don't type this.` | `MoneyField.vue` |
| Primário | `See my subcontract` | `ButtonPrimary.vue` |
| Rodapé | `Back to templates` | `ButtonText.vue` |

### Variação: campos vazios

`prototypes/bug0008-fill-empty.png`

| Região | O que a variação mostra | Componente |
|---|---|---|
| Campos | Os mesmos controles, com valor vazio. Nenhum texto do Contrato de origem dentro do input ou do textarea | `FillField.vue`, `MoneyField.vue`, `TextArea` |
| Extenso | Com a moeda vazia, a linha não traz o extenso do Contrato de origem. Nesta captura o protótipo mostra "The written amount follows the dollar amount. You don't type it." O bug só exige que o extenso de origem não apareça | `MoneyField.vue` |
| Subtítulo | A frase sobre valores que vêm do arquivo continua na captura. O bug não troca essa frase | `StepIntro.vue`, sem edição de cópia |

## BUG0001 — Conferência com o valor desta geração

`prototypes/bug0001-review-filled.png`

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Contador | Eyebrow `Check`, `Step 3 of 3` | `StepCounter` |
| Intro | `Check your subcontract.` e o subtítulo sobre a linguagem mantida | `StepIntro.vue`. O produto já usa outra frase, definida na US 0018; este bug não a troca |
| Documento | Folha `Lakewood concrete`, `Page 1 of 1`. Cabeçalho com contratante, número e projeto. Corpo com os trechos que mudam sublinhados. Cláusula de escopo fora do sublinhado permanece | `ReviewDocumentShell.vue` e `GenerationReviewViewer.vue` (SuperDoc) |
| Valores | Nesta figura os valores são os do Contrato de origem, porque o protótipo pré-preenche e a captura não editou. O alvo do BUG0001 é o valor digitado nesta geração, que pode ser outro | Viewer, não uma segunda folha HTML |
| Download | `Download Word file` habilitado | `ButtonPrimary.vue` |
| Rodapé | `Back and edit` | `ButtonText.vue` |

O DOCX baixado não tem figura. A comparação do BUG0001 no arquivo é o texto das ocorrências, não o pixels desta folha.

## BUG0007 — Faixa de sucesso e sublinhado

### Todos os blanks preenchidos

`prototypes/bug0007-review-ready.png`

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Faixa | `Every blank has a value. You can download the Word file.` Fundo `#eaf7f1` (`--color-success-soft`), texto `#17734c` (`--color-success-ink`), padding 12px, raio 6px, sem borda, `role="status"` | Faixa de sucesso da conferência. O `Callout` atual põe borda e as classes de sucesso não têm token no tema |
| Marca preenchida | Sublinhado sólido 2px `#17734c` (`--color-variable-line`), fundo transparente, texto na tinta. Vale no corpo e no cabeçalho visível (número do subcontrato, nome, endereço) | `.mark.is-variable` em `review-marks.css`, aplicada na conferência |
| Cláusula | Frase de escopo e artigo sem esse sublinhado | Texto do viewer, sem marca |
| Download | Habilitado | `ButtonPrimary.vue` |

### Campo vazio

`prototypes/bug0007-review-empty.png`

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Aviso | Danger acima da folha. O protótipo junta os nomes numa frase. O produto lista as descriptions, como a US 0018. A frase do aviso não muda neste bug | `Callout.vue` `variant=danger` `id=check-error` |
| Marca vazia | Texto `Still to fill in`. Fundo `#f6e4e0` (`--color-danger-soft`), texto `#6a1a1a` (`--color-danger-ink`), contorno `#7a1f1f` 2px (`--color-danger`). Cada ocorrência visível daquele field | `.mark.is-empty`, a acrescentar em `review-marks.css` |
| Faixa de sucesso | Ausente | — |
| Download | `Download Word file` desabilitado | `ButtonPrimary.vue` |

## Divergências entre desenho e texto do bug

| Desenho | Texto do bug | O que vale |
|---|---|---|
| `#/contracts/new/fill` abre vazio. O subtítulo é "These are the only details this one needs." | BUG0008: cada campo digitável abre vazio. A frase nova do subtítulo continua fora deste bug | Os campos vazios. O subtítulo é o que restou depois de tirar a frase do pré-preenchimento. O QA não exige frase nova |
| A linha de moeda vazia no protótipo diz "The written amount follows the dollar amount. You don't type it." | BUG0008 CA02: a linha não mostra o extenso do Contrato de origem. Não pede essa frase | O texto do bug. Ausência do extenso de origem basta |
| Rótulos do protótipo são o nome curto (`General contractor name`) | US 0017: rótulo visível = `description` | A US 0017. Este bug não troca rótulo |
| A conferência desenhada é HTML (`renderDocument`), e a captura pronta ainda mostra o texto de origem | BUG0001: conferência e DOCX mostram o valor preenchido nesta geração. US 0018 e a arquitetura: a folha é SuperDoc | O texto do BUG0001 para o valor. O viewer continua SuperDoc. A figura vale para a faixa, o sublinhado e a estrutura da folha |
| O aviso de vazio do protótipo é uma frase só com os nomes | BUG0007 deixa o texto desse aviso na US 0018 | O texto da US 0018 |
| Barra `Preview only` | Não é produto | Ignorar na comparação |

## Variações propostas

| Ponto do desenho | Variação | Motivo | Dentro das variações permitidas do System Design |
|---|---|---|---|
| Campos de `#/contracts/new/fill` | Abrem vazios, como `bug0008-fill-empty.png` e o BUG0008 | O humano revogou o pré-preenchimento e os artefatos de produto foram alinhados | sim. A identidade visual não muda |
| Conferência | SuperDoc com as marcas `is-variable` e `is-empty` por cima das ocorrências, não uma segunda folha HTML | A US 0018 já aprovou o viewer. O bug pede o tratamento visual da marca | sim |
| Faixa de sucesso | Sem borda, tokens de sucesso, `role="status"` | O `Callout` com borda é o desvio que o bug aponta. Não é token novo | sim |

## Fora da comparação

- Subtítulo de `#/contracts/new/fill`.
- Frase do aviso de campo vazio (US 0018).
- Frase "Downloaded. The file stays with you. We don't keep a list of subcontracts here." e a página depois do download (US 0020).
- Endereço da rota (BUG0002).
- Telas de cadastro, revisão do Template, resumo e escolha do card.
- Barra "Preview only".
- Redação jurídica das cláusulas. O QA do comportamento, quando houver, compara o valor preenchido e a cláusula travada, não uma redação nova. Nesta demanda o QA verifica sintaxe.
