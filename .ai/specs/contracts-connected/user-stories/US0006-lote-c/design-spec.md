---
status: draft
us: ["0006"]
project: contracts-connected
---

# Design spec: Template upload and provider chrome (US 0006)

Complementa [`spec.md`](./spec.md). Tokens e padrões: [`.ai/product/system-design/system-design.md`](../../../../product/system-design/system-design.md). Protótipo de referência: [`.ai/product/prototype/index.html`](../../../../product/prototype/index.html).

## Arquivos locais

| Arquivo | US | Papel |
|---|---|---|
| `prototypes/us0006-template-upload.png` | 0006 | Alvo da tela `#/templates/new` (captura headless Playwright sobre o protótipo local, 2026-12-10) |

Anotação do autor no protótipo (seta, retângulo) não é controle da interface.

## US 0006 — Template upload (`#/templates/new`)

`prototypes/us0006-template-upload.png`

| Região | O que o desenho mostra | Componente do design system ou já existente |
|---|---|---|
| Barra superior fixa | Wordmark "Contracts connected" com disco azul; label "Read files with" e `<select>` com Gemini, Groq, Demo (Demo selecionado no protótipo) | `AppHeader` (novo) — tokens `--color-paper`, `--color-ink`, `--color-line`, `--color-action`; fontes Montserrat / IBM Plex Mono conforme System Design |
| Troca de modo | Dois botões texto: "Set up a template" (ativo) e "Create a subcontract" (secundário) | `ModeTabs` (novo) — ativo `text-ink font-bold`, inativo `text-muted font-medium` |
| Cabeçalho da etapa | Eyebrow "New template"; título "Let's prepare your template."; subtítulo serif explicando o fluxo | `StepIntro` (novo) — `--font-display`, `--size-title`, corpo `--size-text` |
| Progresso | "Step 1 of 4" | `StepCounter` (novo) |
| Cartão principal | Kicker "Original document"; zona de arquivo com ícone, "Drop a Word file here", dica "One Word file from your computer.", botão "Choose a file" | `FileDropzone` (novo) — `--radius-lg`, borda `--color-line`, fundo suave em hover `--color-primary-soft` |
| Campos | "Template title" (obrigatório); "Category (optional)" | `TextField` (novo) — `--radius-md`, erro com `--color-danger` |
| Ação primária | Botão "Read my document →" | `ButtonPrimary` (novo) — `--color-action`, texto branco, `--radius-md` |
| Área SuperDoc | O protótipo desta rota **não** mostra o Word ainda; o CA da US pede inspeção ao selecionar DOCX | `DocumentPreview` (novo) — contêiner abaixo da zona de arquivo ou ao lado em `lg`+, folha `--color-paper`, sombra `--shadow-page`, fonte `--font-document`. Ver **Variações propostas**. |

## Divergências entre desenho e texto da US

| Desenho | Texto da US / PRD | O que vale |
|---|---|---|
| Rodapé fixo "Preview only" com select de estados de demo | Fora do produto; só existe no HTML de protótipo | **Texto da US** — não implementar o rodapé de prévia na entrega Vue |
| Nesta rota o Word só aparece nas telas de revisão no protótipo | CA02 exige SuperDoc na área de inspeção ao escolher DOCX na UI | **Texto da US** — preview SuperDoc nesta tela após seleção de arquivo |
| Ordem visual no protótipo: arquivo, título, categoria, botão ler | Alinhado ao PRD revisão 3 | Sem divergência funcional |

## Variações propostas

| Ponto do desenho | Variação | Motivo | Dentro das variações permitidas do System Design |
|---|---|---|---|
| Documento na mesma tela de upload | Ao selecionar arquivo, abrir painel `DocumentPreview` (SuperDoc) **abaixo** do cartão de upload, largura máxima `--layout-max`, sem entrar na rota de revisão | Protótipo não ilustra o estado; CA02 é explícito; evita escopo de revisão (US 0014+) | sim |
| Modo "Create a subcontract" | Botão visível mas desabilitado ou navega para rota stub "Coming soon" sem quebrar o layout | Mantém chrome do protótipo sem implementar geração (US 0008+) | sim |
| Ícones em botões | SVG inline 24px `currentColor`, mesmos pictogramas do protótipo (seta, arquivo) | System Design exige SVG sem biblioteca | sim |

Sem outras variações.

## Fora da comparação

- Telas `#/templates/new/analysis`, revisão, resumo, ready (fluxo completo F02–F04).
- Listagem de templates em `#/contracts/new`, formulário de geração, download Word.
- Diálogos modais de saída e remoção.
- O QA desta US compara só o chrome persistente (header + modos) e a tela de upload com arquivo selecionado + SuperDoc visível, não o fluxo pós-"Read my document".