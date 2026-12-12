---
status: reviewed
project: a-definir
version: 8
---

# System Design: Primeiro contrato

> Referência visual e de experiência para o projeto inteiro. Protótipo: [`prototype/index.html`](../prototype/index.html). PRD: [`prd/prd.md`](../prd/prd.md). A stack e a arquitetura de software ficam em [`architecture.md`](../architecture/architecture.md).
>
> O título é o de trabalho do PRD. O nome do produto no perfil segue `a definir`. O protótipo usa o wordmark Contracts Connected porque é a plataforma que a Renee acabou de assinar, não um nome novo de produto.

## Princípios

- A página do subcontrato vem antes da ação. Ela decide sobre uma frase que está vendo.
- No cadastro, uma decisão por vez. Na geração, os blanks daquele template aparecem juntos, e o documento preenchido só entra depois.
- O que ela manteve como escrito não parece texto reescrito. A leitura só marca frase; não muda a linguagem.
- A ajuda de leitura fica no canto, o tempo todo, e nunca vira etapa. Trocar a opção no meio da revisão não dispara outra leitura.
- Palavras do trabalho dela: template, título, categoria, sim, não, download. Sem tipo de campo, sem conta, sem lista do que ela já baixou.

## Identidade visual

A referência desta aparência é a página pública de features do produto. O layout de marketing, o menu, o formulário de demo, o tracker e os textos de lá não entram. Entra o sistema: fundo branco, tinta navy, ação azul, cartão branco com sombra larga e baixa. Uma aparência só. Clearing, Harbor, Minute e o seletor Look saíram.

Títulos em Montserrat, peso 800, entrelinha apertada, tracking negativo, menores que o hero do site. Corpo e botões na mesma família. O rótulo pequeno (eyebrow) é IBM Plex Mono, 11px, maiúsculas, tracking aberto, na tinta secundária. A página do subcontrato é Source Serif 4, com Georgia se a serifa não carregar, e fica mais quieta que o cartão: folha branca, sombra menor, sem faixa colorida.

O cabeçalho é branco, com uma linha fina embaixo. O wordmark é "Contracts connected", na tinta, com um disco azul em CSS. Não há ponto âmbar nem logo baixado. Uma grade de pontos, mais suave que a do hero, fica só atrás do cabeçalho.

Os dois modos são texto. O ativo está na tinta, peso 700. O outro fica na tinta secundária. Não há pílula preta.

A ação principal é o azul do site, texto branco, raio curto, peso 600, sem sombra e sem salto no hover. O botão escuro secundário é navy, texto branco, mesmo raio. O verde existe só na pílula do que foi aceito ou concluído, não no botão principal.

A frase da vez tem fundo azul bem claro e contorno azul. A que espera tem sublinhado pontilhado na tinta secundária. A que vai mudar tem sublinhado contínuo verde, sem fundo. A que fica escrita tem tracejado numa tinta mais clara, sem fundo. O erro não reaproveita o azul da ação.

Tinta sobre branco e a pílula verde passam de 4,5:1. A tinta secundária é a navy a 60%, um passo mais escura para o texto passar. O botão azul com texto branco é o par do site e fica abaixo de 4,5:1. O tracejado do que fica escrito é a tinta a 40%, um fio, não um texto.

O chrome desta prévia é feito com utilitários Tailwind, e as cores desses utilitários apontam para as variáveis abaixo. Isso é a forma de construir o protótipo, não a escolha de biblioteca do produto. O design system em `project.mdc` segue `a definir`.

