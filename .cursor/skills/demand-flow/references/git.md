# Git da demanda

Os repositórios são os da tabela Repositórios de `.cursor/rules/project.mdc`. Pode ser um repositório só (monorepo, ou a própria raiz do workspace) ou vários, um por path.

## Branch de integração

A branch de integração é a declarada em `project.mdc`, seção Git e entrega. Neste documento ela aparece como `<integração>`. Se estiver `a definir`, pare e pergunte.

## Nome da branch

O mesmo nome em todo repositório que o plano alterar. O padrão vem de `project.mdc`. Sem padrão declarado:

| Tipo do item | Nome |
|---|---|
| Bug | `fix/BUG<NNNN>-<slug>` |
| Demais | `feature/<NNNN>-<slug>` |

`<NNNN>` da US é o número do frontmatter, sem o prefixo `US`. Exemplo: `feature/0001-create-user`. No bug, o nome leva o prefixo `BUG` para não colidir com a US de mesmo número. Exemplo: `fix/BUG0001-docx-nao-substitui`. `<slug>` é o trecho do diretório da spec depois de `US<NNNN>-` ou `BUG<NNNN>-`.

Não crie branch em repositório que o plano não toca.

## Onde criar

1. `git -C <repo> fetch origin <integração>`
2. `git -C <repo> status --porcelain` e `git -C <repo> rev-parse --abbrev-ref HEAD`
3. Checkout no lugar somente se o working tree estiver limpo e o HEAD for `<integração>`:

```bash
git -C <repo> switch <integração>
git -C <repo> pull --ff-only origin <integração>
git -C <repo> switch -c <branch>
```

4. Caso contrário, worktree. Não troque a branch de um checkout sujo e não faça stash.

```bash
git -C <repo> worktree add -b <branch> <raiz>/.worktrees/<PREFIXO><NNNN>-<slug>/<repo> origin/<integração>
```

`<raiz>` é o caminho absoluto do workspace. O worktree fica fora do repositório. Se o repositório for a própria raiz, use um diretório irmão do workspace e registre o caminho em `demand.md`.

Se a branch já existir, continue nela. Não recrie e não faça reset.

## Commits

Por padrão, quem commita é o `delivery-engineer`, depois do QA aceito e antes do push. Desenvolvimento não commita.

O desenvolvedor mantém o histórico semântico em `changes.md`, na pasta da demanda. Uma entrada por leva coerente, inclusive na volta do QA:

```markdown
## YYYY-MM-DD — <desenvolvimento|correção do QA ciclo N>

- O que mudou:
- Por quê:
- Arquivos:
```

Na volta do QA, a entrada mapeia o que o relatório reprovou, o que mudou no código e por quê. Não descreve arquivo que não foi alterado.

Mensagem do commit, uma linha, no padrão de `project.mdc`. Sem padrão declarado:

```text
#<ID> - <por que a mudança existe>
```

No bug, `<ID>` é o token `BUG<NNNN>`. Na US, `<ID>` é o número, como nas mensagens já usadas.

- Um commit por entrada de `changes.md` que ainda esteja só no working tree.
- Não use `git commit --amend`, `--no-verify`, push `--force` nem altere git config.
- Se o hook falhar, corrija e crie um commit novo.
- Não commite `.env`, credenciais, token, evidência de QA com dado pessoal, nem arquivo fora do escopo do plano e do `changes.md`.
- Não faça commit vazio.
- Não faça push durante o desenvolvimento. O push é do delivery, e só da branch da demanda.
- Commit no meio do desenvolvimento só se o humano pedir isso, por escrito, naquele turno.

## Volta do QA

A volta do QA continua na mesma branch do ciclo. Não abra branch nova para o mesmo ciclo. O desenvolvedor acrescenta a entrada em `changes.md` e deixa o código sem commit.

## Correção depois do merge

Continue a branch da entrega, como em [fix.md](fix.md). Recrie esse mesmo nome a partir de `origin/<integração>` só quando a branch tiver sido apagada. O `changes.md` da correção fica em `fixes/NN/`.
