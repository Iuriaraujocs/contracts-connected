---
name: us2spec
description: "Lê uma User Story ou um bug do backlog do projeto e transforma em spec técnica com soluções propostas e plan.md. Agnóstico de ferramenta e de tecnologia: a fonte padrão são arquivos .md em .ai/backlog/. Para na aprovação do plano e não implementa. Use para analisar uma US ou um bug, ou criar a spec. O desenvolvimento, o QA e o pull request seguem a skill demand-flow. Invoque com /us2spec <ID> ou /us2spec <ID> <projeto>"
argument-hint: "<ID> [projeto]"
version: "1.1.0"
---

# us2spec — User Story → Spec + Soluções

## Configuração

- **Projeto e stack**: `.cursor/rules/project.mdc`. `<PROJECT>` é o identificador declarado lá.
- **Fonte da US**: [sources.md](./references/sources.md). Padrão: um diretório por US em `.ai/backlog/`.
- **Template da US no backlog**: [user-story-template.md](./assets/user-story-template.md)
- **Template do bug no backlog**: [bug-template.md](./assets/bug-template.md)

## Quando Usar

- Transformar uma User Story em spec técnica e `plan.md`
- Avaliar complexidade e alternativas antes de codar
- O ciclo com código, QA e pull request começa em `demand-flow`, não aqui

## Workflow

### 1. Parsear argumentos

Extraia do argumento do usuário:
- `US_ID`: identificador do item (obrigatório). `BUG0001` busca o prefixo `BUG`. `US0020` ou só `0020` busca o prefixo `US`
- `PROJECT`: identificador do projeto (opcional, default: o de `project.mdc`)

Sem `US_ID`, pergunte. Se `project.mdc` ainda tiver o identificador `a definir` e o argumento não trouxer projeto, pergunte antes de gravar qualquer arquivo.

### 2. Ler a User Story da fonte

Siga [sources.md](./references/sources.md). Na fonte `backlog`, procure `.ai/backlog/US<NNNN>-*/US<NNNN>-*.md` ou, se o ID começar com `BUG`, `.ai/backlog/BUG<NNNN>-*/BUG<NNNN>-*.md`.

- Nenhum arquivo: informe e encerre. Não crie o item.
- Vários arquivos: pare e pergunte qual.

Extraia: título, tipo, critérios de aceitação, anexos, dependências, `refs` e notas. Em user story, extraia também a narrativa e as regras de negócio. Em bug, extraia severidade, sintoma, comportamento esperado e onde. Não reescreva bug como narrativa Como / Quero / Para.

Leia também o contexto do produto, nos paths da seção Produto de `project.mdc`, quando existir: a seção do PRD e a tela do protótipo citadas em `refs`, o System Design, `architecture.md`, os ADRs aceitos e o glossário. E leia o código atual dos repositórios que a US toca: o que já existe e os padrões estabelecidos. A spec parte desse estado.

### 3. Analisar e classificar complexidade

Avalie a complexidade conforme o [guia de complexidade](./references/complexity-guide.md):
- **Simples**: 1 solução
- **Média**: 2 soluções
- **Complexa**: 3 soluções

### 4. Gerar a Spec

Preencha o [template de spec](./assets/spec-template.md) com base no conteúdo da US.

Regras gerais:
- Seja preciso, não verboso
- Separe o **QUÊ** do **COMO**
- Sinalize explicitamente o que está **fora do escopo**
- Liste perguntas em aberto se houver ambiguidades nos critérios de aceitação

**Regras de testabilidade (TDD-ready)**:
- Todos os requisitos devem ser verificáveis — evite linguagem subjetiva ("rápido", "seguro", "intuitivo"); use critérios mensuráveis ("< 500ms", "HTTP 401", "campo obrigatório")
- Critérios de aceitação **devem** seguir o padrão BDD:
  ```
  Given [contexto/pré-condição]
  When  [ação do usuário ou do sistema]
  Then  [resultado observável esperado]
  ```
- Inclua cenários positivos (happy path) **e** negativos (edge cases, falhas, entradas inválidas) sempre que aplicável
- Cada critério deve ser inequívoco: dois desenvolvedores lendo o mesmo critério devem chegar à mesma conclusão

**Regras de contratos (API / dados)**:
- Toda interação externa (endpoint, evento, fila, storage) deve ter contrato explícito na seção `## Contratos`
- Para cada endpoint defina: método, path, request (schema), response (schema), códigos de sucesso e erro, e o schema de erro padrão
- O contrato é o acordo entre quem consome e quem fornece. Ambiguidade de contrato vai para Perguntas em Aberto

### 5. Propor Soluções

Para cada solução, preencha o [template de solução](./assets/solution-template.md).

Regras:
- Soluções devem ser genuinamente diferentes (não variações cosméticas)
- Sempre inclua tradeoffs honestos
- Indique qual você recomenda e por quê
- Soluções devem ser compatíveis com a stack declarada em `project.mdc`. Se a stack ainda estiver `a definir`, a escolha de tecnologia vira pergunta em aberto, ou parte explícita da solução
- Soluções respeitam os ADRs aceitos e os padrões de `architecture.md`. Solução que exige mudar um ADR é pergunta em aberto, não alternativa silenciosa

### 6. Salvar spec em diretório próprio

```
.ai/specs/<PROJECT>/user-stories/<PREFIXO><ID>-<descricao-curta>/spec.md
```

Regras:
- `descricao-curta`: 2–4 palavras em inglês, kebab-case, derivadas do título da US (ex: `create-user`, `add-attachment-field`)
- `spec.md` contém: spec + todas as soluções em sequência, com frontmatter `status: draft`
- Crie os diretórios necessários se não existirem
- Se `spec.md` já existir (spec revisada no mesmo ciclo), **sobrescreva** com o conteúdo atualizado
- Correção depois do merge não usa este arquivo: o `demand-flow fix` grava `fixes/NN/spec.md` e deixa este intacto
- Se o item tiver protótipo, tela do protótipo do produto em `refs` ou aceite visual, grave também `design-spec.md` e `prototypes/` no mesmo diretório, como em [design-spec](../demand-flow/references/design-spec.md)
- Não altere nada dentro do diretório do item em `.ai/backlog/`

### 7. Aguardar aprovação (spec-driven)

Após salvar o arquivo e apresentar spec e soluções no chat, **não implemente nada**. Pergunte:

> "Qual solução seguimos? Há ajustes na spec antes de começar?"

Quando o usuário confirmar a solução:
1. Crie `plan.md` no mesmo diretório da spec
2. O `plan.md` lista: tarefas ordenadas, arquivos a criar/modificar por repositório de `project.mdc`, dependências entre tarefas, critérios de validação. Tarefa visual cita o arquivo em `prototypes/` e a seção de `design-spec.md`
3. Pare. Não escreva código neste turno.

### 8. Encerrar na spec

Código, branch, QA e pull request não pertencem a esta skill. Quando o plano estiver salvo, diga que a continuação é a skill `demand-flow` e encerre o turno.