| Item | Valor | Uso |
|---|---|---|
| Cor primária | `--color-primary`, `--color-action`, `--color-on-primary` | Ação principal. Texto branco, sem sombra e sem salto. O botão escuro secundário é `--color-navy` (o mesmo papel de `--color-primary-strong`). O fundo suave é `--color-primary-soft`. |
| Frase da vez | `--color-current`, `--color-current-ink`, `--color-current-line` | Fundo azul claro, texto na tinta, contorno azul. |
| Ainda sem decisão | `--color-pending-line` | Sublinhado pontilhado, sem fundo. |
| Vai mudar | `--color-variable-line` | Sublinhado contínuo verde, sem fundo. O texto continua `--color-ink`. |
| Fica escrito | `--color-fixed-line` | Sublinhado tracejado, sem fundo. O texto continua `--color-ink`. |
| Sucesso | `--color-success`, `--color-success-soft`, `--color-success-ink` | Pílula do que foi aceito ou concluído. Não é a cor do botão principal. |
| Alerta | `--color-warning`, `--color-warning-soft`, `--color-warning-ink` | Título repetido e aviso antes de uma saída. |
| Erro | `--color-danger`, `--color-danger-soft`, `--color-danger-ink` | Arquivo que não abre, leitura sem resposta, blank vazio na conferência. |
| Informação | `--color-info-soft`, `--color-info-ink` | Nota de passagem clicável e sugestão incerta. |
| Neutros | `--color-bg`, `--color-paper`, `--color-ink`, `--color-muted`, `--color-line` | Mesa, folha, texto, texto secundário e fios. |
| Tipografia | `--font-ui`, `--font-display`, `--font-mono`, `--font-document` | Montserrat na interface e nos títulos (peso 800, tracking negativo, tamanho em `--size-title`). IBM Plex Mono no rótulo pequeno. Source Serif 4, com Georgia, só na página do subcontrato. Escala: `--size-text`, `--size-small`, `--size-title`. |
| Espaçamento | `--space-1` a `--space-7` | Do fio interno ao respiro de seção. |
| Raio, borda, sombra | `--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-xl`, `--border`, `--shadow-panel`, `--shadow-page` | Pílula em `--radius-sm`, botão em `--radius-md`, cartão em `--radius-lg` e `--radius-xl`. O cartão usa `--shadow-panel`. A folha do documento usa `--shadow-page`, menor. Sem sombra dura e sem salto no hover. |
| Ícones | SVG no próprio HTML, `currentColor` | Seta, voltar, confirmação, arquivo, cadeado, repetir. Sem biblioteca. O que precisa existir é um conjunto pequeno, monocromático, de 24px de viewBox. |
| Tom de voz | Inglês, segunda pessoa, frases curtas | O modelo das frases é o HTML em português. "Merge field" não aparece: ela vê blank, detalhe que muda, manter como está escrito. "Template" permanece, como no modo do HTML. Erro diz o que houve e o que continua na tela. |

Texto de interface não desce do `--size-small`. Tinta, tinta secundária e a pílula verde passam de 4,5:1 sobre o fundo. O botão principal é o par do site, branco sobre azul, e fica abaixo disso. O estado não depende só da cor: contorno, pontilhado, sublinhado contínuo, tracejado e o texto "Still to fill in".

## Tokens

Os tokens são as variáveis CSS de `prototype/styles.css`. Esta tabela aponta o nome, não repete o valor. No protótipo, os utilitários Tailwind (`bg-ink`, `text-paper`, `bg-manila` e os pares de erro, alerta e sucesso) leem essas variáveis. Trocar o valor na variável muda o utilitário junto.

