---
status: reviewed
project: a-definir
version: 4
---

# PRD: Primeiro contrato

> Fonte: [`discovery/brief.md`](../discovery/brief.md) e [`discovery/interview.md`](../discovery/interview.md). Termos: [`GLOSSARY.md`](../GLOSSARY.md). Decisões da discovery: [`decisions.md`](../decisions.md). Não há ADR em `.ai/product/adr/`.
>
> O brief aponta para o material externo do desafio First contract in 10 minutes: `BRIEF.md`, `catalog.json` e `docs/`. O título deste PRD é de trabalho. O nome do produto e o identificador técnico do repositório seguem `a definir` no perfil do projeto. O identificador é pergunta em aberto.
>
> Modelo de interação da rodada 6: `contracts_connected_ux_prototype.html`, na raiz do workspace. A paleta desse arquivo não é decisão. O documento fictício desse HTML não substitui os três docx do brief. O que a entrevista manteve e o HTML não mostra permanece neste PRD.

## Visão

Primeiro contrato é o pedaço da Contracts Connected em que a Renee Castillo, na Empreiteira, parte de um Subcontrato Word já preenchido e chega ao primeiro DOCX Pronto para enviar.

## Problema

A Empreiteira contrata um Subempreiteiro por escopo e faz cada um assinar um Subcontrato. Na plataforma Contracts Connected, o Subcontrato nasce de um Template: um documento Word em que as partes que mudam de um Subcontrato para outro são Merge fields.

A Renee envia 15 a 30 Subcontratos por mês. Há seis anos, cada Subcontrato novo começa como cópia do anterior, editada à mão no Word. A empresa assinou a plataforma nesta manhã e ainda não tem Template. São 14h e ela precisa do Subcontrato da Bayside Concrete hoje. Se o caminho levar mais tempo do que copiar o último arquivo no Word, ela continua no Word.

Três vozes do brief explicam o custo desse hábito. As regras que viraram produto estão na entrevista. Nenhuma delas opera o MVP, e o produto não tem jornada para elas.

- Marcus Hale, no ano anterior, viu um Subcontrato copiado sair com a Retenção errada: pagaram 10% num acordo de 5%.
- Priya Nair aceita o preenchimento de nomes e números e recusa que a IA reescreva a linguagem jurídica.
- Customer Success descreve quem não envia o primeiro Subcontrato na primeira semana: em geral não passa a usar a plataforma. Hoje preparar os Templates de quem chegou leva uma call e alguns dias de trabalho manual.

Os três Contratos de origem de exemplo estão em `docs/`. O catálogo publicado tem 24 Merge fields e não inclui Retenção nem Data de vigência. Gulfstream Mechanical e Summit Ridge Electric são o projeto Riverside Medical Office Building, com Retenção de 10%. Palmetto Drywall é o projeto Lakewood Elementary School Addition, o mesmo da Bayside, com Retenção de 5%, projeto NB-2026-047, endereço 8800 Lakewood Ranch Road, Sarasota, FL 34240, e owner Coastal County School Board. O texto das cláusulas de seguro, indenização, atraso e lei é o mesmo nos três. Mudam partes, obra, escopo, valor, datas, assinantes e a frase da Retenção. Nome do Subempreiteiro, número do Subcontrato e nome do projeto aparecem de novo no cabeçalho e no rodapé. O valor numérico e o Valor por extenso aparecem na mesma frase. DBA, TIN, licença da Empreiteira e data-limite de assinatura estão no catálogo e não aparecem nos três arquivos.

## Público e personas

A única pessoa que opera o MVP é a Renee Castillo.

| Persona | Contexto | Objetivo | Dor principal |
|---|---|---|---|
| Renee Castillo | Operations Manager da Empreiteira Northgate Builders, Inc., em Tampa. Envia 15 a 30 Subcontratos por mês, editando cópias no Word. Não é técnica. A empresa assinou a plataforma nesta manhã e não tem Template. | Partir da pasta de exemplo e baixar o DOCX do Subcontrato da Bayside Concrete, Pronto para enviar. | Se o caminho passar de copiar o último Subcontrato no Word, ela continua no Word. |

## Objetivos e métricas de sucesso do MVP

| Objetivo | Métrica | Meta |
|---|---|---|
| Chegar ao primeiro DOCX Pronto para enviar | Tempo desde a pasta de exemplo até o download do Subcontrato da Bayside Concrete | Cerca de 10 minutos |
| Manter a linguagem aprovada | Cláusulas travadas desse DOCX diante das Cláusulas travadas do Template aprovado | Iguais |

Bayside é o cenário de aceite do brief, não o único Subcontrato que o produto gera.

### Cenário de aceite

