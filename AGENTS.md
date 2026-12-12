# Instruções do projeto (OpenCode)

A fonte única das diretivas de AI deste projeto é `.cursor/`, compartilhada com o Cursor:

| O quê | Onde |
|---|---|
| Perfil do projeto (domínio, stack, repositórios, ambiente, comandos, git, paths) | `.cursor/rules/project.mdc` |
| Diretivas de qualidade | `.cursor/rules/quality.mdc` |
| Skills | `.cursor/skills/<id>/SKILL.md` |
| Subagents | `.cursor/agents/<nome>.md` (descobertos pelo OpenCode via `.opencode/agents/`) |

Regras de convivência:

- Leia `.cursor/rules/project.mdc` antes de qualquer etapa que dependa de stack, repositório, comando ou path.
- Não copie conteúdo de `.cursor/` para cá nem para `.opencode/`: use ponteiros.
- Para carregar uma skill, use `@<skill-id>` no prompt ou a ferramenta `skill`.
- A ferramenta de pergunta é `question` (equivale ao `AskQuestion` do Cursor).
- Fluxos de trabalho: `/demand-flow`, `/product-flow`, `/us2spec`, `/export-session`.
