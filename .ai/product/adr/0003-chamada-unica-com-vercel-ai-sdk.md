# Uma chamada estruturada com o Vercel AI SDK

Status: proposed

A análise e a sugestão de nome usam uma chamada do Vercel AI SDK, com a resposta presa a um schema Zod. `GeminiProvider`, `GroqProvider` e `DemoProvider` implementam a mesma interface `AIProvider`. O Demo devolve objeto válido sem chave. Este ADR guarda o ensaio. A arquitetura só aponta para cá.

## O que o MVP pede do modelo

O trabalho do modelo, no PRD, é uma chamada. Na análise (F02), a resposta é uma lista de Sugestões: trecho, nome e descrição, e se o nome veio incerto. No Campo adicional, a chamada devolve nome e descrição de um trecho. A geração (F06) não entra nessa conta: o Document Service substitui os Merge fields aceitos e não pede modelo. O arquivo de exemplo cabe no contexto (cerca de 4 mil caracteres, uma página, catálogo de pouco mais de 20 campos). Quem aprova o trecho é a Renee, um sim ou um não por vez. As cerca de 6 horas ordenam a construção; não criam um segundo desenho com orquestrador.

O contrato dessa resposta é `generateText` com `Output.object` e um schema Zod, igual nos dois providers ao vivo. `GeminiProvider` e `GroqProvider` só escolhem o modelo. `DemoProvider` devolve um objeto que passa no mesmo Zod, sem rede. A chamada vai sem ferramentas: o schema não é uma ferramenta de ler arquivo, editar DOCX ou buscar serviço. Se o corpo não valida, a chamada falha, e o Document Service trata como provider sem resposta. Não há texto livre para aproveitar assim mesmo. Não há retry automático (`maxRetries` 0).

## Por que as alternativas não cabem

LangGraph fica fora porque o ciclo não tem grafo. Não há passo em que o modelo escolha a próxima ferramenta, revise a própria cláusula ou escreva o DOCX. Um grafo seria um runtime a mais para uma chamada só, e o lugar natural de enfiar o modelo de volta na geração. A sequência do MVP sobe o Demo nessa interface e liga Gemini e Groq depois, sem um orquestrador no meio.

RAG fica fora porque a comparação do MVP é este documento contra o catálogo, na mesma chamada. Não há corpus de Subcontratos para recuperar. Índice, embedding e trechos vizinhos aumentariam o contexto com texto que o modelo não precisa ver, e texto a mais é superfície a mais de injeção. O catálogo vai inteiro, porque ele é curto.

MCP fica fora porque é um protocolo de ferramenta. O brief manda o modelo trabalhar sem ferramenta, com o documento tratado como dado. Expor arquivo, catálogo ou o Document Service como tool daria ao texto do Word um caminho para pedir uma ação. O sim e o não da Renee são a única ação sobre o trecho.

Fine-tuning fica fora porque não há conjunto rotulado. O controle da linguagem é a revisão humana e a Cláusula travada copiada do Template, não um modelo afinado para redigir. Afiar modelo também fixaria um comportamento que o MVP quer decidido na tela, campo a campo.

O AI Gateway do próprio SDK fica de fora. Um fallback entre provedores esconderia a falha de Gemini ou de Groq. O PRD manda parar, com mensagem humana, e manter Título, Categoria e arquivo.

## Consequences

Os dois providers ao vivo compartilham `generateText` e `Output.object`. O módulo de IA é o único com chave e com o pacote `ai`. A fronteira do que entra no prompt está no ADR 0005.