O brief pede o Subcontrato da Bayside Concrete Co. para o projeto Lakewood Elementary School Addition. Escopo, no texto do brief: concrete foundations and slab on grade. Valor: $638,000. Início: 13 de julho de 2026. Conclusão: 20 de novembro de 2026. Quem assina, no enunciado: Luis Ferreira, Owner. Endereço: 5100 Gandy Blvd, Tampa, FL 33611. Licença: CGC1533310.

O enunciado da Bayside não traz número do projeto, endereço da obra, owner da obra, número do Subcontrato, Retenção nem Valor por extenso. Quando esses trechos forem Merge fields do Template, abrem com o valor do Contrato de origem que ela escolheu.

Qualquer um dos três arquivos abaixo serve de Contrato de origem quando ela o traz do computador. São exemplos de documento. O produto não os oferece como opções prontas e não elege um arquivo recomendado.

- `docs/subcontract-gulfstream-mechanical.docx`
- `docs/subcontract-summit-ridge-electric.docx`
- `docs/subcontract-palmetto-drywall.docx`

## Funcionalidades do MVP

Há dois modos de trabalho, como no protótipo: configurar template e gerar contrato. Não há login. O avatar e o link de ajuda do HTML não são funcionalidade.

| ID | Funcionalidade | Persona | Justificativa | Prioridade (must, should, could) |
|---|---|---|---|---|
| F01 | Cadastrar um Contrato de origem com Título e Categoria | Renee Castillo | Uma tela pede, nesta ordem, um arquivo Word do computador, o Título e a Categoria opcional. Não há menu com os três documentos. A ação dispara a análise. A Categoria distingue sem lista fechada. | must |
| F02 | Receber Sugestões com o provider no canto da página | Renee Castillo | O select fica visível o tempo todo e não é etapa do passo a passo. O valor só entra quando o modelo é chamado. O Demo percorre o fluxo até o fim. Sem resposta de Gemini ou Groq, o fluxo para. | must |
| F03 | Validar uma Sugestão por vez, com sim ou não | Renee Castillo | O campo da vez tem destaque próprio. Clicar em sim ou não grava a decisão e abre o campo seguinte. No último, o clique abre o resumo. Não há botão separado de confirmar e continuar. Não há tipo. | must |
| F04 | Resumir a revisão, marcar Campo adicional e confirmar o Template | Renee Castillo | O resumo mostra variáveis, fixos e adicionais. Ela salva ou volta a revisar. O Campo adicional tem nome e descrição, sem tipo. Só o Template confirmado passa a existir. | must |
| F05 | Manter e remover o Template confirmado | Renee Castillo | Gerar o Contrato gerado reutiliza o que ela confirmou, depois de reiniciar o app, nesta Empreiteira, sem login. | must |
| F06 | Escolher o Template em card e preencher os Merge fields juntos | Renee Castillo | Ela escolhe um card e preenche os campos daquele Template num formulário que abre vazio. A geração não chama modelo. | must |
| F07 | Conferir o documento preenchido e baixar o DOCX | Renee Castillo | A conferência vem depois do formulário. Pronto para enviar é o DOCX baixado, com Merge fields preenchidos e Cláusulas travadas iguais às do Template. | must |

### F01 — Cadastrar um Contrato de origem com Título e Categoria

- O que faz: no modo de configurar template, abre o cadastro de um Template a partir de um Contrato de origem, um arquivo por vez. A tela, nesta ordem, tem a seção para trazer um arquivo Word do computador, o Título e a Categoria se ela quiser. A ação dessa tela dispara a análise.
- Regras de negócio:
  - A tela de cadastro é, nesta ordem: a seção para trazer um arquivo Word do computador, o Título, a Categoria opcional. Nessa seção ela arrasta o arquivo, e o diálogo de arquivo do sistema fica dentro dela. Não há menu com os três documentos.
  - O Título é obrigatório. É o nome que ela dá ao Template, não o nome do arquivo.
  - A Categoria é opcional, texto curto e livre. Serve para ela reconhecer o Template na escolha. Não há lista fechada de categorias.
  - O Título é único entre Templates confirmados. Se repetir o de um Template confirmado, ela vê um aviso em linguagem humana e ajusta o Título. Os campos já decididos permanecem.
  - Um Contrato de origem por vez. Os três arquivos de exemplo não se juntam num Template só.
  - Qualquer um dos três arquivos de `docs/` serve quando ela o traz do computador. São exemplos de documento. O produto não os oferece como opções prontas e não elege um arquivo recomendado. O documento fictício do HTML não entra no lugar desses três.
  - Sair no meio do cadastro, antes de salvar, descarta o que foi feito. Nesta etapa ainda não existe Template.