| Token | Papel |
|---|---|
| `--color-bg` | Fundo da mesa |
| `--color-paper` | Folha de interface, cartão e barra superior. O wordmark usa `--color-ink`. O disco ao lado é `--color-action` |
| `--color-ink` | Texto principal e modo ativo |
| `--color-muted` | Texto secundário |
| `--color-line` | Fios e bordas |
| `--color-primary` | Ação principal |
| `--color-primary-strong` | Ação em hover |
| `--color-on-primary` | Texto sobre a ação e sobre o perigo |
| `--color-primary-soft` | Fundo suave da ação e do arquivo escolhido |
| `--color-current` | Fundo da frase da vez |
| `--color-current-ink` | Texto da frase da vez |
| `--color-current-line` | Contorno da frase da vez |
| `--color-pending-line` | Sublinhado do que ainda espera decisão |
| `--color-variable` | Fundo do blank aceito |
| `--color-variable-ink` | Texto do blank aceito |
| `--color-variable-line` | Sublinhado contínuo do blank aceito |
| `--color-fixed` | Fundo do que fica escrito |
| `--color-fixed-ink` | Texto do que fica escrito |
| `--color-fixed-line` | Sublinhado tracejado do que fica escrito |
| `--color-success` | Ícone e ênfase de sucesso |
| `--color-success-soft` | Fundo de sucesso |
| `--color-success-ink` | Texto de sucesso |
| `--color-warning` | Ênfase de alerta |
| `--color-warning-soft` | Fundo de alerta |
| `--color-warning-ink` | Texto de alerta |
| `--color-danger` | Vermelho vivo padrão para ação destrutiva (fundo do botão destrutivo) e ênfase de erro |
| `--color-danger-hover` | Hover do botão destrutivo |
| `--color-danger-soft` | Fundo de erro |
| `--color-danger-ink` | Texto de erro |
| `--color-info-soft` | Fundo de nota |
| `--color-info-ink` | Texto de nota |
| `--font-ui` | Interface |
| `--font-display` | Títulos de etapa |
| `--font-document` | Página do subcontrato |
| `--size-text` | Corpo |
| `--size-small` | Rótulo, dica, botão |
| `--size-title` | Título de etapa |
| `--space-1` | 1 da escala |
| `--space-2` | 2 da escala |
| `--space-3` | 3 da escala |
| `--space-4` | 4 da escala |
| `--space-5` | 5 da escala |
| `--space-6` | 6 da escala |
| `--space-7` | 7 da escala |
| `--radius-sm` | Marca na frase |
| `--radius-md` | Campo e botão |
| `--radius-lg` | Escolha e arquivo |
| `--radius-xl` | Cartão, painel e diálogo |
| `--border` | Fio padrão |
| `--shadow-panel` | Cartão e painel |
| `--shadow-page` | Folha do subcontrato |
| `--focus` | Anel de foco |
| `--layout-max` | Largura máxima do miolo |
| `--panel-width` | Coluna da decisão |
| `--preview-h` | Altura da barra de protótipo, só no arquivo de prévia |

## Componentes

O design system em `project.mdc` está `a definir`. Esta tabela diz o que a interface precisa. A biblioteca fica para a arquitetura.

