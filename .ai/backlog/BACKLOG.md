---
project: a-definir
updated: 2026-12-12
---

# Backlog

Índice ordenado. O conteúdo e o status de cada item estão no `.md` dele. User story e técnica usam prefixo `US`. Bug usa prefixo `BUG` e o tipo `bug`. Se este índice divergir do frontmatter, vale o frontmatter, e o orquestrador corrige o índice.

## Ordem de execução

| Ordem | ID | Título | Tipo | Prioridade | Depende de | Status | Justificativa da ordem |
|---|---|---|---|---|---|---|---|
| 1 | [0001](./US0001-scaffold-monorepo-container/US0001-scaffold-monorepo-container.md) | Scaffold do monorepo e container único | technical | alta | — | ready | Compose, saúde e runtime único (arquitetura, risco sequência 1). |
| 2 | [0002](./US0002-sqlite-migrations/US0002-sqlite-migrations.md) | SQLite, migrações e guarda de ambiente de teste | technical | alta | 0001 | ready | Persistência do Template após o container subir. |
| 3 | [0003](./US0003-ai-service-demo-catalog/US0003-ai-service-demo-catalog.md) | AI Service com DemoProvider e catálogo publicado | technical | alta | 0001 | ready | Demo e catálogo em paralelo ao SQLite; desbloqueia análise sem chave. |
| 4 | [0004](./US0004-quality-eslint-vitest/US0004-quality-eslint-vitest.md) | Ferramentas de qualidade e scripts npm no container | technical | alta | 0001 | ready | Lint e testes unitários/integração via `npm test` no container. |
| 5 | [0005](./US0005-document-analyze-api/US0005-document-analyze-api.md) | Document Service — análise de DOCX e contrato de erro | technical | alta | 0002, 0003 | ready | Ponte Document→AI e limites de upload (F01–F02 backend). |
| 6 | [0006](./US0006-frontend-vue-superdoc/US0006-frontend-vue-superdoc.md) | Cliente Vue, Tailwind e SuperDoc com select de provider | technical | alta | 0001, 0005 | done | Entregue no Lote C (PR #4). |
| 7 | [0007](./US0007-template-persist-remove/US0007-template-persist-remove.md) | Confirmar, listar e remover Template no Document Service | technical | alta | 0002, 0005 | done | Entregue no Lote C (PR #4). |
| 8 | [0008](./US0008-docx-generation-merge/US0008-docx-generation-merge.md) | Geração de DOCX por substituição de Merge fields | technical | alta | 0007 | done | Entregue nos lotes D–H (PR #5). |
| 9 | [0009](./US0009-gemini-groq-providers/US0009-gemini-groq-providers.md) | Providers Gemini e Groq na interface AIProvider | technical | média | 0003, 0005 | done | Entregue no Lote C (PR #4). |
| 10 | [0012](./US0012-cadastrar-contrato-origem/US0012-cadastrar-contrato-origem.md) | Cadastrar Contrato de origem com Título e Categoria | user-story | alta | 0005, 0006 | done | Entregue nos lotes D–H (PR #5). |
| 11 | [0013](./US0013-provider-canto-pagina/US0013-provider-canto-pagina.md) | Receber Sugestões com provider no canto da página | user-story | alta | 0003, 0005, 0006, 0009, 0012 | done | Entregue nos lotes D–H (PR #5). |
| 12 | [0014](./US0014-validar-sugestao-sim-nao/US0014-validar-sugestao-sim-nao.md) | Validar uma Sugestão por vez com sim ou não | user-story | alta | 0012, 0013, 0006 | done | Entregue nos lotes D–H (PR #5). |
| 13 | [0015](./US0015-resumir-confirmar-template/US0015-resumir-confirmar-template.md) | Resumir revisão, Campo adicional e confirmar Template | user-story | alta | 0014, 0007, 0003 | done | Entregue nos lotes D–H (PR #5). |
| 14 | [0016](./US0016-manter-remover-template/US0016-manter-remover-template.md) | Manter e remover Template confirmado | user-story | alta | 0015, 0007 | done | Entregue nos lotes D–H (PR #5). |
| 15 | [0017](./US0017-escolher-template-preencher-campos/US0017-escolher-template-preencher-campos.md) | Escolher Template em card e preencher Merge fields | user-story | alta | 0016, 0008, 0006 | done | Entregue nos lotes D–H (PR #5). |
| 16 | [0018](./US0018-conferir-baixar-docx/US0018-conferir-baixar-docx.md) | Conferir documento preenchido e baixar DOCX | user-story | alta | 0017, 0008 | done | Entregue nos lotes D–H (PR #5). |
| 17 | [0019](./US0019-backend-layered-refactor/US0019-backend-layered-refactor.md) | Refactor do backend em camadas com orientação a objetos | technical | alta | 0008, 0012, 0013, 0014, 0015, 0016, 0017, 0018 | done | Entregue (PR #9 merged em `main`). |
| 18 | [BUG0001](./BUG0001-contrato-gerado-nao-substitui-valores/BUG0001-contrato-gerado-nao-substitui-valores.md) | Contrato gerado não substitui os valores | bug | alta | 0008, 0017, 0018 | done | Severidade crítica: a conferência e o DOCX mostram o Contrato de origem. Restaura 0008 e 0018 antes do restante. |
| 19 | [BUG0008](./BUG0008-formulario-abre-com-dados-do-template/BUG0008-formulario-abre-com-dados-do-template.md) | Formulário de geração abre preenchido com dados do Template | bug | alta | 0017 | done | Severidade crítica: o formulário de geração abre com os dados do Contrato de origem. O Subcontrato novo começa vazio. Mesmo fluxo do BUG0001, antes dos ajustes de endereço e de visual. |
| 20 | [BUG0002](./BUG0002-endereco-sem-hash-e-sem-new/BUG0002-endereco-sem-hash-e-sem-new.md) | Endereço visível sem /new e sem # | bug | média | 0006, 0012, 0013, 0014, 0015, 0016, 0017, 0018 | in-review | Path sem `#` e sem `/new`. Endereço fora das rotas abre 404. A US 0020 usa `/templates`. |
| 21 | [BUG0003](./BUG0003-id-longo-estoura-card/BUG0003-id-longo-estoura-card.md) | Id longo de Sugestão ultrapassa o card da revisão | bug | média | 0014 | in-review | O id longo vaza no card da revisão. Não bloqueia a geração. |
| 22 | [BUG0004](./BUG0004-listagem-template-acoes-na-linha/BUG0004-listagem-template-acoes-na-linha.md) | Botões do card à direita e Remove em perigo | bug | média | 0016, 0017 | in-review | Só o alinhamento à direita de Choose e Remove, e o fundo de perigo do Remove. |
| 23 | [BUG0005](./BUG0005-resumo-contador-review-again/BUG0005-resumo-contador-review-again.md) | Resumo da revisão com contador e Review again | bug | média | 0015 | in-review | Cor de "Review again" igual à do protótipo, e os contadores acima. Sem o antigo CA03. |
| 24 | [BUG0006](./BUG0006-template-pronto-marca-sucesso/BUG0006-template-pronto-marca-sucesso.md) | Marca de sucesso e faixa Saved no template pronto | bug | média | 0015 | in-review | Check no círculo e pill "Saved" na tela de Template pronto. |
| 25 | [BUG0007](./BUG0007-conferencia-faixa-e-sublinhado/BUG0007-conferencia-faixa-e-sublinhado.md) | Faixa de sucesso e sublinhado na conferência | bug | média | 0018, BUG0001 | done | Visual da conferência, depois da substituição dos valores. |
| 26 | [0020](./US0020-sucesso-apos-download/US0020-sucesso-apos-download.md) | Página de sucesso após baixar o Contrato gerado | user-story | média | 0018, BUG0001, BUG0002 | ready | Pedido do humano fora do PRD. Download, página de sucesso, contador de 5 segundos e volta a `/templates`. |

## Adiado (fora do escopo imediato)

| ID | Título | Motivo |
|---|---|---|
| [0010](./US0010-e2e-playwright-journeys/US0010-e2e-playwright-journeys.md) | E2E Playwright | Humano: não no momento. QA manual com Demo e comandos do `project.mdc`. |
| [0011](./US0011-ci-github-actions/US0011-ci-github-actions.md) | Pipeline GitHub Actions | Humano: não no momento. Verificação local via Docker (`npm run lint`, `npm test`, `npm run build`). |

## Cobertura do PRD

| Funcionalidade | US |
|---|---|
| F01 | 0012 |
| F02 | 0013 |
| F03 | 0014 |
| F04 | 0015 |
| F05 | 0016 |
| F06 | 0017 |
| F07 | 0018 |

Habilitação técnica (referência cruzada):

| Funcionalidade | US técnicas que habilitam |
|---|---|
| F01 | 0005, 0006 |
| F02 | 0003, 0005, 0006, 0009 |
| F03 | 0006, 0012, 0013 |
| F04 | 0003, 0007, 0014 |
| F05 | 0002, 0007, 0015 |
| F06 | 0006, 0008, 0016 |
| F07 | 0008, 0017 |

A US 0019 não entra nesta cobertura: é refactor de estrutura e não entrega funcionalidade nova do PRD.

## Correções

Bug não é funcionalidade nova. A matriz acima não muda.

| Bug | Corrige |
|---|---|
| BUG0001 | 0008, 0018; F06, F07 |
| BUG0002 | endereço das telas de 0012, 0013, 0014, 0015, 0016, 0017, 0018; F01–F07 |
| BUG0003 | 0014; F03 |
| BUG0004 | 0016, 0017; F05, F06 |
| BUG0005 | 0015; F04 |
| BUG0006 | 0015; F04 |
| BUG0007 | 0018; F07 |
| BUG0008 | 0017; F06 |

## Pedido fora da cobertura do PRD

A US 0020 é pedido do humano com o produto já em implementação. Não há funcionalidade `F<NN>` nova para ela, e a matriz de cobertura não muda. Ela permanece na ordem de execução, no item 26.

## Fora do MVP

Itens do PRD em Fora do escopo e Melhorias futuras. Não viram US sem pedido do humano.

- Login, chat, e-mail, RAG, MCP, fine-tuning, LangGraph, Postgres, lista de Contratos gerados.
- Antimalware/sandbox de DOCX (versão futura na arquitetura).
- Hooks locais de Git e CI no GitHub (adiado com a US 0011).
