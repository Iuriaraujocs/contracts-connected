# Fontes de User Story

A skill não depende de ferramenta. A US vem de uma fonte, e toda fonte entrega os mesmos campos: título, tipo, narrativa, critérios de aceitação, anexos, dependências e notas.

## Fontes ativas

| Fonte | Onde | Padrão |
|---|---|---|
| `backlog` | `.ai/backlog/US<ID>-<slug>/` | sim |

### `backlog`

Uma US, um diretório. O nome do diretório é `US<ID>-<slug>`.

```text
.ai/backlog/US<ID>-<slug>/
  US<ID>-<slug>.md          # a User Story
  <imagens, artefatos, notas e o que mais pertencer à US>
```

- O `.md` tem o mesmo nome do diretório e segue [user-story-template.md](../assets/user-story-template.md).
- `<ID>` é o identificador do frontmatter `id`.
- Imagem, protótipo e qualquer outro arquivo da US ficam nesse diretório, na raiz ou em subpasta, e são citados no campo `attachments` com path relativo ao diretório da US.
- O conteúdo da US é escrito pelo `requirements-analyst` ou pelo `solution-architect` (US técnica), com aprovação do humano, pela skill product-flow. O humano também pode escrever à mão.
- Esta skill lê e não altera. O campo `status` é mantido pela demand-flow, como em [status da demanda](../../demand-flow/references/status.md#status-da-us-no-backlog).
- O índice ordenado do backlog é `.ai/backlog/BACKLOG.md`.

## Acrescentar outra fonte

Para ler de uma ferramenta (Azure DevOps, Jira, GitHub Issues, Linear), acrescente uma linha na tabela acima e uma seção com:

1. Como buscar pelo ID (MCP, CLI ou API) e o que fazer se falhar.
2. O mapeamento dos campos da ferramenta para os campos desta página.
3. Como baixar os anexos para o diretório da US, ou direto para `prototypes/` da spec.

Declare a fonte padrão em `.cursor/rules/project.mdc`, seção Backlog. Não grave token nem URL privada aqui.