| Componente | Variações e estados | Onde aparece | Design system de `project.mdc` |
|---|---|---|---|
| Barra superior | Wordmark e o select "Read files with" (Gemini, Groq, Demo). Sem avatar e sem ajuda. | Todas as telas, fixa no topo | a definir |
| Troca de modo | Dois botões: Set up a template, Create a subcontract. Um ativo. | Abaixo da barra, fora do passo | a definir |
| Progresso | Etapa N de 4 no cadastro; N de 3 na geração. A leitura não é etapa. | Cadastro e geração | a definir |
| Título de etapa | Serif, uma frase, um subtítulo | Cada tela de fluxo | a definir |
| Campo de texto | Rótulo, opcional, inválido, dica | Título, categoria, nome e descrição, formulário | a definir |
| Área de texto | Várias linhas, para escopo e descrição | Sugestão incerta, blank adicional, escopo | a definir |
| Botão primário | Repouso, hover, desabilitado | Ler, confirmar, salvar, escolher, baixar | a definir |
| Botão secundário | Repouso, desabilitado | Voltar um blank, revisar de novo | a definir |
| Botão textual | Repouso | Voltar, cadastrar outro, remover | a definir |
| Botão de perigo | Repouso | Sair sem salvar, remover template | a definir |
| Zona de arquivo | Vazia, com arquivo, arrastando, erro | `#/templates/new` | a definir |
| Escolha de arquivo | Arrastar ou escolher um Word no computador. Os três documentos de exemplo não são botões. O nome do arquivo reconhece qual leitura usar. | `#/templates/new` | a definir |
| Página do subcontrato | Cabeçalho, corpo, rodapé no fluxo da página. Marcas. | Revisão, resumo, conferência | a definir |
| Marca | Pendente, da vez, aceita, fixa, vazia. O mesmo blank em todas as ocorrências, inclusive cabeçalho e rodapé. | Página do subcontrato | a definir |
| Passagem clicável | Repouso, hover. Só no resumo, e só se ainda não for blank. | `#/templates/new/summary` | a definir |
| Painel de decisão | Contador Blank N de M, pergunta sim/não. O clique em sim ou não grava e abre o próximo. No último, abre o resumo. Sem botão de confirmar para avançar. | `#/templates/new/review` | a definir |
| Escolha sim/não | Repouso, selecionada. Sem tipo. | Revisão | a definir |
| Sugestão incerta | Nome e descrição editáveis, a mesma pergunta sim/não | Revisão, quando a sugestão não fecha o nome | a definir |
| Contagem | Blanks que mudam, mantidos como escritos, adicionais | Resumo e template pronto | a definir |
| Cartão de template | Título, categoria se houver, quantidade de blanks. Escolher e remover. | `#/contracts/new` | a definir |
| Formulário | Campos juntos, valor já vindo do arquivo. Valor por extenso só como linha lida. | `#/contracts/new/fill` | a definir |
| Aviso | Erro, alerta, sucesso, informação | Arquivo, leitura, título, blank vazio, salvo, download | a definir |
| Espera | Barra e uma frase de status. Não é etapa. | `#/templates/new/analysis` | a definir |
| Vazio | Nenhum template, caminho para cadastrar | `#/contracts/new` | a definir |
| Diálogo | Nome e descrição; confirmar saída; confirmar remoção. Escape fecha. Foco preso. | Resumo e listas | a definir |
| Barra "Preview only" | Seletor de estado. Não é componente do produto. | Só o arquivo do protótipo | não entra no produto |

## Padrões de interação

| Situação | Padrão |
|---|---|
| Carregando | A leitura do arquivo é uma espera curta na mesma etapa 1. A frase muda: lendo, procurando o que pode mudar, preparando a revisão, pronto. Demo segue para a revisão. Gemini e Groq, neste protótipo, não respondem: a espera termina no erro. |
| Lista vazia | Em criar subcontrato, sem template salvo: "No template yet." e um caminho para cadastrar. Não há lista de subcontratos gerados em nenhum estado. |
| Erro de validação | Título vazio, arquivo ausente, nome ou descrição vazios num blank incerto ou adicional, nenhum blank aceito, blank vazio na conferência. A mensagem fica junto do campo ou acima da ação, em linguagem humana. Salvar e baixar ficam desligados quando a regra exige. |
| Erro do servidor | Não há servidor neste desenho. Falha de leitura (Gemini ou Groq sem resposta) e arquivo que não abre usam o mesmo aviso humano: o que aconteceu e o que continua na tela. Título, categoria e arquivo permanecem. Nada é gravado antes de salvar. |
| Sucesso | Template salvo, com caminho para criar um subcontrato ou cadastrar outro. Na conferência, com todo blank preenchido, o download fica disponível. Depois do download, uma linha diz que o arquivo fica com ela e que não há lista. |
| Confirmação de ação destrutiva | Sair do cadastro antes de salvar descarta as decisões; os templates já salvos ficam. Sair da geração no meio descarta o que foi digitado; o template e os valores de origem ficam. Remover um template tira o título da lista e não recolhe o arquivo já baixado. O botão seguro é o primário; sair ou remover é o botão de perigo. |
| Sem permissão | Não se aplica. O MVP não tem login nem outra empreiteira. Não há tela de acesso. |
| Trocar a leitura | O select fica no canto. O valor entra ao ler o arquivo, ao tentar de novo depois de uma falha, e ao sugerir nome e descrição de um blank incerto ou marcado à mão. Trocar no meio da revisão sim/não não relê sozinho. |
| Um blank por vez | O clique em sim ou não grava a decisão e abre o blank seguinte. No último, abre o resumo. Não há botão Confirm and continue. Voltar preserva a decisão. Clicar uma marca abre aquele blank. Se algum ficou sem resposta, a revisão volta nele. |
| Blank adicional | No resumo, clicar uma passagem ainda não marcada abre nome e descrição, sem tipo. Demo sugere os dois. Gemini ou Groq sem sugestão deixam ela escrever; o que já foi decidido permanece. |
| Valor por extenso | Não é campo. Acompanha o valor em dólares na mesma frase da página e numa linha só de leitura no formulário. |
| Sair antes de salvar | O rascunho não entra na escolha. Recarregar no meio também descarta. O template confirmado permanece neste navegador, nesta empreiteira, sem login. |
| Geração | O card mostra título, categoria se houver e quantos blanks preencher. O formulário abre vazio. O valor do arquivo de origem fica no template e não entra no campo. A conferência vem depois. Voltar ao formulário preserva o que foi digitado. Voltar aos cards descarta o que foi digitado nesta geração. |

