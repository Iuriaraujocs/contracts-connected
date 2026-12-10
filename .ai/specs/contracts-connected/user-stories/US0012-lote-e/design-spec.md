---
status: draft
us: ["0012", "0013"]
project: contracts-connected
---

# Design spec: Cadastro, espera e falha de leitura (US 0012 e 0013)

Complementa [`spec.md`](./spec.md). Regra de comparação: `.cursor/skills/demand-flow/references/design-spec.md`. Tokens e padrões: [`system-design.md`](../../../../product/system-design/system-design.md). Fonte visual: o protótipo aprovado [`index.html`](../../../../product/prototype/index.html), com `app.js` (funções `renderUpload`, `renderAnalysis`, `renderReview`) e `styles.css`. A UI do produto deve ficar **o mais próxima possível** dele.

## Arquivos locais

| Arquivo | US | Papel |
|---|---|---|
| `prototypes/us0012-template-upload.png` | 0012, 0013 | Alvo de `#/templates/new` (captura headless Playwright, protótipo servido em `http://127.0.0.1:8765`, seletor Preview `As you left it`, hash `#/templates/new`, 2026-12-10) |
| `prototypes/us0013-analysis-reading.png` | 0013 | Alvo de `#/templates/new/analysis` em espera (mesma captura; Preview `Loading — reading the file`) |
| `prototypes/us0013-analysis-failed.png` | 0013 | Alvo de `#/templates/new/analysis` após falha de provider (mesma captura; Preview `Error — no reply from the reading`, modelo Gemini no callout) |

Não há screenshot aprovada no `product.md` para essas telas (Mapa de telas diz "pendente — sem imagem"). As três PNG desta pasta são a referência estável para implementação e QA nesta demanda.

Anotação do autor (seta, retângulo) não é controle da interface. O rodapé fixo "Preview only" não é componente do produto.

## US 0012 — Cadastrar template (`#/templates/new`)

`prototypes/us0012-template-upload.png`

| Região | O que o desenho mostra | Componente do design system ou já existente |
|---|---|---|
| Barra superior fixa | Wordmark "Contracts connected" com disco; `Read files with` e select Gemini, Groq, Demo (Demo marcado) | `AppHeader.vue` (existe) |
| Troca de modo | `Set up a template` (ativo, negrito) e `Create a subcontract` | `ModeTabs.vue` (existe; passa a navegar) |
| Passo | Eyebrow `New template`, `Step 1 of 4`; título serif `Let's prepare your template.`; subtítulo `Start with a subcontract you already use. We'll help you see what can change from one subcontract to the next.` | `StepCounter.vue`, `StepIntro.vue` (existem) |
| Cartão | Kicker `Original document` | `TemplateUploadView.vue` (existe) |
| Avisos | Acima da zona: erro (`Give this template a title…`, `Choose a Word file to continue.`, `We couldn't open that file…`) em vermelho; aviso de Título repetido em amarelo | `Callout.vue` (novo, variantes `danger`, `warning`, `info`; extrair do alerta inline atual) |
| Zona de arquivo | Tracejada; ícone de arquivo; `Drop a Word file here` ou nome do arquivo; `One Word file from your computer.`; botão `Choose a file` | `FileDropzone.vue` (existe) |
| Zona em carga | Giro no lugar do ícone; `Opening your file…` (status); botão desabilitado | `FileDropzone.vue` com `opening` (existe) |
| Campos | `Template title` com placeholder `For example, Northgate subcontract`; `Category (optional)` com `For example, Schools` | `TextField.vue` (existe) |
| Ação | `Read my document →`, desabilitado durante a carga | `ButtonPrimary.vue` (existe) |
| Pré-visualização SuperDoc | Não aparece no protótipo | `DocumentPreview.vue` (existe; ver Variações) |

## US 0013 — Espera (`#/templates/new/analysis`, lendo)

`prototypes/us0013-analysis-reading.png`

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Chrome | Barra superior e troca de modo iguais; **sem** `StepIntro` (`hideIntro`) | `AppHeader.vue`, `ModeTabs.vue`, `StepCounter.vue` (`Step 1 of 4`, eyebrow `New template`) |
| Cartão central | Disco claro com ícone de arquivo; título `We're getting to know your document.`; texto `Looking for details that can change from one subcontract to the next. This takes a moment.` | `AnalysisWait.vue` (novo) |
| Progresso | Trilha com preenchimento; abaixo, frase de status `Reading the document…` que avança | `AnalysisWait.vue`; `role="status"` na frase |
| Controles | Nenhum botão durante a espera (o protótipo tem `back-upload` só como ação interna) | — |