- Fluxo principal:
  1. No modo de configurar template, ela vê primeiro a seção para trazer um arquivo Word do computador: arrasta o arquivo, ou usa o diálogo de arquivo do sistema dentro dessa seção. Em seguida vêm o Título e a Categoria opcional. Não há menu com os três documentos.
  2. A ação dessa tela dispara a análise do arquivo, com o provider que estiver no select do canto (F02).
  3. Uma espera curta corre enquanto a análise trabalha. Essa espera não é o select de provider.
  4. Ela segue para a revisão guiada (F03).
- Exceções conhecidas:
  - Arquivo que não abre: mensagem em linguagem humana, e nada é gravado.
  - Título igual ao de um Template confirmado: aviso em linguagem humana; ela ajusta o Título sem perder os campos já decididos.

### F02 — Receber Sugestões com o provider no canto da página

- O que faz: mantém Gemini, Groq e Demo num select no canto da página, visível durante todo o fluxo. A pessoa muda quando quiser. A análise compara o Contrato de origem com o catálogo e só devolve Sugestões de Merge field. O protótipo não tem esse select: ele permanece como acréscimo da entrevista.
- Regras de negócio:
  - O select não é etapa do passo a passo. Fica no canto, visível enquanto ela configura o template e enquanto gera o contrato.
  - O valor selecionado só é usado quando o modelo é chamado: ao analisar o documento, ao tentar de novo depois de uma falha, e ao sugerir nome e descrição de um campo incerto ou marcado à mão.
  - Trocar o select no meio da revisão sim/não não reanalisa sozinho.
  - As opções continuam Gemini, Groq e Demo.
  - O Demo percorre o fluxo até o fim.
  - Sem resposta de Gemini ou Groq, o fluxo para com mensagem em linguagem humana. Título, Categoria e arquivo permanecem. Ela troca o select e dispara a análise de novo.
  - Nada disso é Template até ela confirmar (F04).
  - A análise só sugere Merge fields. Não reescreve cláusula.
  - Cada Sugestão traz o trecho, o nome e a descrição. A pessoa não escolhe nem vê um tipo.
  - Sugestão incerta traz nome e descrição sugeridos, para ela ajustar na revisão (F03).
  - O que a Sugestão cobre, sem virar controle na tela:
    - A Retenção, quando o documento a traz, é um único trecho, com as palavras e o número juntos. Não está no catálogo publicado.
    - O Valor por extenso acompanha a moeda e não se digita.
    - A Data de vigência, quando esse trecho fica como Merge field, é a data em que o Subcontrato passa a valer, distinta do início da obra. Não está no catálogo publicado.
  - O mesmo Merge field cobre todas as ocorrências no corpo, no cabeçalho e no rodapé.
  - Campo do catálogo que não aparece naquele documento fica de fora. Nos três exemplos, isso inclui DBA, TIN, licença da Empreiteira e data-limite de assinatura.
  - A comparação do MVP é um documento contra o catálogo.
- Fluxo principal:
  1. O select permanece no canto durante o cadastro e a geração.
  2. Ela muda Gemini, Groq ou Demo quando quiser.
  3. A análise disparada na tela inicial (F01) usa o valor selecionado naquele momento.
  4. O mesmo valor entra na nova tentativa depois de uma falha e na sugestão de nome e descrição de um campo incerto ou marcado à mão.
  5. As Sugestões seguem para a revisão (F03). A geração (F06) não chama o modelo.
- Exceções conhecidas:
  - Gemini ou Groq sem resposta: o fluxo para, a mensagem é humana, Título, Categoria e arquivo ficam, ela troca o select e dispara a análise de novo.
  - Análise que responde sem campo: não há Sugestão para a pergunta sim/não. Ela chega ao documento e marca os trechos à mão (F04). Isso é resposta vazia, distinta de provider sem resposta.
  - Como o Demo marca trechos num arquivo que não é um dos três exemplos: pergunta em aberto. Não há regra de marcação além de o Demo percorrer o fluxo até o fim.

### F03 — Validar uma Sugestão por vez, com sim ou não

- O que faz: depois da espera da análise, mostra o Contrato de origem e pede a decisão de cada Sugestão, uma por vez, antes de existir Template.
- Regras de negócio:
  - Um campo por vez.
  - O campo da vez tem destaque diferente dos que ainda não foram decididos, dos aceitos como variáveis e dos recusados como fixos.
  - O painel da decisão acompanha a revisão. O documento traz o campo da vez à vista.
  - Para Sugestão com nome já fechado, a pergunta é só: esta informação muda de um contrato para outro? Sim torna o trecho variável e mostra a descrição. Não deixa o texto fixo no Template, como Cláusula travada.
  - Clicar em sim ou não grava a decisão e abre o campo seguinte. No último, o clique abre o resumo (F04). Não há botão separado de confirmar e continuar. Há o contador do campo, campo N de M.
  - Para Sugestão incerta, o painel deixa ajustar o nome e a descrição sugeridos e faz a mesma pergunta sim/não. Nome e descrição continuam editáveis antes desse clique, e o clique usa o que está na tela.
  - Não há escolha de tipo nem nos dois casos nem em outro ponto da revisão.
  - Clicar num destaque leva à validação daquele campo. O protótipo não faz isso: permanece como acréscimo da entrevista.
  - Voltar preserva as decisões já tomadas.
  - A interface que ela lê está em inglês. O HTML está em português: o conteúdo das frases é o modelo do que a interface diz.
