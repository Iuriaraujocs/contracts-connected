---
name: export-session
description: "Exporta a sessão atual do Cursor para ai-history/, equivalente ao /export do Claude Code. Cada exportação ganha um subdiretório em inglês (timestamp + slug), com a conversa em português (.pt-BR.md) e em inglês (.en.md) e meta.json. Use quando o usuário pedir /export-session, exportar, salvar ou arquivar a sessão ou o chat. Invoque com /export-session <slug-em-inglês> [--include-subagents]."
argument-hint: "<slug-em-inglês> [--include-subagents]"
version: "1.2.0"
---

# export-session — exportar a sessão para `ai-history/`

## Resultado

```text
ai-history/<YYYYMMDD-HHMMSS>-<slug-en>/
  <YYYYMMDD-HHMMSS>-<slug-en>.pt-BR.md
  <YYYYMMDD-HHMMSS>-<slug-en>.en.md
  meta.json
```

- `<slug-en>`: título curto em **inglês**, kebab-case (`sdd-framework-bootstrap`, `export-session-layout`). Não use português no nome do diretório.
- O nome da pasta e o prefixo dos dois `.md` são iguais (`basename` = `YYYYMMDD-HHMMSS-slug-en`).
- Não há `session.source.md`. O transcript fiel em português fica só no `.pt-BR.md`.
- `meta.json` não inclui caminho do transcript (`source`).

## Passos

### 1. Escolher o slug em inglês

Se o usuário não passou slug, proponha um em inglês (2–6 palavras) que resume a sessão e use na chamada do script.

### 2. Gerar o `.pt-BR.md`

Na raiz do workspace:

```bash
node .cursor/skills/export-session/scripts/export-session.mjs --slug "<slug-en>"
```

- `--slug` é **obrigatório** e deve estar em inglês.
- `--include-subagents` só se o usuário pedir.
- `--transcripts "<caminho>"` se o contexto trouxer outro diretório de transcripts.
- Sessão padrão: a mais recente. `--list` e `--id <uuid>` para escolher outra.

O script cria a pasta, grava `<basename>.pt-BR.md` (transcript renderizado, cabeçalhos em português, segredos mascarados), um **esqueleto** `<basename>.en.md` e `meta.json`.

No transcript do Cursor, cada mensagem `assistant` costuma ser um bloco de texto (às vezes vários por turno). Muitos blocos começam com um parágrafo em **português** (resposta visível ao usuário) e seguem com raciocínio em **inglês**, às vezes no mesmo bloco separado por linha em branco. O `.pt-BR.md` preserva tudo; o esqueleto `.en.md` marca parágrafos detectados como PT com `<!-- i18n:pt -->` … `<!-- /i18n:pt -->`.

Se responder "Sessão não encontrada" ou o primeiro turno do `.pt-BR.md` não for esta conversa, o transcript ainda não foi gravado. Apague a pasta criada se existir e sugira `/export-session` no turno seguinte. Não exporte de memória.

### 3. Completar o `.en.md`

Leia `<basename>.en.md` (esqueleto) e `<basename>.pt-BR.md` como referência.

Para **cada** bloco `<!-- i18n:pt -->` … `<!-- /i18n:pt -->`:

1. Traduza o conteúdo para inglês com fidelidade (inclui o primeiro parágrafo após `### Assistant` e parágrafos entre `<details>`).
2. Substitua o bloco inteiro (marcadores inclusos) pelo texto em inglês.
3. Não traduza dentro de: código, comandos, paths, nomes de arquivo, skills, ferramentas, identificadores, URLs.

Parágrafos já em inglês no esqueleto permanecem como estão.

Remova do cabeçalho a linha sobre `<!-- i18n:pt -->` quando não houver mais marcadores.

Reexportar só o esqueleto EN de uma pasta existente:

```bash
node .cursor/skills/export-session/scripts/export-session.mjs --refresh-en "ai-history/<basename>"
```

Rascunho automático (opcional, pode bater rate limit; revisar termos técnicos): `node .cursor/skills/export-session/scripts/resolve-en-i18n.mjs --dir "ai-history/<basename>"`.

Sessão longa (`.pt-BR.md` acima de ~1500 linhas): escreva `<basename>.en.part01.md`, `part02`, … e no fim:

```bash
node .cursor/skills/export-session/scripts/export-session.mjs --merge "<outDir>"
```

(O merge também junta partes `.pt-BR.partNN.md` se existirem.)

### 4. Conferir

```bash
node .cursor/skills/export-session/scripts/check-en-locale.mjs --dir "ai-history/<basename>"
```

1. Existem `meta.json`, `<basename>.pt-BR.md` e `<basename>.en.md`.
2. O número de turnos `[N]` é o mesmo nos dois `.md`.
3. Nenhum `<!-- i18n:pt -->` e nenhum parágrafo claramente em português no `.en.md`.
4. Tokens (`ghp_`, `github_pat_`, etc.) e senhas nos dois arquivos. Substitua por `[REDACTED]` se escaparem.

### 5. Responder

Informe o caminho do diretório, `basename`, turnos exportados e quantas máscaras o script aplicou.

## Limites

- Transcripts não guardam saída de ferramentas; só resumo de uma linha por chamada.
- Não edite exportações antigas; cada exportação é um diretório novo.