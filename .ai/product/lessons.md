# Lições

## 2026-12-10 — discovery

- Fato: Nos três subcontratos de exemplo, a retenção é 10% em Gulfstream e Summit Ridge (projeto Riverside) e 5% em Palmetto (Lakewood, o mesmo projeto da Bayside). O catálogo publicado não tem campo de retenção. Nome do subempreiteiro, número e projeto repetem no cabeçalho e no rodapé.
- Próxima vez: tratar número dentro de cláusula como candidato a merge field e substituir todas as ocorrências, inclusive cabeçalho e rodapé.
- Evidência: texto dos três `.docx` em `docs/` do brief First contract in 10 minutes.

## 2026-12-10 — discovery

- Fato: Três templates ou três documentos na mesma tela já atrapalham. O cadastro anda um campo por vez, depois que a pessoa viu o documento.
- Próxima vez: desenhar a etapa com uma ação principal e o documento em destaque, e deixar a lista de templates para um seletor de um item.
- Evidência: resposta da rodada 2 sobre o fluxo guiado.

## 2026-12-10 — discovery

- Fato: Cadastrar template é um campo por vez. Gerar contrato mostra os campos daquele template juntos.
- Próxima vez: não copiar o passo a passo do cadastro para a geração. São duas cadências.
- Evidência: resposta da rodada 3, pergunta sobre gerar o contrato.

## 2026-12-10 — discovery

- Fato: O fluxo fechado nas entrevistas é o escopo de produto. As cerca de 6 horas do brief ordenam a construção e não apagam jornada.
- Próxima vez: na arquitetura, sequenciar o que sai primeiro e escrever o risco de prazo no PRD e na arquitetura, sem reabrir a discovery por causa do relógio.
- Evidência: resposta da rodada 5 sobre escopo e prazo.

## 2026-12-10 — discovery

- Fato: O catálogo publicado lista o valor por extenso como texto digitável. A entrevista fechou que ele acompanha a moeda e não se digita. O PRD segue a entrevista.
- Próxima vez: quando o catálogo e a entrevista divergirem, o PRD fica com a entrevista e o conflito aparece no texto.
- Evidência: `catalog.json`, campo `scope_amount_in_words`; F02, F06 e F07 em `.ai/product/prd/prd.md`.

## 2026-12-10 — discovery

- Fato: O HTML de interação divergiu do PRD na revisão e na geração. A rodada 6 manda seguir essa interação e manter o que a entrevista acrescentou e o arquivo não mostra.
- Próxima vez: ler o protótipo de interação antes de congelar layout no PRD.
- Evidência: `contracts_connected_ux_prototype.html` e a versão 2 de `.ai/product/prd/prd.md`.

## 2026-12-10 — prototype

- Fato: O HTML de referência pinta sugestão conhecida e sugestão incerta. Os estados desta rodada são a frase da vez, a pendente, a que muda e a que fica escrita.
- Próxima vez: fechar essa lista de estados antes de reaproveitar cor de um HTML anterior.
- Evidência: `.ai/product/system-design/system-design.md`, seção Identidade visual.

## 2026-12-10 — prototype

- Fato: Este workspace não tem MCP cujo nome contenha Playwright. A rodada 1 não tem screenshot.
- Próxima vez: confirmar o MCP antes de contar com imagem, e mesmo assim gravar o id de cada tela.
- Evidência: `.ai/product/prototype/revisions.md`.

## 2026-12-10 — prototype

- Fato: Documento de exemplo não é item de menu. A tela de cadastro listou os três docx para o preview conseguir abri-los.
- Próxima vez: o arquivo entra do computador. Os três continuam sendo os documentos com os quais o produto tem de funcionar, reconhecidos pelo nome quando soltos na área.
- Evidência: botões `choose-sample` em `.ai/product/prototype/app.js` e o pedido da rodada 2.

## 2026-12-10 — prototype

- Fato: Reconhecer só três nomes faz um docx real parecer ilegível.
- Próxima vez: na prévia, a extensão decide se o arquivo entra. O nome só escolhe qual leitura mostrar.
- Evidência: `onFile` em `.ai/product/prototype/app.js` e a rodada 3 de `revisions.md`.

## 2026-12-10 — prototype

- Fato: Atalho de teste na faixa que já diz que não faz parte do produto evita ser lido como passo do fluxo.
- Próxima vez: controle só para teste fica no rodapé Preview only, não no painel da revisão.
- Evidência: botão Accept all blanks em `.ai/product/prototype/index.html`.

## 2026-12-10 — prototype

- Fato: Utilitários do Tailwind no `app.js` ganham da folha se o override não for mais específico.
- Próxima vez: numa troca visual, apontar sombra, título e raio para as variáveis com prioridade.
- Evidência: `rounded-full` dos modos continua em pílula na aparência Minute.

## 2026-12-10 — prototype

- Fato: Utilitário Tailwind no `app.js` ganha da variável.
- Próxima vez: numa troca de marca, trocar a classe do botão, não só o token da tinta.
- Evidência: `bg-action` em `.ai/product/prototype/app.js` na rodada 6.

## 2026-12-10 — prototype

- Fato: A espera do arquivo não pode usar o timer da análise.
- Próxima vez: um timeout separado evita disparar a leitura sozinho.
- Evidência: `fileWait` em `.ai/product/prototype/app.js`.

## 2026-12-10 — architecture

- Fato: O npm `superdoc` é AGPL-3.0 e depende de `@superdoc/docx-engine`, proprietário.
- Próxima vez: na leitura de licença, conferir o NOTICE do pacote além do SPDX do editor.
- Evidência: ADR 0004 e `.ai/product/architecture/architecture.md`.

## 2026-12-10 — architecture

- Fato: Prompt injection e teto de contexto estavam dentro do bullet de validação de entrada na versão 1; o humano leu como ausência de segurança.
- Próxima vez: ameaça de injeção e limite do prompt da IA ganham título próprio na arquitetura, não um subitem de validação.
- Evidência: ajuste de 2026-12-10 e `.ai/product/architecture/architecture.md` versão 2.

## 2026-12-12 — backlog

- Fato: O bug de listagem nasceu com largura, breakpoint e estado vazio. O humano reduziu ao alinhamento à direita dos botões e à cor de perigo do Remove.
- Próxima vez: quando o pedido nomear dois fatos visíveis, o critério fica nesses dois. O resto vai para Fora deste bug.
- Evidência: ajuste de BUG0004 em `.ai/backlog/BUG0004-listagem-template-acoes-na-linha/`.

## 2026-12-12 — implementation

- Fato: O pré-preenchimento do formulário de geração está no protótipo, no PRD F06, no System Design e na US 0017 CA02. O humano decidiu que a página abre vazia.
- Próxima vez: quando o humano divergir de artefato aprovado, registrar em Notas e não alterar o protótipo nem a US já `done`.
- Evidência: `.ai/backlog/BUG0008-formulario-abre-com-dados-do-template/BUG0008-formulario-abre-com-dados-do-template.md`.