- Fluxo principal:
  1. Ela entra na revisão com o documento e o painel do campo da vez.
  2. O painel acompanha a revisão e o documento traz esse campo à vista.
  3. Se o nome já está fechado, clica em sim ou não. Sim torna o trecho variável e mostra a descrição. Não deixa o texto fixo. O clique grava a decisão e abre o campo seguinte.
  4. Se a Sugestão é incerta, ajusta o nome e a descrição sugeridos antes do clique. O clique em sim ou não usa o que está na tela, grava a decisão e abre o campo seguinte.
  5. No último campo, o clique abre o resumo (F04). O contador mostra campo N de M. Não há botão separado de confirmar e continuar.
  6. Pode voltar com as decisões preservadas.
  7. Pode clicar num destaque para abrir a validação daquele campo.
- Exceções conhecidas:
  - Análise sem campo: não há Sugestão para sim ou não; ela marca à mão (F04).
  - Provider sem resposta: ela não chega a esta validação; vale a exceção de F02.
  - Trocar o provider no meio desta revisão não reanalisa sozinho (F02).

### F04 — Resumir a revisão, marcar Campo adicional e confirmar o Template

- O que faz: depois das Sugestões, mostra o resumo da revisão, deixa marcar um Campo adicional e, ao salvar, grava o Template com os Merge fields aceitos e as Cláusulas travadas. Em seguida, a tela de template pronto oferece gerar um contrato ou cadastrar outro.
- Regras de negócio:
  - O resumo mostra quantos campos ficaram variáveis, quantos ficaram fixos e quantos são Campos adicionais.
  - Ela pode voltar para revisar. As decisões já tomadas permanecem.
  - Clicar um trecho do documento, no resumo, abre o Campo adicional, só com nome e descrição, sem tipo.
  - O Campo adicional nasce de uma Sugestão incerta, já com nome e descrição sugeridos, ou de um trecho que ela marca no resumo. Nos dois casos não há tipo.
  - A sugestão de nome e descrição do campo incerto ou do trecho marcado à mão usa o provider selecionado no canto (F02).
  - Confirmar exige ao menos um campo aceito. Campo aceito é o que ficou variável, por um sim ou por um Campo adicional.
  - Salvar é o que faz o Template passar a existir.
  - O Template confirmado tem os campos fixos. Mudar nome, descrição ou trecho de um Merge field é cadastrar outro Template a partir de um documento.
  - Na geração ela altera valores, não a definição do campo.
  - Sair no meio, antes de salvar, descarta. Só o Template confirmado existe.
  - O Título único (F01) continua valendo na confirmação: o aviso deixa ajustar o Título com os campos já decididos preservados.
  - A tela de template pronto oferece um caminho para gerar um contrato e um caminho para cadastrar outro. Cadastrar outro começa um cadastro novo. O Template que ela acabou de confirmar permanece.
- Fluxo principal:
  1. Ela termina a revisão guiada (F03).
  2. Vê o resumo: variáveis, fixos e adicionais.
  3. Se quiser, volta para revisar, ou clica um trecho e define o Campo adicional com nome e descrição.
  4. Salva o Template.
  5. Na tela de template pronto, segue para gerar um contrato (F06) ou para cadastrar outro (F01).
- Exceções conhecidas:
  - A sugestão do trecho marcado à mão falha: ela escreve nome e descrição, e o que já foi analisado permanece.
  - Nenhum campo aceito: a confirmação não acontece.
  - Arquivo que não abre, se a falha ocorre antes de haver Template: mensagem em linguagem humana e nada é gravado.
  - Saída antes de salvar: o cadastro não entra na escolha, porque foi descartado.

### F05 — Manter e remover o Template confirmado

- O que faz: guarda cada Template confirmado neste computador e deixa ela removê-lo da escolha. O protótipo não mostra persistência nem remoção: as duas permanecem como acréscimo da entrevista.
- Regras de negócio:
  - O Template confirmado permanece depois de reiniciar o app, neste computador, para uma Empreiteira, sem login.
  - A escolha da geração só oferece Template confirmado.
  - Ela pode remover um Template confirmado.
  - O DOCX que ela já baixou fica com ela. Remover o Template não recolhe esse arquivo.
  - Não há lista de Contratos gerados (F07).
- Fluxo principal:
  1. Ela confirma o Template (F04).
  2. Mais tarde, neste computador, o Template ainda está na escolha.
  3. Se não quiser mais usá-lo, remove.
