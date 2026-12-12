# Revisões do protótipo

## Rodada 1 — 2026-12-10

Pedido: primeira rodada. Sem pedido extra de ajuste. O protótipo navegável e o System Design saem do PRD versão 2 e de `contracts_connected_ux_prototype.html`.

O que foi criado:

- Protótipo em HTML, CSS e JavaScript puros, sem framework, build, CDN, fonte remota ou chamada de rede. Abre por `index.html`.
- Dois modos, Set up a template e Create a subcontract. Sem login, sem avatar de conta e sem link de ajuda.
- Select Read files with (Gemini, Groq, Demo) no canto, visível o tempo todo, fora do passo a passo. Trocar no meio da revisão não relê. O Demo percorre até o fim. Gemini e Groq, nesta prévia, não respondem: a mensagem é humana e título, categoria e arquivo permanecem.
- Cadastro: uma tela com título, categoria opcional e um arquivo; espera curta; revisão um blank por vez, com a frase da vez em destaque diferente; pergunta sim/não, sem tipo; sugestão incerta deixa editar nome e descrição; resumo com contagens, revisar de novo, salvar, clique numa passagem para blank adicional só com nome e descrição; tela de template pronto.
- Geração: card com título, categoria e quantidade de blanks; formulário com os blanks juntos e o valor do arquivo de origem; conferência do documento; voltar preserva os valores; download só quando todo blank tem valor. O valor por extenso não se digita. Não há lista de subcontratos gerados.
- Sair no meio do cadastro, antes de salvar, descarta. O template confirmado permanece ao trocar de modo e depois de recarregar, neste navegador.
- Os três subcontratos de exemplo são Gulfstream Mechanical, Summit Ridge Electric e Palmetto Drywall, com as cláusulas que se repetem e os valores de cada arquivo. Nenhum é recomendado. O documento fictício do HTML de referência não entra no lugar deles.
- O seletor Preview only, no rodapé, mostra vazio, carregando, erro (arquivo que não abre, leitura sem resposta, título repetido, blank vazio na conferência) e sucesso (template salvo e download disponível). Sem permissão não se aplica: não há tela de acesso. Esse seletor não grava template.

Telas e ids:

| Rota | Id no HTML | Funcionalidades |
|---|---|---|
| `#/templates/new` | `screen-templates-new` | F01, F02 |
| `#/templates/new/analysis` | `screen-templates-new-analysis` | F02 |
| `#/templates/new/review` | `screen-templates-new-review` | F03, F02 |
| `#/templates/new/summary` | `screen-templates-new-summary` | F04 |
| `#/templates/new/ready` | `screen-templates-new-ready` | F04, F05 |
| `#/contracts/new` | `screen-contracts-new` | F05, F06 |
| `#/contracts/new/fill` | `screen-contracts-new-fill` | F06 |
| `#/contracts/new/review` | `screen-contracts-new-review` | F07 |

F01 a F07 têm tela. A análise que responde sem nenhum blank não ganhou rota própria: o resumo já deixa marcar uma passagem à mão. Os três arquivos de exemplo sempre produzem sugestões no Demo. Um arquivo que não é um deles não abre. Como o Demo marcaria outro arquivo continua pergunta em aberto no PRD, e esta rodada não inventa a regra.

Screenshots: nenhuma. Não há MCP cujo nome contenha `playwright`. Nenhuma imagem foi inventada. As telas acima ficam sem arquivo em `screenshots/`.

O que esta rodada não decide:

- O nome do produto e o identificador do repositório seguem `a definir`. O wordmark é o da plataforma do brief.
- Qual opção vem selecionada no produto. A prévia abre em Demo para o caminho completo existir sem rede.
- O arquivo baixado nesta prévia é um texto no lugar do Word. O botão diz Download Word file, como o produto. A barra Preview only avisa o substituto.

O specimen de sucesso do download usa o arquivo da Palmetto mais os dados da Bayside que o brief traz. O nome curto de escopo "Concrete" existe só nesse specimen. No fluxo, o formulário abre com o valor do arquivo escolhido, e ela altera o que for o caso da Bayside. O produto não escolhe o arquivo nem preenche a Bayside sozinho.

## Rodada 2 — 2026-12-10

Pedido: instalar a skill `frontend-design` da Anthropic e usá-la na construção do protótipo, com Tailwind.

O que mudou, só na superfície:

