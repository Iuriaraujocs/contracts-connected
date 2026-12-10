---
status: draft
project: PROJECT
version: 1
---

# System Design: [NOME DO PRODUTO]

> Referência visual e de experiência para o projeto inteiro. Protótipo: [`prototype/index.html`](../prototype/index.html). PRD: [`prd/prd.md`](../prd/prd.md). A stack e a arquitetura de software ficam em [`architecture.md`](../architecture/architecture.md).

## Princípios

- [3 a 5 princípios de experiência que desempatam decisões. Ex.: "a informação do contrato vem antes da ação"]

## Identidade visual

| Item | Valor | Uso |
|---|---|---|
| Cor primária | | |
| Cores de estado (sucesso, alerta, erro, informação) | | |
| Neutros | | |
| Tipografia (família, escala) | | |
| Espaçamento (escala) | | |
| Raio, borda, sombra | | |
| Ícones | | |
| Tom de voz | | |

Contraste mínimo: WCAG AA.

## Tokens

Os tokens são as variáveis CSS de `prototype/styles.css`. Esta tabela aponta o nome, não repete o valor.

| Token | Papel |
|---|---|
| `--color-primary` | |

## Componentes

| Componente | Variações e estados | Onde aparece | Design system de `project.mdc` |
|---|---|---|---|
| | | | componente equivalente, ou "a definir" |

## Padrões de interação

| Situação | Padrão |
|---|---|
| Carregando | |
| Lista vazia | |
| Erro de validação | |
| Erro do servidor | |
| Sucesso | |
| Confirmação de ação destrutiva | |
| Sem permissão | |

## Layout e responsividade

- Grade, larguras de quebra, navegação em cada largura.

## Mapa de telas

| Id da tela | Nome | Funcionalidades do PRD | Screenshot aprovada |
|---|---|---|---|
| `#/` | | F01 | `prototype/screenshots/<id>.png` |

## Fluxos

```mermaid
flowchart LR
  A[Tela] --> B[Tela]
```

## Acessibilidade

- Navegação por teclado, foco visível, rótulos, textos alternativos.

## Variações permitidas

O que a spec de uma US pode variar em relação ao protótipo sem nova aprovação de produto, e o que não pode.

| Pode variar | Não pode variar |
|---|---|
| | Identidade visual, tokens, padrões de interação |

## Histórico de revisões

| Versão | Data | O que mudou | Aprovado por |
|---|---|---|---|
| 1 | YYYY-MM-DD | Versão inicial | |