- Exceções conhecidas:
  - Cadastro abandonado no meio: não entra na escolha, porque foi descartado.
  - Remoção: o Título deixa de ocupar a unicidade entre Templates confirmados. O DOCX já baixado permanece com ela.

### F06 — Escolher o Template em card e preencher os Merge fields juntos

- O que faz: no modo de gerar contrato, gera um Contrato gerado pela substituição dos Merge fields aceitos de um Template. A geração não chama modelo. O select do canto continua visível e esta etapa não o usa.
- Regras de negócio:
  - Os dois modos são configurar template e gerar contrato. Não há login. O avatar e o link de ajuda do HTML não são funcionalidade.
  - Ela escolhe um Template em card. O card mostra o Título, a Categoria se houver, e quantos campos preencher.
  - A tela não mostra três documentos ao mesmo tempo. Vários Templates confirmados aparecem como cards, não como três documentos lado a lado.
  - Os campos daquele Template aparecem juntos, num formulário que abre vazio. Cada Merge field digitável espera o valor desta geração. O valor do Contrato de origem permanece guardado no Template e não aparece no campo.
  - O Valor por extenso não se digita. Acompanha o valor em moeda. Não é um dos campos desse formulário.
  - Campo do catálogo que ficou de fora daquele Template não aparece neste formulário.
  - A geração não chama modelo. Substitui os Merge fields aceitos, inclusive no cabeçalho e no rodapé, e em todas as ocorrências. O HTML usa uma prévia fictícia: essa substituição é acréscimo da entrevista.
  - A Cláusula travada entra igual à do Template.
  - Sair no meio da geração descarta os valores digitados. O Template e os valores de origem permanecem. Não há lista de Contratos gerados.
- Fluxo principal:
  1. Ela entra no modo de gerar contrato.
  2. Escolhe um Template pelo card: Título, Categoria se houver, e quantos campos preencher.
  3. Preenche os campos daquele Template juntos, num formulário que abre vazio.
  4. Só depois segue para a conferência do documento preenchido (F07).
- Exceções conhecidas:
  - Não há Template confirmado: não há o que escolher. O caminho é cadastrar (F01).
  - Ela sai no meio: os valores digitados se perdem; o Template e os valores de origem ficam.

### F07 — Conferir o documento preenchido e baixar o DOCX

- O que faz: depois do formulário, mostra o Contrato gerado preenchido, deixa voltar ao formulário e libera o download quando todo campo tem valor.
- Regras de negócio:
  - A conferência vem só depois do formulário.
  - O que ela confere é o documento com os Merge fields aceitos substituídos, inclusive no cabeçalho e no rodapé, e em todas as ocorrências. O HTML usa uma prévia fictícia; esta substituição é acréscimo da entrevista.
  - Ela pode voltar ao formulário com os valores preservados.
  - O download fica disponível quando todo campo tem valor.
  - Campo vazio é apontado na conferência, e o download permanece indisponível enquanto esse campo estiver vazio.
  - O Valor por extenso não se digita. Não é um campo vazio que ela tenha de preencher à mão.
  - Pronto para enviar é o DOCX baixado, com os Merge fields preenchidos e as Cláusulas travadas iguais às do Template.
  - O produto não guarda lista de Contratos gerados. O arquivo baixado fica com ela.
  - Sair no meio descarta os valores digitados desta geração. O Template e os valores de origem permanecem.
- Fluxo principal:
  1. Ela abre a conferência e lê o documento preenchido.
  2. Se precisar corrigir, volta ao formulário. Os valores digitados continuam lá.
  3. Com todo campo com valor, baixa o DOCX.
  4. Esse arquivo é o Contrato gerado Pronto para enviar.
- Exceções conhecidas:
  - Campo vazio: a conferência aponta o campo e o download não fica disponível.
  - Saída no meio: a geração não fica registrada. Não há de onde baixar de novo pelo produto.

## Fora do escopo do MVP