- A skill ficou em `.cursor/skills/frontend-design/SKILL.md`. O download ao vivo do repositório da Anthropic foi bloqueado neste ambiente. O texto instalado é o da skill publicada, como conhecida: pensar uma direção e executá-la, sem a estética genérica de interface gerada. Não houve arquivo baixado byte a byte.
- Direção: mesa de trailer de obra, caderno de campo. Papel manila pautado, ação em tinta de carimbo, lápis de graxa só na frase da vez, cópia-carbono no blank aceito, grafite no que fica escrito, oxblood no erro.
- Tipografia: Fraunces nos títulos, Atkinson Hyperlegible na interface, Source Serif 4 na página do subcontrato. As três e o Tailwind vêm de rede (`fonts.googleapis.com`, `cdn.tailwindcss.com`). A prévia deixa de abrir sem rede.
- O chrome (barra, modos, cartões, painel, botões, campos, diálogo, barra Preview only) usa utilitários Tailwind. As cores desses utilitários apontam para as variáveis de `styles.css`. `styles.css` guarda os tokens, a folha do subcontrato, as marcas e o movimento de entrada. Tailwind nesta prévia não é escolha de biblioteca do produto. `project.mdc` segue `a definir`.
- Rotas, ids, dados, F01 a F07, select de leitura, Demo como abertura, download em texto e a regra de que "Concrete" só existe no specimen não mudaram.

Telas afetadas: as oito da rodada 1. O fluxo é o mesmo.

Screenshots: nenhuma. Continua sem MCP de Playwright. Nenhuma imagem foi inventada.

Contraste medido nesta paleta, texto sobre fundo: o mais baixo é o texto secundário sobre a mesa, 5,66:1, acima de 4,5:1. A frase da vez, o aceito, o recusado, o erro, o alerta e o texto claro sobre a barra escura passam de 4,5:1.

## Rodada 3 — 2026-12-10

Pedido: usar `contracts_connected_ux_prototype.html` como referência de UX, com liberdade de criação.

O que a referência manda, e esta rodada segue:

- A folha do subcontrato é o objeto da tela. A barra superior fica clara, com o wordmark `contracts.connected` e o ponto na cor da frase da vez. O select Read files with continua no canto. Sem ajuda e sem avatar.
- Na revisão, a página fica à esquerda, numa prancheta, e o painel da decisão à direita, com folga. O painel não cobre a página.
- Embaixo do conjunto: Voltar, e a frase "You can go back and change any decision." O botão Concluir revisão do HTML de referência, que pula blanks ainda sem sim ou não, não entra. A última confirmação do painel é que abre o resumo.
- O envio começa pela área de soltar o arquivo. Título e categoria vêm depois. A frase de que o arquivo original não muda fica debaixo da ação. Os três exemplos continuam, como "Or open an example", porque a prévia não lê um Word de verdade.
- A espera diz "We're getting to know your document."

O que ficou da liberdade de criação: prancheta manila com clipe, lápis de graxa na margem e na frase da vez, cópia-carbono, grafite, oxblood, Fraunces, Atkinson Hyperlegible e Source Serif 4. A paleta azul do HTML de referência e o documento da Bayside Construction Group não entram.

Telas afetadas: as oito. O fluxo e os ids não mudaram.

Screenshots: nenhuma. Continua sem MCP de Playwright.

## Rodada 4 — 2026-12-10

Pedido: o protótipo não precisa seguir os documentos de referência à risca. Se a leitura deles demorar, simular outro.

Um arquivo cujo nome não é um dos três exemplos não tenta ser lido. A espera continua curta e abre um subcontrato de amostra (Cedar Lane Painting, Cypress Yard Equipment Shed). A tela avisa que as palavras do arquivo não foram abertas. Os três exemplos da pasta continuam com o texto de cada um. O estado de erro "o arquivo não abre" segue só no seletor Preview only.

Na tela de envio, "Use a sample subcontract instead" abre o subcontrato de amostra sem passar pelos três arquivos de referência. Essa leitura é mais curta que a dos exemplos.

## Rodada 5 — 2026-12-10

Pedido de novo: o HTML de referência é a UX, com liberdade de criação.

A revisão guiada daquele arquivo é o momento que a prévia agora enfatiza. A página continua à esquerda e a decisão à direita. O painel vira um bilhete com uma fita na cor da frase da vez, e uma barra mostra o blank N de M. As frases que ainda esperam ficam mais quietas; a da vez permanece marcada. Ela entra no centro da prancheta, e o bilhete não sai do lugar. O atalho que pula uma decisão continua de fora.

## Rodada 2 — ajuste — 2026-12-10

