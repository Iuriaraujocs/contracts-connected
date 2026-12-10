---
status: draft
us: ["0017", "0018"]
project: contracts-connected
---

# Design spec: Escolha (continuação), formulário e conferência (F06 + F07)

Complementa [`spec.md`](./spec.md). Tokens e padrões: [`.ai/product/system-design/system-design.md`](../../../../product/system-design/system-design.md). A regra de comparação está em `.cursor/skills/demand-flow/references/design-spec.md`.

## Arquivos locais

| Arquivo | US | Papel |
|---|---|---|
| `prototypes/us0017-fill.png` | 0017 | Alvo — `#/contracts/new/fill` (protótipo em fluxo com Template Lakewood; captura headless sobre `.ai/product/prototype/index.html`) |
| `prototypes/us0018-review-ready.png` | 0018 | Alvo — `#/contracts/new/review` com todos os blanks preenchidos |
| `prototypes/us0018-review-empty.png` | 0018 | Alvo — `#/contracts/new/review` com campo vazio (Preview `error-empty`) |

A escolha por card (`#/contracts/new`) já está em [`US0015-lote-g/prototypes/`](../US0015-lote-g/prototypes/us0016-contracts-choose.png); esta demanda não repete a figura.

Anotação do autor (seta, retângulo, grifo) não é controle da interface.

---

## US 0017 — Formulário (`#/contracts/new/fill`)

`prototypes/us0017-fill.png`

### Cabeçalho de fluxo

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Barra superior | Wordmark + `Read files with` | `AppHeader.vue` |
| Modo | `Create a subcontract` ativo | `ModeTabs.vue` |
| Contador | `Step 2 of 3` | `StepCounter` `step=2` `total=3` |
| Intro | Eyebrow `Fill in`; título `Let's fill in this subcontract.`; subtítulo sobre valores iniciais do arquivo de cadastro | `StepIntro.vue` |

### Cartão do formulário

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Kicker | `Details for this subcontract` | `FillFormCard.vue` (novo) |
| Grade | Campos em grid 1 coluna (mobile) / 2 colunas (`sm:`); itens largos em `sm:col-span-2` | `FillFieldGrid.vue` |
| Campo — rótulo | Nome humano do blank (ex. `Subcontractor name`) | `TextField` label = `mergeField.description` |
| Campo — hint | Frase curta abaixo do controle | `p` com classe hint |
| Campo — moeda | `Contract amount` com hint de extenso: `Written out as: … You don't type this.` | `MoneyField.vue` (novo) + `amountInWords` no cliente |
| Controle longo | `textarea` para escopo / endereços longos | `TextareaField.vue` ou `TextField` `multiline` |
| Primário | `See my subcontract` + seta | `ButtonPrimary.vue` |
| Rodapé fluxo | `Back to templates` (texto) | link/botão texto |

**Fora do formulário nesta entrega:** qualquer campo editável para Valor por extenso (`scope_amount_in_words`); só linha derivada abaixo de `scope_amount` quando o Template inclui esse merge field.

---

## US 0018 — Conferência (`#/contracts/new/review`)

### Todos os blanks preenchidos

`prototypes/us0018-review-ready.png`

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Contador | `Step 3 of 3`, eyebrow `Check` | `StepCounter` + `StepIntro.vue` |
| Intro | `Check your subcontract.` + subtítulo sobre linguagem mantida | `StepIntro.vue` |
| Status | Callout sucesso: `Every blank has a value. You can download the Word file.` | `Callout.vue` `variant=success` ou bloco `success-soft` |
| Documento | Folha com shell (título Template, `Page 1 of 1`), corpo com valores substituídos e cláusulas fixas inalteradas | `ReviewDocumentShell.vue` + `GenerationReviewViewer.vue` (SuperDoc Solução 1) |
| Download | `Download Word file` + ícone arquivo, habilitado | `ButtonPrimary.vue` |
| Rodapé | `Back and edit` | botão texto |

### Campo obrigatório vazio

`prototypes/us0018-review-empty.png`

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Alerta | Danger: lista de nomes em inglês + `still empty` + frase sobre extenso não digitável | `Callout.vue` `variant=danger` `role=alert` `id=check-error` |
| Download | `Download Word file` desabilitado, `aria-describedby=check-error` | `ButtonPrimary.vue` `disabled` |

### Após download bem-sucedido (variação aprovada — protótipo `success-download`)

| Região | Variação | Componente |
|---|---|---|
| Status | `Downloaded. The file stays with you. We don't keep a list of subcontracts here.` | `role=status` success-soft |
| Download | Permanece habilitado para rebaixar na mesma sessão | opcional; arquivo fica com a usuária |

---

## Divergências entre desenho e texto da US

| Desenho | Texto da US | O que vale |
|---|---|---|
| Protótipo renderiza HTML estático do brief (`renderDocument`) | CA01 F07: Merge fields substituídos inclusive cabeçalho/rodapé; cláusulas travadas | **Texto da US** — a tela Vue usa **SuperDoc** com o DOCX real do Template (Solução 1 da spec); aparência geral (folha, shell, tipografia doc) segue tokens e protótipo |
| Rótulos do formulário usam `field.name` do `data.js` | API grava `name` técnico + `description` humana | **Texto da US / contrato** — rótulo visível = `description`; chave do payload = `name` |
| Faixa `Preview only` nas capturas | Não é produto | Ignorar no QA da aplicação Vue |
| `Choose` no card já desenhado no Lote G | US 0017 liga o card ao formulário | **Texto da US** — `Choose` navega a `fill` após carregar detalhes do Template |

## Variações propostas

| Ponto do desenho | Variação | Motivo | Dentro das variações permitidas do System Design |
|---|---|---|---|
| Conferência | SuperDoc com content controls preenchidos no cliente em vez de HTML `renderDocument` | Arquitetura e CA03 (header/footer reais); protótipo não embute SuperDoc | sim |
| Saída do fluxo com valores alterados | Modal `Leave this subcontract?` (protótipo `back-templates`) | Evita perda acidental; CA05 exige descarte ao sair — confirmação é UX, não persistência | sim |
| Pós-download | Mensagem de status `Downloaded…` na conferência | Protótipo `success-download`; reforça que não há histórico (CA05 US 0018) | sim |

## Fora da comparação

- Telas de cadastro, revisão, resumo e ready (Lotes E–G).
- Lista vazia `#/contracts/new` (figura no Lote G).
- Conteúdo jurídico exato das cláusulas do brief — QA compara substituição dos blanks e presença de trechos travados, não redação nova.