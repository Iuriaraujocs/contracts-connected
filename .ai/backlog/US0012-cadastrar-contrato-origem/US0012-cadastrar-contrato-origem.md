---
id: "0012"
title: "Cadastrar Contrato de origem com Título e Categoria"
type: user-story
status: in-spec
priority: alta
created: 2026-12-10
tags: [functional, f01]
attachments: []
depends_on: ["0005", "0006"]
refs:
  - F01
  - prototype#/templates/new
  - system-design/system-design.md#mapa-de-telas
  - prd/prd.md#f01--cadastrar-um-contrato-de-origem-com-título-e-categoria
---

# US 0012 — Cadastrar Contrato de origem com Título e Categoria

## Narrativa

**Como** Renee Castillo, Operations Manager da Empreiteira
**Quero** trazer um Subcontrato Word do meu computador, dar um Título e opcionalmente uma Categoria, e disparar a análise
**Para** começar a criar um Template a partir desse Contrato de origem, um arquivo por vez, sem menu com documentos prontos

## Critérios de aceitação

```gherkin
Scenario: CA01 — Cadastro na ordem arquivo, Título e Categoria
  Given estou no modo de configurar template em #/templates/new
  And a interface visível está em inglês
  When observo a tela de cadastro
  Then a primeira seção permite arrastar um arquivo Word ou abrir o diálogo Choose a file dentro dessa seção
  And abaixo vêm o campo Título obrigatório e o campo Categoria opcional
  And não há menu ou botões que ofereçam os três documentos de docs/ como opções prontas
```

```gherkin
Scenario: CA02 — Ação dispara análise com provider do canto
  Given um arquivo .docx válido selecionado na zona de arquivo
  And Título preenchido com "Lakewood concrete"
  And o select do canto está em Demo
  When aciono a ação que inicia a leitura do documento
  Then sou levada a #/templates/new/analysis com indicação de espera curta
  And a análise usa o provider selecionado naquele momento
  And nenhum Template é gravado antes da confirmação posterior
```

```gherkin
Scenario: CA03 — Título duplicado entre Templates confirmados
  Given já existe um Template confirmado com Título "Riverside HVAC"
  And estou em #/templates/new com novo arquivo e Título "Riverside HVAC"
  When tento prosseguir para análise ou confirmação conforme o ponto do fluxo em que o título é validado
  Then vejo aviso em linguagem humana em inglês de que o Título já está em uso
  And posso ajustar o Título sem perder arquivo nem Categoria já informados
```

```gherkin
Scenario: CA04 — Arquivo que não abre
  Given estou em #/templates/new com Título preenchido
  When envio um arquivo que o produto não consegue ler como Word válido
  Then vejo mensagem em linguagem humana em inglês explicando que o arquivo não abriu
  And nada do cadastro é gravado como Template
  And Título, Categoria e a seleção de arquivo permanecem na tela para correção
```

```gherkin
Scenario: CA05 — Sair antes de salvar descarta o cadastro
  Given iniciei cadastro com arquivo e Título mas ainda não confirmei Template
  When saio do fluxo ou recarrego o app antes de salvar na etapa de resumo
  Then esse cadastro em andamento não aparece na escolha de Templates
  And só Templates confirmados existem na persistência
```

```gherkin
Scenario: CA06 — Carga curta ao escolher um Word, sem disparar a análise
  Given estou em #/templates/new
  When solto ou escolho um arquivo .doc ou .docx
  Then a área do arquivo mostra "Opening your file…"
  And a ação Read my document fica desabilitada
  And a análise não começa sozinha
  When cerca de 700 ms passam
  Then o nome do arquivo aparece na área
  And Read my document volta a ficar disponível
  When solto outro Word antes desses 700 ms terminarem
  Then a carga recomeça com o arquivo novo
  When escolho um arquivo que não é Word
  Then a mensagem humana de arquivo que não abre aparece na hora, sem essa carga
```

## Regras de negócio

- O Título é o nome que a Renee dá ao Template, não o nome do arquivo.
- A Categoria é texto curto livre, opcional, sem lista fechada.
- Título único entre Templates confirmados.
- Um Contrato de origem por vez; os três arquivos de docs/ servem apenas quando ela os traz do computador.
- Sair no meio do cadastro, antes de salvar, descarta; nesta etapa ainda não existe Template.

## Fora desta US

- Comportamento do select de provider (US 0013, F02).
- Revisão sim/não campo a campo (US 0014, F03).
- Resumo, Campo adicional e salvar Template (US 0015, F04).

## Anexos

- Protótipo aprovado rodada 7: `.ai/product/prototype/index.html` (#/templates/new). Screenshot aprovada: nenhuma (ver perguntas do PRD).

## Notas

- A espera após disparar a análise não é etapa de escolha de provider.
- A carga "Opening your file…" é só a escolha do arquivo (rodada 7 do protótipo). Com prefers-reduced-motion o indicador não gira e o texto permanece.
- Cenário de aceite Bayside usa qualquer um dos três docx quando importados manualmente.