Pedido: a página que escolhe o arquivo tem que ser um drag and drop de um arquivo no computador, não escolher um dos três já salvos. Os três são só exemplos de documentos, não opções prontas. A página inicial deve ser só a escolha do arquivo, seguida de título e categoria. Em documentos longos, ter que selecionar a opção e depois clicar em Confirm and continue ficou maçante. Ao clicar na opção, já partir para o próximo field.

O que mudou:

- `#/templates/new`: a área de arrastar um Word, com Choose a file dentro dela, depois o título e a categoria opcional. Saíram a lista "Or open an example", os três botões e "Use a sample subcontract instead".
- O nome do arquivo, se for um dos três descritos em `data.js`, continua usando a leitura daquele documento. Um arquivo que não abre mostra a mensagem humana e não grava template. Não há parser de docx.
- Na revisão, Yes, this changes e No, keep it as written gravam a decisão e abrem o campo seguinte. No último, o clique abre o resumo. Saíram Confirm and continue e Finish review. Sugestão incerta continua com nome e descrição editáveis; o sim usa o que está na tela e só avança se os dois estiverem preenchidos. Voltar preserva as decisões. Sem tipo.
- O seletor Preview only não dependia da lista. Os estados de vazio, espera, erro e sucesso continuam nas mesmas telas.

Telas afetadas: `screen-templates-new`, `screen-templates-new-review`.

Screenshots: nenhuma. Não há MCP de Playwright.

## Rodada 3 — 2026-12-10

Pedido: um arquivo Word do computador sempre caía em “We couldn't open that file…”, mesmo sendo docx. A prévia só aceitava o nome exato de Gulfstream, Summit Ridge ou Palmetto.

O que mudou:

- `.doc` e `.docx`, em qualquer capitalização, entram ao arrastar ou pelo Choose a file. Essa mensagem não aparece para eles.
- Nome igual a um dos três de `data.js`: a leitura daquele documento, `simulated` falso.
- Outro Word: o nome que a pessoa trouxe fica, a leitura é a `stand-in` já descrita em `data.js`, `simulated` verdadeiro. A nota da revisão continua: “This is a sample subcontract. The preview didn't open the words in your file.” O fluxo segue até o template pronto. Isso é limite da prévia, não regra nova de produto, e não responde como o Demo marcaria um arquivo fora dos três.
- txt, pdf e imagem continuam na mensagem humana. Nada é gravado. Título e categoria ficam.
- Preview only `error-file` segue com um arquivo que não é Word (`site-notes.txt`).

Telas afetadas: `screen-templates-new` e, no Word de nome desconhecido, a revisão que mostra a nota. O restante do fluxo não mudou.

Screenshots: nenhuma. Sem browser.

## Rodada 4 — 2026-12-10

Pedido: uma opção de aceitar todos os fields de uma vez, para facilitar o teste. A Renee continua decidindo um campo por vez. Isso não é regra de produto.

O que mudou:

- Na faixa fixa do rodapé, ao lado de Preview only, entrou o botão Accept all blanks. Não está no painel da revisão. A faixa continua dizendo que não faz parte do produto.
- O botão só fica ativo em `#/templates/new/review`, com rascunho na fase review. Fora disso, inclusive nos estados do seletor Preview only, fica desabilitado.
- O clique grava sim (`variable`) em cada field sugerido. Field incerto sem edição recebe o nome e a descrição já sugeridos, sem pedir os dois. Em seguida abre o resumo, e as contagens de variáveis batem com esses sim. Blanks adicionais já marcados permanecem.
- Yes e No de um campo só não mudaram. Sem tipo.

Telas afetadas: a faixa Preview only e, como destino do teste, `screen-templates-new-summary`.

Screenshots: nenhuma. Sem browser.

## Rodada 5 — 2026-12-10

Pedido: as funcionalidades estão ok. O estilo está carregado. Quer um visual mais leve, moderno e sério, com alternativas, usando a skill `frontend-design`.

Método: a skill pede uma direção clara e execução contida quando o tom é sério. O limite da prévia ganha do pedido de fonte nova: nenhuma rede a mais. Atkinson Hyperlegible, Fraunces e Source Serif 4, já presentes, se redistribuem. Sem Inter, Roboto, Arial, Space Grotesk ou gradiente roxo.

O que saiu do desenho anterior, nas três: papel manila, selo âmbar, sombra dura, título enorme, borda grossa, fita e clipe.