## US 0013 — Falha (`#/templates/new/analysis`, falhou)

`prototypes/us0013-analysis-failed.png`

| Região | O que o desenho mostra | Componente |
|---|---|---|
| Cartão central | Disco vermelho suave com ícone; título `We didn't get a reading back.` | `AnalysisFailed.vue` (novo) |
| Aviso | `<Gemini ou Groq> didn't send a reading back. Your title, category, and file are still here. Choose another option in the corner and read the file again.` (`role="alert"`) | `Callout.vue` `danger` |
| Resumo do que ficou | Três linhas `Title`, `Category` (`None` se vazia), `File` | `AnalysisFailed.vue` (linhas de contador) |
| Ações | `Read the file again →` (primário) e `Back` (texto) | `ButtonPrimary.vue`; botão textual (novo, `ButtonText.vue`) |

## US 0013 — Revisão com nota de amostra (`#/templates/new/review`, só a nota)

A revisão em si é da US 0014. Esta spec fixa apenas a nota exibida quando `standIn` é `true`: callout `info` `This is a sample subcontract. The preview didn't open the words in your file.` acima da decisão, no painel (`renderReview`, `draft.simulated`). Componente: `Callout.vue` `info`. Quando `standIn` é `false` a nota não existe.

## Estados e textos exigidos (referência rápida)

| Situação | Texto em inglês | Onde |
|---|---|---|
| Carga de arquivo | `Opening your file…` | Zona de arquivo |
| Título vazio | `Give this template a title to continue.` | Junto do campo |
| Sem arquivo | `Choose a Word file to continue.` | Acima da zona |
| Arquivo não abre | `We couldn't open that file, so nothing was saved. Your title and category are still here. Choose a Word subcontract and try again.` | Acima da zona |
| Título repetido | `You already have a template with this title. Change it before you save.` | Acima da zona |
| Espera | `We're getting to know your document.` + frases `Reading the document…`, `Looking for what can change…`, `Getting your review ready…` | `analysis` |
| Falha | `We didn't get a reading back.` | `analysis` |
| Amostra | `This is a sample subcontract. The preview didn't open the words in your file.` | `review` |

## Divergências entre desenho e texto da US

| Desenho | Texto da US | O que vale |
|---|---|---|
| Rodapé "Preview only" com seletor de estado | Fora do produto | O texto da US (não implementar) |
| Protótipo: um arquivo que não é dos três não abre no Demo (System Design, nota do Mapa de telas) | US 0013 CA07: o Demo abre e lê como amostra, com nota | O texto da US |
| Protótipo mostra o aviso de Título repetido só como nota e bloqueia no resumo | US 0012 CA03 aceita aviso em "prosseguir para análise ou confirmação" | O texto da US; ver P1 da spec |
| Protótipo: Gemini e Groq sempre falham | US 0013 CA03: falham só quando o modelo não responde | O texto da US |
| Protótipo: frases de status em passos fixos de 520 ms | Espera real do modelo | O texto da US (RF23) |

## Variações propostas

| Ponto do desenho | Variação | Motivo | Dentro das variações permitidas do System Design |
|---|---|---|---|
| Upload com arquivo escolhido | Manter `DocumentPreview` (SuperDoc) abaixo do cartão, como entregue na US 0006 | Aceite da US 0006 já aprovado; protótipo não mostra o Word nessa rota | sim (já aprovada; não altera marca nem fluxo) |
| Modo `Create a subcontract` | Navega para stub `#/contracts/new` com `No template yet.` e link para cadastrar | CA01 e CA06 da US 0013 exigem o select visível no outro modo | sim (texto curto de dica; sem lista de gerados) |
| Espera sem tempo conhecido | Barra enche até 90 % por tempo e só chega a 100 % na resposta; segura 350 ms | O protótipo simula; o produto espera uma chamada real | sim (mesmo componente e tokens) |
| Falha de rede (sem resposta HTTP) | Mesma tela de falha, aviso sem citar provider: `We didn't get a reading back. Your title, category, and file are still here. Read the file again.` | Protótipo só cobre provider sem resposta | sim |
| Ícones | SVG inline 24 px `currentColor` | System Design: sem biblioteca | sim |

## Fora da comparação

- Revisão completa (página, marcas, painel, sim/não), resumo, Template pronto, diálogos: US 0014 e 0015.
- Lista de templates, formulário e download em `#/contracts/new*`: o stub não é comparado.
- Barra "Preview only".
- A pré-visualização SuperDoc, que o protótipo não mostra.
