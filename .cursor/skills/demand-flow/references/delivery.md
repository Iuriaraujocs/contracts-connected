# Delivery da demanda

O delivery confirma a qualidade já aceita e abre o pull request. Não implementa, não corrige produto e não faz merge.

## Antes de abrir

1. Confirme que `demand.md` está em `in-delivery` e que a aprovação de QA está registrada.
2. Leia `changes.md`. Crie os commits que ainda estão só no working tree, um por entrada, com a mensagem de [git.md](git.md). Arquivo da US que não está no histórico não entra no commit. Se o produto da demanda estiver fora do histórico, pare e devolva `bloqueado`.
3. Rode de novo os comandos registrados no último relatório de QA, no ambiente de [ambiente.md](ambiente.md).
4. Se um comando falhar, pare. Veredito do retorno: `bloqueado`, rota `humano`. Não abra pull request em cima de teste vermelho.
5. Push somente da branch da demanda, sem `--force`:

```bash
git -C <repo> push -u origin <branch>
```

## Pull request

Um pull request por repositório que tiver commit na branch. Destino: a branch de integração de `project.mdc`. Origem: a branch da demanda.

Numa correção, `changes.md`, o relatório e o `pr.md` são os de `fixes/NN/`, como em [fix.md](fix.md). Não commite de novo as entradas da entrega.

### Configuração

O host é o declarado em `project.mdc`, seção Git e entrega. Hoje: GitHub, pelo MCP `github`.

- Owner e repositório: extraídos de `git -C <repo> remote get-url origin`.
- Token: variável de ambiente do usuário (`GITHUB_PERSONAL_ACCESS_TOKEN`), referenciada em `.cursor/mcp.json`. Não grave token, senha nem PAT em `pr.md`, `demand.md`, relatório de QA nem em script versionado.
- Se o MCP não aparecer na sessão, o humano pode reativar o servidor no host (Cursor: configuração de MCP; OpenCode: `/mcps`). Enquanto isso, siga a cadeia abaixo sem inventar URL.

### Cadeia para abrir o PR

Só comece depois do push bem-sucedido da branch no repositório que terá PR.

1. **MCP do host** (`github`): descubra o schema do namespace antes de chamar. Um PR por repositório com commit.
2. **CLI do host** (`gh pr create`): só se o binário estiver no PATH e autenticado. Mesmo destino e mesma origem.
3. **API REST**: `POST /repos/<owner>/<repo>/pulls` em `https://api.github.com`, header `Authorization: Bearer <token da variável de ambiente>`, corpo JSON com `head`, `base`, `title`, `body`. Script temporário só na sessão, sem commitar token.
4. **Rascunho humano**: se os três falharem, grave título e corpo em `delivery/pr.md` (ou `fixes/NN/delivery/pr.md`), inclua branch e SHAs dos commits entregues, e devolva `bloqueado`, rota `humano`. Não invente URL nem número.

Em outro host (GitLab, Azure Repos, Bitbucket), a cadeia é a mesma: MCP do host, CLI do host, API REST, rascunho. O host e a URL da API vêm de `project.mdc`.

### O que não conta como PR aberto

O host costuma imprimir, depois do push, um link de criação (`.../pull/new/<branch>`, `.../compare/...`, `merge_requests/new?...`). Isso é formulário, não PR existente. Não use esse link em `demand.md`, em `prs:`, no retorno do delivery nem como se o evento `delivery.pr` já tivesse PR criado.

PR aberto: URL com número (`/pull/<número>` ou equivalente retornado pelo MCP ou pela API), um por repositório.

### Depois que o PR existir

1. Atualize `delivery/pr.md` (ou o da correção) com as URLs reais, branch, SHAs e título usado.
2. O orquestrador registra `delivery.pr`, preenche `prs:` no frontmatter de `demand.md` e coloca o status em `awaiting-merge`.

O delivery não grava `demand.md`; devolve as URLs no retorno.

Título da entrega:

```text
US <ID>: <título curto da US>
```

Título da correção:

```text
US <ID> correção NN: <título curto>
```

Corpo:

```markdown
## Summary
<2 a 4 linhas: o que a US entrega e qual solução foi aprovada>

## Spec
- Solução: <nome>
- Entrega: `spec.md` e `plan.md` da raiz da US
- Correção: `fixes/NN/spec.md` e `fixes/NN/plan.md`, quando for correção

## Test plan
- [ ] Comandos reexecutados no delivery: <lista e resultado>
- [ ] QA aceito em <path do report.md>
- [ ] Critérios de aceitação cobertos no relatório de QA

## Riscos
<só o que a spec marcou como médio ou alto; senão "nenhum além do escopo da US">
```

Não peça para o humano aprovar dentro da ferramenta de PR como se o merge já pudesse ser feito pelo agente. Devolva as URLs e pare.

## Acompanhamento até o merge

O merge continua manual. O `delivery-engineer` volta em `awaiting-merge`, na fase de acompanhamento, quando o humano avisar que fez o merge ou pedir para verificar o PR.

1. Para cada URL em `prs:` de `demand.md`, consulte o host pela mesma cadeia: MCP, CLI, API REST. Leia estado, base, checks, revisões e comentários não resolvidos.
2. Todos mergeados na branch de integração: mude o `status` da US para `done` no frontmatter dela e no `BACKLOG.md`, como em [status.md](status.md#status-da-us-no-backlog). Devolva os SHAs de merge. O orquestrador grava `merge.confirmed`, marca a aprovação de merge e muda a demanda para `done`.
3. Algum aberto: não mude nada. Devolva o estado de cada PR, os checks vermelhos com o trecho relevante do log e os comentários que pedem mudança. O orquestrador grava `pr.checked` e pergunta a rota.
4. PR fechado sem merge: devolva `bloqueado`, rota `humano`.

Se o host não responder, não presuma merge. Devolva `bloqueado` e peça a confirmação ao humano. A confirmação explícita dele vale como merge: o orquestrador registra a origem na Nota da aprovação, e o `delivery-engineer` grava `done` no turno seguinte.
