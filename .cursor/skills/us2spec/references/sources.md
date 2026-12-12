# Fontes de item de backlog

A skill não depende de ferramenta. O item vem de uma fonte. User story e US técnica entregam título, tipo, narrativa, critérios de aceitação, anexos, dependências e notas. Bug entrega título, tipo, severidade, sintoma, comportamento esperado, critérios de aceitação, anexos, dependências e notas. Não reescreva bug como narrativa Como / Quero / Para.

## Identificador

| Tipo | Diretório | `id` no frontmatter | Sequência |
|---|---|---|---|
| `user-story`, `technical` | `US<NNNN>-<slug>/` | número de 4 dígitos, ex. `"0020"` | uma sequência só, continua a última US |
| `bug` | `BUG<NNNN>-<slug>/` | token completo, ex. `"BUG0001"` | sequência própria, começa em `BUG0001` |

`<NNNN>` tem 4 dígitos. O diretório e o `.md` têm o mesmo nome. `depends_on` cita `"0018"` para US e `"BUG0001"` para bug.

Na demanda, o argumento aceita `US0020`, `0020` ou `BUG0001`. Só dígitos resolve para o prefixo `US`. Bug sempre leva o prefixo `BUG`, para não colidir com a US de mesmo número.

A spec dos dois tipos fica em `.ai/specs/<PROJECT>/user-stories/<PREFIXO><ID>-<slug>/`. O nome `user-stories` permanece: as demandas já gravadas estão aí. Bug novo entra nesse diretório com prefixo `BUG`.

## Fontes ativas

| Fonte | Onde | Padrão |
|---|---|---|
| `backlog` | `.ai/backlog/US<NNNN>-<slug>/` e `.ai/backlog/BUG<NNNN>-<slug>/` | sim |

### `backlog`

Um item, um diretório.

```text
.ai/backlog/US<NNNN>-<slug>/
  US<NNNN>-<slug>.md        # user story ou US técnica
  <imagens e o que mais pertencer à US>

.ai/backlog/BUG<NNNN>-<slug>/
  BUG<NNNN>-<slug>.md       # bug
  <imagens e o que mais pertencer ao bug>
```

- User story e US técnica seguem [user-story-template.md](../assets/user-story-template.md). Bug segue [bug-template.md](../assets/bug-template.md).
- Imagem e qualquer outro arquivo do item ficam nesse diretório, na raiz ou em subpasta, e são citados no campo `attachments` com path relativo ao diretório.
- User story funcional é escrita pelo `requirements-analyst`. US técnica, pelo `solution-architect`. Bug, pelo `requirements-analyst`. Os três com aprovação do humano. O humano também pode escrever à mão.
- Esta skill lê e não altera. O campo `status` é mantido pela demand-flow, como em [status da demanda](../../demand-flow/references/status.md#status-da-us-no-backlog). O mesmo mapa de status vale para bug.
- O índice ordenado do backlog é `.ai/backlog/BACKLOG.md`. Bug e US aparecem na mesma tabela de ordem. A matriz de cobertura do PRD continua só com funcionalidades. Bug que corrige uma US já coberta não entra como funcionalidade nova.

## Acrescentar outra fonte

Para ler de uma ferramenta (Azure DevOps, Jira, GitHub Issues, Linear), acrescente uma linha na tabela acima e uma seção com:

1. Como buscar pelo ID (MCP, CLI ou API) e o que fazer se falhar.
2. O mapeamento dos campos da ferramenta para os campos desta página.
3. Como baixar os anexos para o diretório da US, ou direto para `prototypes/` da spec.

Declare a fonte padrão em `.cursor/rules/project.mdc`, seção Backlog. Não grave token nem URL privada aqui.
