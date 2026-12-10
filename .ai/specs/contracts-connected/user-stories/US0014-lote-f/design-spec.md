---
status: draft
us: ["0014"]
project: contracts-connected
---

# Design spec: Revisão guiada — um blank por vez (`#/templates/new/review`)

Complementa [`spec.md`](./spec.md). A regra de comparação está em `.cursor/skills/demand-flow/references/design-spec.md`. Tokens e padrões: [`.ai/product/system-design/system-design.md`](../../../../product/system-design/system-design.md).

## Arquivos locais

| Arquivo | US | Papel |
|---|---|---|
| `prototypes/us0014-review.png` | 0014 | Alvo — tela `prototype#/templates/new/review` (captura headless sobre `.ai/product/prototype/index.html`, fluxo Demo + `subcontract-palmetto-drywall.docx`, campo da vez com destaque) |

Anotação do autor (seta, retângulo, grifo) não é controle da interface.

## US 0014 — Revisão (`#/templates/new/review`)

`prototypes/us0014-review.png`

### Cabeçalho de fluxo (fora do workspace)

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Barra superior | Wordmark + select `Read files with` (`Demo` selecionado) | `AppHeader.vue` (existe) |
| Modo | `Set up a template` ativo; `Create a subcontract` inativo | `ModeTabs.vue` (existe) |
| Contador de etapa | `Step 2 of 4` | `StepCounter.vue` — props `step={2}` `total={4}` |
| Intro | Eyebrow `Review`; título `Let's review this together.`; subtítulo sobre marcas e uma decisão por vez | `StepIntro.vue` (existe) |

### Workspace (documento + painel)

Layout `workspace`: em `lg`, documento à esquerda (`order-1`) com scroll em `.clipboard`; painel fixo à direita (`--panel-width`). Abaixo de `900px`, painel primeiro, documento depois.

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Toolbar do documento | Ícone arquivo + nome `subcontract-palmetto-drywall.docx`; legenda `Page 1 of 1` | `ReviewDocumentShell.vue` (novo) |
| Folha do subcontrato | HTML do protótipo com marcas clicáveis nos trechos sugeridos; frase da vez com classe `is-current` (fundo `--color-current`, contorno `--color-current-line`); demais pendentes com borda pontilhada; decididos como variável (sublinhado sólido verde) ou fixo (tracejado cinza) | `ReviewDocument.vue` (novo) — SuperDoc com decoração por `snippet` (ver Variações); marcas seguem tokens do protótipo |
| Painel — kicker | `Review together` | `ReviewPanel.vue` (novo) |
| Painel — contador | `Blank N of M` em inglês; subtítulo `Needs a decision` ou `Decided` | `ReviewPanel.vue` + `DecisionCounter.vue` (novo) |
| Painel — progresso | Barra fina preenchida proporcional a `(index + 1) / M` | `ProgressTrack.vue` (novo, reutilizável com `analysis`) |
| Painel — nota amostra | Se `standIn`: callout info `This is a sample subcontract. The preview didn't open the words in your file.` (só quando `standIn`; ver US 0012 design-spec) | `Callout.vue` `info` (novo neste lote se ainda não existir) |
| Painel — título | Nome fechado da Sugestão, ou `We need your help with this one.` se incerta | `ReviewPanel.vue` |
| Painel — cópia | `Look at the marked phrase…` + bloco `Phrase in the document` com o trecho | `ReviewPanel.vue` |
| Painel — incerta | Callout info + campos `Suggested name` / `Suggested description` | `Callout.vue`; `TextField.vue`; `TextArea.vue` (novo se não houver) |
| Painel — pergunta | `Does this change from one subcontract to the next?` | `ReviewPanel.vue` |
| Escolha sim | Botão `Yes, this changes` com ícone repeat; texto auxiliar com descrição + `You'll fill this in on each new subcontract.` | `ChoiceButton.vue` (novo) |
| Escolha não | Botão `No, keep it as written` com ícone lock; auxiliar `This stays the same on every subcontract made from this template.` | `ChoiceButton.vue` |
| Painel — voltar um blank | Botão circular apenas ícone seta (`Previous blank`), desabilitado no primeiro | `IconButton.vue` ou botão secundário circular (novo) |
| Rodapé da revisão | `Back` (texto) + frase `You can go back and change any decision.` | `ButtonText.vue`; cópia em `ReviewFootnote.vue` |
| Legenda | Quatro estilos de marca explicados em inglês | `ReviewLegend.vue` (novo) |

