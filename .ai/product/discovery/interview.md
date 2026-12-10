# Entrevista

## Rodada 1 — 2026-12-10 01:59

| # | Pergunta | Recomendação | Resposta do humano |
|---|---|---|---|
| 1 | O MVP termina quando a Renee baixa o DOCX do subcontrato da Bayside, com os merge fields preenchidos e as cláusulas jurídicas iguais às do template aprovado. Envio, assinatura, e-mail, chat, login e várias empresas ficam de fora. | Sim. O fim do fluxo é o download desse DOCX. | Sim |
| 2 | O fluxo 1 é transformar um subcontrato Word já preenchido em um template, um arquivo por vez. | Sim. Um contrato preenchido vira um template. | Eu quis dizer exportar contratos/documentos |
| 3 | A IA só propõe quais trechos são merge fields e quais valores leu. A Renee aprova. O DOCX final nasce da substituição desses campos. O texto jurídico aprovado permanece. | Sim. A IA propõe e a pessoa aprova. | Sim |
| 4 | O template aprovado continua disponível depois de reiniciar o app, neste computador, para um único escritório, sem login. | Sim. O template sobrevive a um reinício. | Sim |
| 5 | As telas que a Renee usa ficam em inglês. Os documentos de produto deste repositório continuam em português. | Interface em inglês. | Interface em inglês |

Leitura da resposta 2: "contatos" era contrato/documento. O fluxo 1 exporta um contrato Word já preenchido para um template, um arquivo por vez. Não é lista de pessoas e não junta os três arquivos num template só.

- Fatos levantados sem perguntar:
  - O catálogo do brief tem 24 merge fields. Não inclui retenção nem data de vigência.
  - Gulfstream Mechanical e Summit Ridge Electric são o projeto Riverside Medical Office Building, com retenção de 10%.
  - Palmetto Drywall é o projeto Lakewood Elementary School Addition, o mesmo da Bayside, com retenção de 5%, projeto NB-2026-047, endereço 8800 Lakewood Ranch Road, Sarasota, FL 34240, owner Coastal County School Board.
  - O texto das cláusulas de seguro, indenização, atraso e lei é o mesmo nos três. Mudam partes, obra, escopo, valor, datas, assinantes e a frase da retenção.
  - Nome do subempreiteiro, número do subcontrato e nome do projeto aparecem de novo no cabeçalho e no rodapé.
  - Valor por extenso e valor numérico aparecem na mesma frase.
  - DBA, TIN, licença da empreiteira e data-limite de assinatura estão no catálogo e não aparecem nos três arquivos.
  - O enunciado da Bayside não traz número do projeto, endereço da obra, owner, número do subcontrato, retenção nem valor por extenso.
- Termos resolvidos no glossário: Subcontrato, Empreiteira, Subempreiteiro, Contrato de origem, Template, Merge field, Cláusula travada, Contrato gerado, Pronto para enviar.
- ADR proposto: a IA não redige cláusula; a geração só substitui merge fields. Cumpre as três condições. Fica para a arquitetura, salvo pedido de escrever agora.

## Rodada 2 — 2026-12-10 02:10

| # | Pergunta | Recomendação | Resposta do humano |
|---|---|---|---|
| 1 | Retenção e data de vigência viram merge fields. O mesmo campo cobre corpo, cabeçalho e rodapé. O valor por extenso é calculado. Campo do catálogo ausente no documento fica fora do formulário. | Sim. Esse é o conjunto de campos. | Sim |
| 2 | Comparação no MVP é um documento contra o catálogo, sem diff entre os três subcontratos. | Sim. Só um documento contra o catálogo. | Sim |
| 3 | O caminho de 10 minutos começa pela Palmetto. Os outros dois arquivos também importam. | Sim. O caminho guiado usa a Palmetto. | Qualquer arquivo serve, sem arquivo recomendado. |
| 4 | Ela vê o Word ao aprovar o template e de novo antes de baixar. | Sim. Nas duas revisões. | Sim |
| 5 | Demo ou falha de API ainda deixam aprovar e baixar. Nos exemplos o mapeamento já vem pronto. | Sim. O fluxo termina sem modelo ao vivo. | Sem resposta do modelo, o fluxo para, com mensagem clara e humana. O provider demo simula até o final. Um select deixa a pessoa escolher o modelo, inclusive o demo. |
| 6 | Cada documento aprovado entra numa lista. Gerar começa pela escolha de um template. | Sim. Uma lista dos templates que ela aprovou. | Sim |
| 7 | Sucesso: baixar o DOCX da Bayside em cerca de 10 minutos, com cláusulas travadas iguais às do template. | Sim. Essa é a métrica. | Sim |
| 8 | Na revisão, cada sugestão é aceita ou recusada. Ela corrige valor e marca campo esquecido. Ela não redige cláusula. | Sim. Aceitar, corrigir, recusar ou marcar campo esquecido. | Outro. Ver o fluxo guiado abaixo. |

