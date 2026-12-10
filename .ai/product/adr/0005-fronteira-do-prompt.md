# Fronteira do prompt contra injeção

Status: proposed

O Contrato de origem é dado não confiável. Instrução achada no DOCX não vira comando do sistema. O modelo não recebe ferramenta. A única resposta aceita é o objeto Zod. O que entra no contexto é uma allow-list: instrução fixa, catálogo, e o texto extraído marcado como dado. Na sugestão de nome, o dado é só o trecho pedido. A regra operacional, os tetos e o que fica para versão futura estão na seção Segurança de `architecture.md`.

## Considered options

- Tratar o Word como instrução e concatenar o arquivo no system prompt. Qualquer frase do contrato passaria a mandar no modelo.
- Dar ferramenta para ler, buscar ou editar. O texto do arquivo ganharia um caminho de ação, que é o risco que o brief manda fechar.
- Mandar o ZIP, o OOXML cru ou material do SuperDoc. Isso alarga o contexto e mistura dado da Renee com código do editor.

## Consequences

Acima do teto de upload ou do teto de texto extraído, o modelo não é chamado. Falha de schema, timeout ou silêncio param o fluxo como provider sem resposta. Varredura antimalware, sandbox e política de macro não fazem parte desta fronteira: ficam fora do MVP, registradas na arquitetura.