## Layout e responsividade

- Miolo até `--layout-max`, com respiro lateral.
- No cadastro em revisão e no resumo, a página fica à esquerda e o painel à direita (`--panel-width`), com folga entre os dois. A frase da vez vem para o centro da página, sem levar o painel junto. As frases que ainda esperam ficam mais quietas. Embaixo do conjunto, Voltar fica à esquerda e a frase "You can go back and change any decision." lembra que a decisão não é definitiva. Não há atalho que pule um blank ainda sem sim ou não.
- Abaixo de 900px, o painel vem primeiro e a página em seguida, numa coluna. A decisão não fica escondida debaixo de uma página longa.
- Abaixo de 640px, título e categoria, o formulário, o bloco de assinaturas e a ficha do projeto ficam numa coluna. O cartão de template e o rodapé de etapa empilham.
- A barra superior permanece visível ao rolar, com o select no canto.
- Cabeçalho e rodapé do subcontrato entram no fluxo da folha. Número do subcontrato, nome do projeto e nome do subempreiteiro se repetem ali e não podem ficar por baixo do texto.
- A barra "Preview only" é fixa na base só neste arquivo. O produto não a tem. O miolo reserva `--preview-h` para ela não cobrir o download.

## Mapa de telas

Os estados vazio, carregando, erro e sucesso reaproveitam estas telas. Não há rota extra para eles. O seletor "Preview only" mostra o desenho sem gravar template.

| Id da tela | Nome | Funcionalidades do PRD | Screenshot aprovada |
|---|---|---|---|
| `#/templates/new` | Cadastrar template | F01, F02 | pendente — sem imagem |
| `#/templates/new/analysis` | Lendo o arquivo | F02 | pendente — sem imagem |
| `#/templates/new/review` | Revisão, um blank por vez | F03, F02 | pendente — sem imagem |
| `#/templates/new/summary` | Resumo e blank adicional | F04 | pendente — sem imagem |
| `#/templates/new/ready` | Template pronto | F04, F05 | pendente — sem imagem |
| `#/contracts/new` | Escolher template, ou vazio | F05, F06 | pendente — sem imagem |
| `#/contracts/new/fill` | Preencher os blanks | F06 | pendente — sem imagem |
| `#/contracts/new/review` | Conferir e baixar | F07 | pendente — sem imagem |

F01 a F07 aparecem. Não há tela de permissão. A análise que volta sem nenhum blank usa a mesma tela de resumo, com as passagens clicáveis; os três arquivos de exemplo sempre produzem sugestões no Demo, e um arquivo que não é um deles não abre. Como o Demo marcaria outro arquivo segue pergunta em aberto no PRD.

## Fluxos