Fluxo guiado pedido na resposta 8:

- Cadastra um template por vez. Informa só o título e, se quiser, a categoria. Três templates na mesma tela poluem e confundem.
- Ao gerar, escolhe um template cadastrado. O sistema mostra os campos daquele template.
- Experiência guiada, um passo de cada vez, no estilo de um jogo. Em cada etapa fica claro o que fazer. Sem rolar a página.
- Antes de confirmar, ela vê o documento como no Word. Os trechos que podem mudar aparecem destacados no próprio documento.
- A IA identifica os campos variáveis. Se um trecho parece variável e a classificação é incerta, entra como campo adicional: a pessoa define nome e descrição, e a IA já traz sugestão.
- Em cada campo sugerido: aceitar e ajustar nome e descrição, ou recusar. Recusar significa que o trecho é fixo e não se preenche de novo a cada geração.
- A validação só começa depois que ela viu o documento. Um campo por vez, com aceitar e recusar. Clicar num destaque abre a validação daquele campo.
- Dá para voltar à etapa anterior sem perder as decisões já tomadas.
- Depois de validar os campos da IA, ela pode acrescentar um campo clicando num trecho do documento e definindo as informações.

- Fatos levantados sem perguntar: nenhum novo. A leitura dos três docx permanece a da rodada 1.
- Termos resolvidos no glossário: Título, Sugestão, Campo adicional.
- ADR proposto: nenhum nesta rodada. O ADR da rodada 1 continua de pé: campo adicional também é substituição de um trecho existente, não texto novo escrito pela IA.

## Rodada 3 — 2026-12-10 02:22

| # | Pergunta | Recomendação | Resposta do humano |
|---|---|---|---|
| 1 | O cadastro começa com título e categoria opcional, depois o documento, e a validação dos campos vem depois. | Sim. Título primeiro, documento depois, campos por último. | Sim |
| 2 | Categoria é um texto curto opcional e livre, só para distinguir o template na escolha. | Sim. Texto livre e opcional. | Sim |
| 3 | A etapa cabe numa tela. O documento mostra uma página ajustada à área visível. Aceitar e recusar ficam visíveis. | Sim. Uma página na tela e as ações fixas. | Sim |
| 4 | Gerar o contrato também é um campo por vez, dentro do documento, e no fim ela revê e baixa. | Sim. Um campo por vez e, no fim, a revisão com download. | Os campos daquele modelo aparecem juntos para preencher. |
| 5 | Ao gerar, cada campo abre com o valor do contrato de origem. O valor por extenso acompanha o valor. | Sim. O valor de origem já vem preenchido. | Sim |
| 6 | O select de provider aparece uma vez, antes da análise. Demo segue até o fim. Falha de Gemini ou Groq para, com mensagem humana e chance de escolher outro provider. | Sim. O select fica antes da análise. | Sim |
| 7 | No mesmo passo do campo ela ajusta nome, descrição e tipo. O tipo sai do conjunto do catálogo. | Sim. Nome, descrição e tipo no mesmo passo. | Sim |
| 8 | Se a sugestão de um trecho marcado à mão falhar, ela escreve nome e descrição e o template analisado permanece. | Sim. Nessa etapa ela escreve nome e descrição. | Sim |

- Fatos levantados sem perguntar: os três subcontratos de exemplo têm uma página. Mostrar todos os campos juntos na geração, ao lado dessa página, não cabe na altura de uma tela só.
- Termos resolvidos no glossário: Categoria.
- ADR proposto: nenhum.

## Rodada 4 — 2026-12-10 02:28

