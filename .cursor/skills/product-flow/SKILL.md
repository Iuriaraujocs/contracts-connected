---
name: product-flow
description: "Fluxo de produto spec-driven, agnóstico de tecnologia e de projeto, do backlog à entrega. Hoje cobre a etapa de demanda (demand-flow: spec, plano, desenvolvimento, QA e pull request de uma User Story); as demais etapas ainda serão definidas. Use quando o usuário pedir /product-flow, o fluxo de produto, ou quiser saber qual etapa do produto segue. Invoque com /product-flow <etapa> [argumentos], por exemplo /product-flow demand <US_ID>."
argument-hint: "<etapa> [argumentos]"
version: "1.0.0"
---

# product-flow — fluxo de produto

Esqueleto. O desenho completo das etapas ainda será definido pelo humano. Não invente etapa, gate nem artefato que não esteja nesta página.

## Configuração

- Perfil do projeto (domínio, stack, repositórios, ambiente, comandos, git): `.cursor/rules/project.mdc`
- Backlog: `.ai/backlog/US<ID>-<slug>/`, um diretório por User Story
- Specs e demandas: `.ai/specs/<PROJECT>/user-stories/`
- Histórico de sessões: `ai-history/`, pela skill [export-session](../export-session/SKILL.md)

## Etapas

| Etapa | Argumento | Skill | Estado |
|---|---|---|---|
| Demanda: spec, plano, desenvolvimento, QA e pull request de uma US | `demand <US_ID>`, `demand fix <US_ID>` | [demand-flow](../demand-flow/SKILL.md) | ativa |
| Spec avulsa, sem o ciclo de entrega | `spec <US_ID>` | [us2spec](../us2spec/SKILL.md) | ativa |
| Demais etapas | — | — | a definir |

## Como rotear

1. Leia a etapa no argumento. Sem etapa, mostre a tabela acima e pergunte qual, de preferência com a ferramenta de pergunta clicável da IDE.
2. Etapa ativa: leia a skill da linha e siga-a com os argumentos restantes. As regras de aprovação, gates e eventos são as da skill da etapa.
3. Etapa `a definir`: diga que ainda não existe e pare. Não improvise o fluxo.
