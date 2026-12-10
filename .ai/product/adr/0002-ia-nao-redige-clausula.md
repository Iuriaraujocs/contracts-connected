# A IA não redige cláusula

Status: accepted

O modelo só devolve Sugestões de Merge field, num objeto que o Zod aceita. O texto do Contrato de origem entra como dado, sem ferramenta. Quem grava o DOCX é o Document Service, substituindo os Merge fields que a pessoa aceitou. A geração não chama modelo, e a Cláusula travada segue como foi aprovada no Template.

## Considered options

- O modelo reescreve a linguagem jurídica. A discovery rejeitou: a Priya aceita nome e número, e recusa cláusula reescrita.
- Ferramenta no modelo para ler, buscar ou editar o arquivo. O brief fecha esse caminho por causa de prompt injection.
- O AI Service devolver o DOCX pronto. Isso tiraria a gravação do service que o brief encarregou da substituição.

## Consequences

Chamada fora do schema, timeout ou silêncio de Gemini ou Groq param o fluxo com mensagem humana. Título, Categoria e arquivo ficam na tela, e não nasce Template. Uma lista vazia que valida no schema é análise sem campo, não falha de provider: a pessoa marca o trecho à mão. O contexto do modelo é só a instrução fixa, o catálogo e o texto extraído daquele arquivo.