| # | Pergunta | Recomendação | Resposta do humano |
|---|---|---|---|
| 1 | Na geração, o documento fica numa página. Os campos aparecem juntos ao lado, com nome e valor. A descrição só no campo em foco. Se a lista passar da tela, só a lista se move. | Sim. Documento parado e campos juntos ao lado. | Sim |
| 2 | Na conferência ela pode voltar aos campos com os valores preservados e depois baixar. | Sim. Voltar preserva os valores. | Sim |
| 3 | O download só abre quando todo campo tem valor. O valor por extenso não se digita. Campo apagado é apontado na conferência. | Sim. Campo vazio segura o download. | Sim |
| 4 | O template só entra na escolha depois da confirmação. Sair no meio guarda um rascunho retomável, fora da escolha. | Sim. Rascunho retomável e fora da escolha. | Sair no meio descarta. Só existe template confirmado. |
| 5 | Depois de confirmar, os campos ficam fixos. Mudar a definição é cadastrar de novo. Na geração ela só altera valores. | Sim. Template confirmado fica fixo. | Sim |
| 6 | Análise sem campo deixa marcar trechos à mão. Confirmar exige ao menos um campo. Arquivo que não abre não grava nada. | Sim. Sem campo ela marca à mão; arquivo inválido não grava. | Sim |
| 7 | A retenção é um único campo de texto, com palavras e número juntos. A data de vigência é data. O valor é moeda. | Sim. Retenção é um texto só. | Sim |

- Fatos levantados sem perguntar: nenhum.
- Termos resolvidos no glossário: Retenção, Data de vigência, Valor por extenso.
- ADR proposto: nenhum.

## Rodada 5 — 2026-12-10 02:30

| # | Pergunta | Recomendação | Resposta do humano |
|---|---|---|---|
| 1 | Se o provider ao vivo falha, título, categoria e arquivo continuam. Ela escolhe outro provider e a análise roda de novo. Nada vira template antes da confirmação. | Sim. A nova tentativa reaproveita título e arquivo. | Sim |
| 2 | O título é único entre os templates confirmados. Repetir avisa em linguagem humana e ela ajusta o título sem perder os campos. | Sim. Título único, e o aviso deixa ajustar. | Sim |
| 3 | Ela pode remover um template confirmado. O arquivo já baixado fica com ela. | Sim. Dá para remover um template confirmado. | Sim |
| 4 | Gerar é uma sessão. Sair no meio descarta os valores digitados. O template e os valores de origem permanecem. Não há lista de contratos baixados. | Sim. Só o template confirmado permanece. O DOCX fica com ela. | Sim |
| 5 | O escopo de produto é o fluxo fechado, mesmo que a construção passe de cerca de 6 horas. O prazo do brief é risco e critério de ordem para a arquitetura. | Sim. O fluxo fechado é o MVP. As 6 horas orientam a ordem. | Sim |

- Fatos levantados sem perguntar: nenhum.
- Termos resolvidos no glossário: nenhum nesta rodada.
- ADR proposto: nenhum. A fronteira da entrevista ficou vazia.

## Rodada 6 — 2026-12-10 02:57

Ajuste do PRD pedido pelo humano, com o protótipo `contracts_connected_ux_prototype.html` como modelo de interação. Funcionalidades além desse arquivo permanecem.

| # | Pergunta | Recomendação | Resposta do humano |
|---|---|---|---|
| 1 | O select de provider é uma etapa antes da análise. | O select fica antes da análise. | Não é etapa. Fica num select no canto da página, visível o tempo todo. A pessoa muda quando quiser. Só é usado em momentos específicos. |
| 2 | Na validação, o campo da vez segue o destaque geral. | Destaque dos trechos variáveis. | Vai um por vez e o da vez é destacado de um jeito diferente. |
| 3 | No passo do campo ela ajusta nome, descrição e tipo. | Nome, descrição e tipo no mesmo passo. | Não terá tipo. A revisão guiada pergunta se a informação muda, com sim (variável) ou não (fixa), e confirma o próximo. |

Leitura do protótipo, sem perguntar:

- Cadastrar começa numa tela só: nome do template, categoria opcional e um arquivo. Em seguida há uma espera curta de análise. A revisão vem depois, com o documento e o painel.
- Campo em que a análise tem nome: a pergunta é se a informação muda. O nome aparece no título. A descrição aparece na opção sim. Não há campo de tipo.
- Campo incerto: o painel pede nome e descrição sugeridos, editáveis, e a mesma escolha sim ou não. Também sem tipo.
- Campo adicional, no resumo: um diálogo com nome e descrição. Sem tipo.
- O resumo mostra quantos campos ficaram variáveis, fixos e adicionais, deixa revisar de novo e salvar.
- Gerar contrato, no protótipo: escolher um template em card, preencher os campos juntos num formulário e só então ver o documento e gerar o Word.
- O arquivo não tem select de provider, persistência, remoção, título único nem DOCX real. Isso continua como acréscimo da entrevista.

- Fatos levantados sem perguntar: o protótipo está em `contracts_connected_ux_prototype.html`. A interface de exemplo está em português; a decisão de interface em inglês permanece.
- Termos resolvidos no glossário: Sugestão, agora sem tipo escolhido pela pessoa.
- ADR proposto: nenhum.