| Item | Por que fica fora |
|---|---|
| Chat com IA | O trabalho do modelo no MVP é devolver Sugestões. A pessoa aceita ou recusa. O prompt inicial tirou o chat do MVP. |
| Login e autenticação | Há uma Empreiteira, neste computador. O brief dispensa login. |
| Envio de e-mail | Pronto para enviar é o download do DOCX. O arquivo fica com a Renee. |
| Assinatura | A entrevista encerrou o fluxo no download, antes de assinar. |
| Negociação | O fluxo fecha no DOCX Pronto para enviar. Negociar fica depois desse estado, na plataforma descrita no brief. |
| Várias empresas e permissões | O MVP tem uma Empreiteira e não tem login. |
| Banco mais robusto | O que precisa permanecer é o Template confirmado, neste computador. Um banco além disso ficou fora no prompt inicial. |
| RAG | A comparação é um documento contra o catálogo, no ciclo em que a pessoa aprova a Sugestão. |
| MCP | O prompt inicial tirou o MCP do MVP. Ferramenta no modelo alargaria o risco de prompt injection. |
| Fine-tuning | Não há conjunto rotulado para afinar modelo. O prompt inicial tirou o fine-tuning do MVP. |
| LangGraph | O trabalho do modelo é uma chamada que devolve Sugestões. O prompt inicial pediu esse caminho no lugar de um grafo. |
| Diff entre os três Subcontratos | A comparação do MVP é um documento contra o catálogo. O cadastro fica num arquivo por vez. A geração não mostra três documentos ao mesmo tempo. |
| Rascunho retomável | Sair no meio do cadastro, antes de salvar, descarta. Só existe Template confirmado. |
| Editar os campos de um Template já confirmado | Nome, descrição e trecho ficam fixos. Mudar a definição é cadastrar outro a partir de um documento. |
| Escolha ou exibição de tipo do campo | A rodada 6 tirou o tipo. A pessoa não escolhe nem vê texto, texto longo, data, moeda ou endereço. |
| Provider como etapa do passo a passo | O select fica no canto o tempo todo. Não é uma etapa. Trocar o select no meio da revisão sim/não não reanalisa sozinho. |
| Campos da geração ao lado do documento parado | A rodada 6 trocou esse layout pelo do protótipo: formulário primeiro e, só depois, o documento preenchido. |
| Avatar e link de ajuda do protótipo | O HTML os mostra. Não viram funcionalidade. |
| A IA reescrever cláusula | A análise só sugere Merge field. A Cláusula travada entra no Contrato gerado como foi aprovada. |
| A IA participar da geração do DOCX | A geração é a substituição dos Merge fields aceitos. |
| Lista de Contratos gerados | A geração é uma sessão. O DOCX baixado fica com a pessoa. |

O argumento de por que a chamada única, o schema e a ausência de LangGraph, RAG, MCP e fine-tuning cabem neste MVP está nas preferências técnicas. A arquitetura é quem aprova a stack.

## Melhorias futuras

Sem data. Entram depois do primeiro contrato, quando o fluxo fechado já entrega o DOCX.

| Item | Valor esperado | Depende de |
|---|---|---|
| Chat com IA | Perguntar sobre o documento sem sair do cadastro. | A pessoa continuar no controle da Cláusula travada. O chat está fora do MVP. |
| Envio | Levar o DOCX Pronto para enviar ao Subempreiteiro por dentro do produto. | O download deste MVP. O envio de e-mail está fora. |
| Login | Saber quem opera quando houver mais de uma pessoa. | A decisão de passar de uma Empreiteira neste computador. |
| Várias empresas | Mais de uma Empreiteira no mesmo produto, com permissões. | Login, que está fora do MVP. |
| Histórico de DOCX | Achar de novo um Contrato gerado já baixado. | Guardar o que hoje fica só com a pessoa. A lista de Contratos gerados está fora. |
| Reeditar Template | Mudar nome, descrição ou trecho sem cadastrar outro a partir de um documento. | O Template confirmado, hoje com campos fixos. |
| Comparar os três arquivos | Ver o que muda entre os Subcontratos de exemplo, no caso da Retenção de Riverside e de Lakewood. | A comparação de um documento contra o catálogo, que é o limite do MVP. |

## Jornadas principais

1. A Renee configura um Template. Numa tela, primeiro traz um arquivo Word do computador: arrasta o arquivo, ou abre o diálogo de arquivo do sistema nessa mesma seção. Depois informa o Título e, se quiser, a Categoria. Os três docx de `docs/` são exemplos. O produto não os oferece como opções prontas. A ação dispara a análise. Uma espera curta corre enquanto a análise trabalha. O provider está no select do canto, não numa etapa: o valor selecionado é o que a análise usa. Ela revisa um campo por vez. O campo da vez tem destaque diferente dos que ainda não foram decididos, dos aceitos como variáveis e dos recusados como fixos. O painel acompanha a revisão e o documento traz o campo da vez à vista. Para nome já fechado, a pergunta é se a informação muda: sim torna o trecho variável e mostra a descrição; não deixa o texto fixo. Clicar em sim ou não grava a decisão e abre o campo seguinte. No último, o clique abre o resumo. Não há botão separado de confirmar e continuar. O contador mostra campo N de M. Para Sugestão incerta, ela ajusta o nome e a descrição sugeridos antes desse clique, e o clique usa o que está na tela. Voltar preserva as decisões. Não há tipo. No resumo, vê quantos campos ficaram variáveis, quantos fixos e quantos adicionais. Pode voltar a revisar. Pode clicar um trecho e definir um Campo adicional, só com nome e descrição. Salva. Na tela de template pronto, segue para gerar um contrato ou cadastra outro. Sair antes de salvar descarta.
2. A Renee gera o Subcontrato da Bayside. Entra no modo de gerar contrato. Escolhe um Template em card, com o Título, a Categoria se houver, e quantos campos preencher. A tela não mostra três documentos ao mesmo tempo. Preenche os campos daquele Template juntos, num formulário que abre vazio. Trecho que ela não digita não herda o Contrato de origem: enquanto um campo obrigatório está vazio, o download permanece indisponível. Só depois confere o documento preenchido. Voltar ao formulário preserva os valores. Quando todo campo tem valor, baixa o DOCX. Campo vazio é apontado. O Valor por extenso não se digita. A geração não chama modelo: substitui os Merge fields aceitos, inclusive no cabeçalho e no rodapé, e em todas as ocorrências. As Cláusulas travadas desse arquivo estão iguais às do Template. Sair no meio descarta os valores digitados. Não há lista de Contratos gerados. O arquivo fica com ela.

