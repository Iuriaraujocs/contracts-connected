# SuperDoc sob AGPL e engine proprietário

Status: accepted

O brief manda usar SuperDoc para abrir, renderizar e inspecionar o Word, e manda o Document Service usá-lo na leitura e na geração do DOCX. O pacote `superdoc` (referência npm 2.39.0, em 2026-12-10) é AGPL-3.0 e declara licença comercial para uso proprietário. A instalação puxa `@superdoc/docx-engine`, que não é open source: a SuperDoc DOCX Engine Proprietary License (versão 2026-07-14) permite o uso como dependência do SuperDoc em avaliação, desenvolvimento, teste e nos usos que a AGPL já permite; produção comercial pede acordo com a SuperDoc. Cliente e Document Service importam SuperDoc. O AI Service não importa.

## Considered options

- Outra biblioteca de DOCX no lugar do SuperDoc. O brief não abre essa troca.
- Licença comercial da SuperDoc, se este produto sair da avaliação. É o caminho previsto pelo próprio editor para deployment proprietário, não um substituto da escolha técnica.

## Consequences

Quem receber o cliente ou o Document Service recebe um trabalho combinado com código AGPL. Modificar o SuperDoc e servi-lo pela rede aciona o dever de oferecer o código-fonte correspondente. A imagem única do ADR 0006 entrega, no mesmo artefato, o código que liga SuperDoc e o módulo de IA. A porta de loopback é fronteira de prompt, não uma cerca de licença. O AI Service, no código, não importa o pacote. O prompt do modelo não leva código, pacote nem comportamento interno do engine. Ninguém reimplementa o engine a partir dele. Esta arquitetura não esconde a licença e não afirma que o uso comercial já está coberto.