```mermaid
flowchart LR
  upload["#/templates/new"] --> wait["#/templates/new/analysis"]
  wait --> review["#/templates/new/review"]
  wait --> fail["Leitura sem resposta"]
  fail --> upload
  review --> review
  review --> summary["#/templates/new/summary"]
  summary --> review
  summary --> ready["#/templates/new/ready"]
  ready --> choose["#/contracts/new"]
  ready --> upload
```

```mermaid
flowchart LR
  choose["#/contracts/new"] --> empty["Sem template"]
  empty --> upload["#/templates/new"]
  choose --> fill["#/contracts/new/fill"]
  fill --> check["#/contracts/new/review"]
  check --> fill
  check --> file["Download"]
```

O select Gemini, Groq e Demo fica fora dos dois fluxos. A geração não o usa.

## Acessibilidade

- Há um salto para o conteúdo. O foco visível usa `--focus`.
- Rótulos ligados aos campos. O título repetido e o título vazio apontam o aviso com `aria-describedby`.
- As marcas da revisão são botões. A da vez tem `aria-current`.
- Sim e não são botões. O clique grava a decisão e abre o campo seguinte. No último campo, abre o resumo. Não há um segundo botão para confirmar o avanço.
- O diálogo tem título, fecha com Escape e prende o Tab.
- A espera da leitura e o sucesso do download usam região de status. Erro usa alerta.
- O estado da marca não depende só da cor.
- Idioma da interface: inglês (`lang="en"`). O subcontrato de exemplo também está em inglês.

## Variações permitidas

O que a spec de uma US pode variar em relação ao protótipo sem nova aprovação de produto, e o que não pode.

| Pode variar | Não pode variar |
|---|---|
| O texto curto de uma dica, desde que continue em inglês e sem jargão de tipo, merge field, conta ou lista de gerados | Identidade visual, tokens e os quatro desenhos da marca |
| A ordem de tabulação interna de um diálogo, se o foco continuar preso e o Escape continuar fechando | Os dois modos, a leitura fora do passo a passo, um blank por vez, formulário antes do documento |
| O ícone, se continuar monocromático e no mesmo tamanho | O select no canto, as opções Gemini, Groq e Demo, e o fato de trocar no meio da revisão não reler |
| | Sem login, sem avatar de conta, sem link de ajuda, sem tipo de campo, sem lista de subcontratos gerados |
| | Título único, saída antes de salvar descarta, download só com todo blank preenchido, valor por extenso não digitado |

## Histórico de revisões

| Versão | Data | O que mudou | Aprovado por |
|---|---|---|---|
| 1 | 2026-12-10 | Versão inicial, junto da rodada 1 do protótipo | |
| 2 | 2026-12-10 | Mesa manila, tinta de carimbo, lápis de graxa na frase da vez, Fraunces, Atkinson Hyperlegible e Source Serif 4. O chrome do protótipo passa a utilitários Tailwind ligados a estes tokens. Sem mudança de fluxo. | |
| 3 | 2026-12-10 | O HTML de referência volta a mandar na UX: barra clara, folha como objeto, painel ao lado com folga, rodapé da revisão com volta e a frase de que a decisão pode mudar. A prancheta, o clipe e o lápis de graxa ficam. Sem atalho de pular blank. | |
| 4 | 2026-12-10 | O bilhete da decisão leva uma fita na cor da frase da vez e a contagem do blank. A frase da vez entra no centro da prancheta. As que ainda esperam ficam mais quietas. | |
| 5 | 2026-12-10 | A escolha de arquivo é arrastar um Word do computador. Os três exemplos não são botões. O clique em sim ou não abre o blank seguinte, sem Confirm and continue. | |
| 6 | 2026-12-10 | Três aparências leves na faixa Preview only: Clearing, Harbor e Minute. Clearing abre. Funções iguais. | |
| 7 | 2026-12-10 | Uma aparência só, a do site: navy, azul de ação, Montserrat, disco no wordmark. Look, Clearing, Harbor e Minute saem. Funções iguais. | humano |
| 8 | 2026-12-12 | Na geração, o formulário abre vazio. O valor do arquivo de origem permanece no template. | humano |