As duas jornadas são dela. A interface que ela usa é em inglês. O arquivo `contracts_connected_ux_prototype.html` está em português: o conteúdo das frases é o modelo, e a interface da Renee continua em inglês.

## Requisitos não funcionais

- Volume e desempenho: o brief registra 15 a 30 Subcontratos por mês no trabalho atual dela. A meta do MVP é outra: o primeiro DOCX, o da Bayside, em cerca de 10 minutos a partir da pasta de exemplo, contando a leitura e as decisões dela. Não há meta de volume simultâneo nem de latência de API. No cadastro, a revisão é um campo por vez: o painel da decisão acompanha a revisão e o documento traz o campo da vez à vista. Na geração, os campos daquele Template aparecem juntos num formulário; o documento preenchido só entra depois.
- Segurança e privacidade: uma Empreiteira, sem login, neste computador. A pessoa responde sim ou não a cada Sugestão. A geração substitui os Merge fields que ela aceitou. Falha de arquivo, falha de provider e Título repetido usam mensagem em linguagem humana. O pedido de tratar o documento como dado, sem ferramenta no modelo e com a resposta no schema, está nas preferências técnicas.
- Disponibilidade: o Template confirmado permanece depois de reiniciar o app, neste computador. Os valores digitados no meio da geração não permanecem se ela sai. Não há meta de disponibilidade além disso.
- Acessibilidade e idioma: a interface que a Renee usa é em inglês. O HTML de interação está em português e o conteúdo das frases é o modelo; a interface da Renee continua em inglês. Os documentos de produto deste repositório ficam em português. Os Subcontratos de exemplo estão em inglês. A entrevista não fixou critério de acessibilidade.
- Conformidade: as Cláusulas travadas do Contrato gerado ficam iguais às do Template aprovado. Nenhum outro marco de conformidade foi nomeado.

## Restrições e premissas

- O desafio pede o envio pelo menos 24 horas antes da call, para os engenheiros lerem antes.
- Cerca de 6 horas de trabalho é risco e critério de ordem para a arquitetura. Não é corte do fluxo fechado. A rodada 6 ajustou a interação e manteve F01 a F07.
- O protótipo de produto roda com os três docx de `docs/` citados no cenário de aceite, não só com um arquivo feito à parte. O HTML de interação não substitui esses três arquivos.
- Um comando local documentado sobe o que a Renee usa. Qual comando é preferência técnica.
- Word entra por SuperDoc, ou a entrega explica a ausência. A preferência é usar SuperDoc.
- Há uma Empreiteira e um computador. Não há login nem envio real de e-mail.
- O catálogo publicado tem 24 Merge fields. A Retenção e a Data de vigência entram na Sugestão quando o documento as traz, mesmo fora dessa lista. O Valor por extenso está no catálogo como texto e, no produto, não é campo digitado. A pessoa não escolhe nem vê um tipo.
- Não há ADR aceito. A frase “a geração só substitui Merge fields” é regra de produto deste PRD. Vira ADR só se a arquitetura a gravar.

## Preferências registradas para as próximas fases

Preferência não é decisão. A arquitetura aprova a stack. O protótipo de interação usa a preferência visual. A paleta do HTML não é decisão.