**Ausências obrigatórias (CA01):** não há `Confirm and continue`, `Finish review` nem botão equivalente que avance sem sim/não.

### Estados visuais das marcas (System Design)

| Estado | Desenho | Token / classe |
|---|---|---|
| Pendente | Borda inferior pontilhada cinza | `.mark.is-pending` → `--color-pending-line` |
| Da vez | Fundo `--color-current`, contorno `--color-current-line` | `.mark.is-current` |
| Variável aceita | Sublinhado sólido `--color-variable-line` | `.mark.is-variable` |
| Fixo (Cláusula travada) | Sublinhado tracejado `--color-fixed-line` | `.mark.is-fixed` |

Marcas são `<button type="button">` clicáveis (`data-suggestion-id`) para reabrir a validação (CA05).

## Divergências entre desenho e texto da US

| Desenho | Texto da US | O que vale |
|---|---|---|
| Documento renderizado em HTML fictício (`CC_DATA`) | Contrato de origem real (Word via SuperDoc) | O texto da US — mesma interação de marcas e painel |
| Rodapé fixo `Preview only` / `Accept all blanks` | Fora do produto | O texto da US |
| Contador usa palavra `Blank` | CA01 cita `Blank N of M` em inglês | Alinhado |
| Clicar marca para reabrir campo | CA05 — acréscimo da entrevista, presente no PRD F03 | O texto da US |

## Variações propostas

| Ponto do desenho | Variação | Motivo | Dentro das variações permitidas do System Design |
|---|---|---|---|
| Folha HTML do protótipo | SuperDoc em modo `viewing` com o mesmo `File` do rascunho; decoração das marcas por busca de `snippet` no DOM do viewer | Produto já usa SuperDoc (US 0006); contrato de análise só traz `snippet`, não offsets | sim — mesma folha, sombra `--shadow-page`, fonte `--font-document` |
| Múltiplas ocorrências do mesmo trecho | Todas as ocorrências do `snippet` no documento recebem a mesma classe de estado; scroll centraliza a ocorrência da vez (primeira não decidida ou a clicada) | PRD: mesmo Merge field em corpo, cabeçalho e rodapé | sim |
| `snippet` não encontrado no viewer | Painel continua com `Phrase in the document`; callout `warning` discreto no painel: `We couldn't highlight this phrase in the preview. Use the text below to decide.` — sim/não permanece habilitado | Borda real de DOCX vs texto do modelo | sim (aviso humano, sem tipo) |
| Nota amostra (`standIn`) | Callout no painel, acima do contador, como no protótipo | Contrato Lote E (`standIn`) | sim |
| Pré-visualização na rota de upload | Não repetir preview completo abaixo do workspace na revisão — só o documento na coluna esquerda | Evita duplicar SuperDoc; revisão é tela dedicada | sim |

Variação aprovada com a spec é o alvo do QA no ponto correspondente.

## Fora da comparação

- Resumo (`#/templates/new/summary`), salvar, Campo adicional, Template pronto: US 0015.
- Tela de análise e falha de provider: US 0012 / 0013.
- Barra `Preview only` e botão `Accept all blanks` do arquivo de protótipo.
- Diálogo global `Leave without saving?` (escopo opcional P3 da spec — não bloqueia layout desta tela).