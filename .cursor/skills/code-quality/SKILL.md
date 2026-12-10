---
name: code-quality
description: "Diretivas curtas de qualidade de código, agnósticas de linguagem e de framework, para backend e frontend. O detalhe da stack fica com o modelo, com o código existente e com uma skill específica da tecnologia, quando houver. Use ao escrever, revisar ou refatorar código de aplicação."
version: "1.0.0"
---

# code-quality

Diretivas. Não fixam framework, pasta, biblioteca nem idioma de nomes. Isso vem de `.cursor/rules/project.mdc`, do código que já existe no repositório e do julgamento do modelo. Uma skill específica da tecnologia, quando existir, prevalece sobre esta.

- Separe borda, regra de negócio e acesso a dados. A borda valida a entrada, chama a regra e devolve a resposta. Não contém regra nem consulta.
- Uma responsabilidade por unidade. Extraia por intenção, não por tamanho.
- Só o que foi validado chega à persistência. A resposta segue o contrato, nunca a estrutura interna de armazenamento.
- Erro de negócio é explícito e vira o código de resposta do contrato. Não engula exceção.
- Listagem tem limite. Não consulte em laço o que cabe numa consulta só.
- Autorização é declarativa. Em acesso por identificador, confira o dono do recurso.
- Segredo fica fora do código, do versionamento e do log. Não registre dado pessoal.
- Siga o padrão já estabelecido no repositório. Onde não houver, use o idiomático da stack e mantenha a consistência.
- Rode o formatador e o linter declarados em `project.mdc` antes de entregar a leva.
