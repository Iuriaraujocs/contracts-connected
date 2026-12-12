# Design spec e protótipos

Template: [design-spec-template.md](../assets/design-spec-template.md).

Quem cria é o `spec-analyst`, na fase de spec. O plano, o desenvolvimento e o QA só leem.

## Motivação

O desenho da User Story chega como anexo da US. Solto, ele some do contexto da implementação: o desenvolvedor não tem a imagem estável, e o QA não tem com o que comparar a tela pronta. Sem uma decomposição, "parecer com o protótipo" vira opinião.

## Objetivo

- Guardar cada protótipo da US em `prototypes/`, no diretório da demanda, para consulta posterior.
- Decompor cada imagem em regiões, textos e estados.
- Apontar o componente do design system declarado em `.cursor/rules/project.mdc` que cobre cada região, e o componente que o projeto já tem quando existir. Os tokens e padrões de interação vêm do System Design do produto.
- Registrar onde o texto da US e o desenho não dizem a mesma coisa. Vale o texto da US.
- Dar ao QA uma comparação repetível: componente ausente ou bloco muito diferente reprova; desvio pequeno por limite do design system é tolerado se a tela ficar o mais perto possível do desenho.

## Quando existe

Crie `design-spec.md` e `prototypes/` quando a US tiver protótipo, mock, figura, screenshot ou link de design, ou quando o aceite for de layout de tela.

Não crie os dois vazios numa US sem tela. Se a tela muda e não há imagem, escreva `design-spec.md` com a seção de arquivos dizendo que não há protótipo. Não invente desenho.

## Onde fica

No mesmo diretório de `spec.md`:

```text
.ai/specs/<PROJECT>/user-stories/<PREFIXO><NNNN>-<slug>/
  design-spec.md
  prototypes/
    us<NNNN>-<nome>.png
```

Origem: os arquivos do diretório do item, `.ai/backlog/US<NNNN>-<slug>/` ou `.ai/backlog/BUG<NNNN>-<slug>/`, a tela do protótipo do produto citada em `refs` (`prototype#/<tela>`), ou o link de design citado. Copie para `prototypes/`. Não deixe o protótipo só como link externo.

Tela do protótipo do produto: use a screenshot aprovada em `.ai/product/prototype/screenshots/<id-da-tela>.png`. Se o estado que o item precisa não tiver screenshot, grave uma com o MCP Playwright, headless, sobre o `index.html` local, e diga isso na design spec. Isso é da fase de spec, não do registro do bug no backlog.

Nome do arquivo: `us<NNNN>-figura-<n>.png` quando a US numera figuras; `us<NNNN>-<papel>.png` nos outros casos. No bug, troque o prefixo do arquivo por `bug<NNNN>-`. `artefato` é a tela atual, `prototipo` é o alvo sem número.

Anotação do autor (seta, retângulo, grifo) não é controle da interface. Diga isso na design spec.

## O que a design spec contém

Siga o template. Em cada figura: região, texto visível, estado e o componente do design system ou o componente já existente no projeto. Estilo e script novos só entram quando o design system não cobre o desenho.

Onde o desenho e o texto da US divergem, a seção de divergências registra os dois e afirma que vale o texto. Essa divergência não reprova no QA.

## Variações propostas

O protótipo é referência, não contrato rígido. O `spec-analyst` pode propor variação quando complementa o desenho (estado que o protótipo não mostra, caso de borda, ajuste de usabilidade) ou quando o desenho não cabe na solução. Cada variação fica na seção de variações do template, com o motivo.

Limite: as variações permitidas do System Design. Identidade visual, tokens e padrões de interação não variam numa US. Mudança nisso é revisão do System Design pelo product-flow.

Variação aprovada junto com a spec passa a ser o alvo da comparação do QA naquele ponto, no lugar do desenho.

## Quem usa

| Etapa | Uso |
|---|---|
| Spec | Cria a pasta, copia os anexos e preenche o template |
| Plano | Cada tarefa visual cita o arquivo em `prototypes/` e a seção da design spec que a valida |
| Desenvolvimento | Implementa com o design system e com o que o projeto já tem. A design spec não reabre a solução |
| QA | Compara a tela pronta com a imagem e com a seção correspondente |

## Comparação do QA

Só quando `design-spec.md` existir.

- Componente ou bloco pedido no protótipo que não está na tela, ou que está muito diferente (coluna faltando, diálogo sem o texto, ação fora do grupo desenhado), marca o critério visual como `falhou`.
- Desvio pequeno por limite do design system em relação ao desenho ilustrativo é tolerado. A tela deve ficar o mais perto possível do protótipo.
- Divergência já registrada entre desenho e texto da US segue o texto. Não reprova por copiar o desenho nesse ponto, nem aprova um componente faltante porque o desenho era vago.

Na comparação visual, junte a imagem da tela ao arquivo em `prototypes/`. Outras evidências ficam com o QA, como em [qa.md](qa.md). Se a comparação reprovar, o retorno detalha cada discrepância e a alteração esperada.