- Visual: o modelo de interação é `contracts_connected_ux_prototype.html`. Dois modos de trabalho, configurar template e gerar contrato. No cadastro, uma tela nesta ordem: a seção para trazer um arquivo Word do computador (arrastar, e o diálogo de arquivo do sistema dentro dessa seção), o Título e a Categoria opcional, sem menu dos três documentos; uma espera curta; a revisão guiada, em que o clique em sim ou não grava a decisão e abre o campo seguinte, sem botão separado de confirmar e continuar; o resumo e a tela de template pronto. O painel da decisão acompanha a revisão e o documento traz o campo da vez à vista. Na geração, um card, depois o formulário com os campos juntos, e só então o documento preenchido. Inglês na interface. O HTML está em português: o conteúdo das frases é o modelo, e a interface da Renee continua em inglês. O avatar e o link de ajuda desse arquivo não são funcionalidade.
- Técnica: monorepo com backend e frontend. No frontend, Vue, Tailwind, SuperDoc e TypeScript. No backend, Node, Express, Vercel AI SDK e Zod. SQLite. Docker, com o projeto no ar via `docker compose up -d`. Dois services no desenho pedido: o document service, com SuperDoc, para ler, mostrar e substituir; o AI service, para extração, classificação e comparação contra o catálogo. Três providers: Gemini, Groq e Demo.
- Segurança pedida, ainda como preferência: o documento é dado, não instrução. O modelo não recebe ferramenta. A resposta tem de caber no schema. Quem grava o DOCX é o serviço de documento, com a lista que a pessoa aprovou.
- Argumento registrado, como preferência e não como decisão: o trabalho do modelo neste MVP é uma chamada que devolve Sugestões no schema (trecho, nome, descrição). O Vercel AI SDK encaixa porque o objeto validado por Zod é o contrato dessa resposta, os três providers compartilham a mesma chamada, e o Demo devolve objeto válido sem chave. LangGraph, RAG, MCP e fine-tuning ficam fora porque o ciclo é a pessoa, o arquivo cabe no contexto (cerca de 4 mil caracteres, uma página, catálogo de pouco mais de 20 campos), ferramenta no modelo alargaria prompt injection, e não há conjunto rotulado para afinar modelo. A arquitetura ainda aprova a stack. A pessoa não escolhe nem vê um tipo.

## Riscos

| Risco | Impacto | Mitigação |
|---|---|---|
| Cerca de 6 horas contra o fluxo fechado | Parte do fluxo pode ficar de fora da caixa de tempo do brief. | As 6 horas ordenam a construção na arquitetura. A discovery não cortou jornada. A rodada 6 mudou a interação e manteve F01 a F07. |
| Retenção de 10% nos Contratos de origem de Riverside e de 5% no de Lakewood. O cenário da Bayside é Lakewood, e o enunciado não traz a Retenção. | O valor de origem pode seguir para o DOCX se ela não o mudar. Foi o erro de pagar 10% num acordo de 5%. | A Retenção, quando fica Merge field, é um único trecho, palavras e número juntos, aberto com o valor do Contrato de origem e visível na conferência. O MVP não compara os três arquivos. |
| Prompt injection no texto do Word | Um trecho do Contrato de origem pode tentar instruir o modelo na análise. | A análise só devolve Sugestões. Quem responde sim ou não é a pessoa. A geração substitui os Merge fields aceitos. Gemini, Groq e Demo não entram na geração. Conter o texto como dado, sem ferramenta e com schema, é preferência para a arquitetura. |
| Muitos campos num arquivo de uma página | Os três exemplos têm uma página. Uma lista ao lado desse documento passa da altura visível. | Os campos são preenchidos num formulário. O documento preenchido entra só depois. |

## Perguntas em aberto

- [ ] Identificador do repositório (`<PROJECT>`), em kebab-case. O perfil do projeto segue `a definir`. Quem responde: o humano.
- [ ] Qual provider vem selecionado por padrão no select: Gemini, Groq ou Demo. Quem responde: o humano.
- [ ] Como o Demo marca trechos num arquivo que não é um dos três exemplos de `docs/`. Quem responde: o humano.

## Histórico de revisões

| Versão | Data | O que mudou | Aprovado por |
|---|---|---|---|
| 1 | 2026-12-10 | Versão inicial | |
| 2 | 2026-12-10 | O provider deixa de ser etapa e fica num select no canto, usado só quando o modelo é chamado. A revisão passa a um campo por vez, com destaque da vez, pergunta sim/não e sem tipo. O cadastro segue o protótipo: uma tela, espera, revisão, resumo e template pronto. A geração segue o protótipo: card, formulário e só então o documento. `contracts_connected_ux_prototype.html` passa a ser o modelo de interação, sem copiar a paleta nem o documento fictício. | humano |
| 3 | 2026-12-10 | A tela de cadastro passa a esta ordem: arquivo Word do computador (arrastar e o diálogo do sistema), Título e Categoria opcional, sem menu dos três docx. Na revisão, o clique em sim ou não grava a decisão e abre o campo seguinte; no último, abre o resumo. Sai o botão separado de confirmar e continuar. | humano |
| 4 | 2026-12-12 | F06: o formulário de geração abre vazio. O valor do Contrato de origem continua no Template e não entra no campo. Trecho não digitado não herda a origem; o download segue indisponível enquanto um obrigatório está vazio. | humano |