| Aparência | Por que é leve e séria | Tipografia | Cor | Espaço | O que se lembra |
|---|---|---|---|---|---|
| Clearing | A interface quase some. A serifa fica só no contrato. | Atkinson Hyperlegible na interface e nos títulos. Source Serif 4 no documento. | Cinza frio, branco, tinta ardósia. A frase da vez é um véu azul com contorno. | Mais ar. Sombra só de folha. | A página serifada numa sala cinza. |
| Harbor | Branco e verde-tinta, como um escritório de confiança, sem carimbo. | Fraunces nos títulos, menor que antes. Atkinson na interface. Source Serif 4 no documento. | Ação em verde escuro. A frase da vez é aço, para não se confundir com o blank aceito. | Ar médio. Sombra difusa. | Silêncio branco e verde. |
| Minute | Quase sem raio e sem sombra, como um livro de atas. | Fraunces ainda menor. Atkinson na interface. Source Serif 4 no documento. | Pedra clara e carvão. Cobre só na frase da vez. | Mais junto. Cantos retos. | O cobre na frase que ela decide. |

Clearing abre selecionada. Trocar Look na faixa Preview only repinta na hora, em qualquer rota, sem mexer em rascunho, decisões ou templates. Pendente continua pontilhado, a da vez tem contorno, a que muda tem sublinhado contínuo e a que fica escrita tem tracejado. Texto sobre fundo passa de 4,5:1.

Funções, rotas, ids, textos do fluxo, Accept all blanks e o select de provider não mudaram.

Telas afetadas: a aparência de todas. O seletor Look entrou na faixa Preview only.

Screenshots: nenhuma. Sem browser.

## Rodada 6 — 2026-12-10

Pedido: as funções continuam. O humano cancelou Clearing, Harbor e Minute e mandou seguir o visual de contractsconnected.com/features, sem copiar o layout de marketing, o menu, o formulário de demo, o tracker ou os textos.

O que mudou: uma aparência só. Fundo branco, tinta navy, título Montserrat peso 800 com tracking negativo, corpo e botões na mesma família, rótulo pequeno em IBM Plex Mono. O link de fontes que já existia passou a pedir essas famílias e a serifa do documento, no mesmo host. Sem outro link de rede.

Cabeçalho branco, linha fina, wordmark "Contracts connected" e um disco azul. Sem ponto âmbar. Pontos da grade só atrás do cabeçalho, mais suaves que o hero. Os modos são texto; o ativo fica em navy, peso 700. O botão principal deixa de ser preto: azul, texto branco, raio curto, peso 600, sem sombra e sem salto. O secundário é navy com texto branco. Verde só na pílula do que foi aceito ou concluído.

A frase da vez tem fundo azul claro e contorno azul. Pendente é pontilhado, variável é sublinhado contínuo verde, fixo é tracejado. O documento continua folha branca em Source Serif 4, mais quieta que o cartão.

O seletor Look saiu. O seletor de estado e Accept all blanks ficam na faixa Preview only.

Funções, rotas, ids, data-action e textos do fluxo não mudaram.

Telas afetadas: a aparência de todas.

Screenshots: nenhuma. Sem browser.

## Rodada 7 — 2026-12-10

Pedido: melhorar a experiência com uma carga ao enviar o arquivo, e um hover nas opções de aceite. O visual geral e as funções ficam.

O que mudou: ao soltar ou escolher um Word, a área do arquivo mostra um indicador em CSS e o texto "Opening your file…". Read my document fica desabilitado. Depois de 700ms o nome aparece e o botão volta. A análise não começa sozinha. Um arquivo que não é Word mostra a mensagem humana na hora, sem carga. Soltar outro arquivo durante a carga recomeça os 700ms com o arquivo novo. Com prefers-reduced-motion o indicador não gira, e o texto permanece.

Nas opções "Yes, this changes" e "No, keep it as written", o hover pinta borda e fundo com o azul claro do site e o ponteiro vira mão. A opção já escolhida mantém o contorno azul mais forte. O foco por teclado permanece. Sem salto e sem sombra dura. O clique ainda avança na hora.

Funções, rotas, ids e Accept all blanks não mudaram.

Telas afetadas: `screen-templates-new` e `screen-templates-new-review`.

Screenshots: nenhuma. Sem browser.

## Aprovação — 2026-12-10

Rodada aprovada: 7. System Design versão 7. PRD versão 3, no mesmo sim.

Screenshots desta versão: nenhuma. Sem MCP de Playwright.

## Alinhamento — 2026-12-12

O formulário de geração em `#/contracts/new/fill` abre vazio. A frase do subtítulo que dizia que os valores começam no arquivo saiu. Nenhuma frase nova foi escrita. O specimen de download da rodada 1 continua com os dados da Bayside já digitados: ele não é a abertura do formulário.

System Design versão 8. PRD versão 4.
