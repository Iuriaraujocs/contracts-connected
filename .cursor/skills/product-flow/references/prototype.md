# Protótipo e System Design

Agent: [ux-designer](../../../agents/ux-designer.md). Template: [system-design-template.md](../assets/system-design-template.md).

Só começa com o PRD aprovado.

## Insumos

- `prd/prd.md`, `GLOSSARY.md` e ADRs
- `prototype/brief.md`: a orientação do humano para esta fase, gravada como chegou. É opcional. Sem orientação, o `ux-designer` propõe e justifica
- preferência visual registrada na entrevista
- a cada rodada de ajuste, o pedido do humano, acrescentado em `prototype/revisions.md`

## Protótipo

Uma página navegável em HTML, CSS e JavaScript puros, sem build, sem framework e sem dependência de rede, que simula o MVP. Abre com dois cliques em `index.html`.

| Arquivo | Conteúdo |
|---|---|
| `index.html` | estrutura e as telas |
| `styles.css` | tokens do System Design em variáveis CSS, e os estilos |
| `app.js` | navegação por hash (`#/<tela>`) e as interações simuladas |
| `data.js` | dados fictícios. Sintéticos, nunca de pessoa real |

Regras:

- Cada tela tem um id estável (`#/contratos`, `#/contratos/novo`). O backlog, as specs e o QA citam a tela por esse id.
- Cada funcionalidade do MVP no PRD aparece em ao menos uma tela, ou o `revisions.md` diz por que não.
- Estados que mudam o desenho aparecem: vazio, carregando, erro, sucesso, sem permissão. Um seletor de estado no rodapé do protótipo serve para isso.
- Texto da interface no idioma do produto e no vocabulário do glossário.
- Sem chamada a API real e sem segredo.
- Integração com Figma ou ferramenta parecida fica para depois. Não use agora.

A cada rodada, o `ux-designer` grava uma imagem por tela em `prototype/screenshots/<id-da-tela>.png`, com o MCP Playwright em modo headless sobre o arquivo local. Sem o MCP, devolve a lista de telas e diz que as imagens faltam. O humano revisa pelas imagens no chat e pelo arquivo, se quiser abrir. Não abra o navegador para ele.

## System Design

Documento de referência visual e de experiência para o resto do projeto: identidade visual, tokens, componentes, padrões de interação, mapa de telas e fluxos. Fica em `system-design/system-design.md`, pelo template.

Ele não decide stack nem arquitetura de software: isso é da fase seguinte. Quando `project.mdc` já tiver um design system declarado, o System Design mapeia os componentes para ele. Quando não tiver, registra o que precisa existir, e a escolha da biblioteca vira insumo da arquitetura.

## Rodadas

1. `prototype-draft`: o `ux-designer` cria ou ajusta protótipo, screenshots, System Design e `revisions.md`.
2. `awaiting-prototype-approval`: mostre no chat as screenshots das telas que mudaram, o mapa de telas e as decisões visuais. A pergunta é a de SKILL.md, Aprovações.
3. Pedido de ajuste: o texto vai para `revisions.md` e para o `ux-designer`, no turno seguinte. Não há limite de rodadas.

Na aprovação, `system-design.md` recebe `status: reviewed`, e `revisions.md` registra a rodada aprovada e a lista de screenshots daquela versão. Essas screenshots são o protótipo aprovado que a spec e o QA usam.
