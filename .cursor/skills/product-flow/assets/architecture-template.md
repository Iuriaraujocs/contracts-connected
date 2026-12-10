---
status: draft
project: PROJECT
version: 1
---

# Arquitetura: [NOME DO PRODUTO]

> PRD: [`prd/prd.md`](../prd/prd.md). System Design: [`system-design.md`](../system-design/system-design.md). Orientação do humano: [`brief.md`](./brief.md). Decisões: [`adr/`](../adr/).

## Drivers

| Driver | Origem (PRD, orientação, restrição) | Impacto na arquitetura |
|---|---|---|

## Stack

| Camada | Tecnologia e versão | Alternativa considerada | Motivo |
|---|---|---|---|
| Backend | | | |
| Frontend | | | |
| Banco de dados | | | |
| Design system | | | |
| Infra local | Docker, docker-compose | | |

## Visão de componentes

```mermaid
flowchart LR
  user[Usuário] --> fe[Frontend]
  fe --> api[Backend]
  api --> db[(Banco)]
```

| Componente | Responsabilidade | Fala com |
|---|---|---|

## Repositórios

| Path | Papel (backend, frontend) | Stack | Observação |
|---|---|---|---|

## Ambientes

| Ambiente | Como sobe | Banco | Observação |
|---|---|---|---|
| Desenvolvimento | `docker compose up -d` | banco de desenvolvimento | |
| Testes | | banco de testes isolado, recriado pela suíte | Nunca o banco de desenvolvimento compartilhado nem dado real |

### Serviços Docker

| Serviço | Imagem ou Dockerfile | Porta publicada | Volumes | Variáveis |
|---|---|---|---|---|

- Estrutura de arquivos (`docker-compose.yml`, overrides, `Dockerfile`s, `.env.example`):
- Como subir do zero:
- Onde os comandos rodam (host ou `docker compose exec <serviço>`):

## Dados

- Modelo inicial (entidades do glossário e relações):
- Migrações e seed:
- Dado sensível e retenção:

## Integrações externas

| Integração | Provedor e modelo | Chave em | Limite de custo e taxa | Falha |
|---|---|---|---|---|
| API de LLM | | variável de ambiente | | |

## Padrões de desenvolvimento

- Estrutura de pastas e camadas:
- Contrato de API e schema de erro padrão:
- Tratamento de erro e logs:
- Convenções de nome:

## Segurança

- Autenticação:
- Autorização:
- Segredos:
- Validação de entrada:
- Dependências e atualização:

## Estratégia de testes

| Nível | Ferramenta | O que protege | Meta de cobertura |
|---|---|---|---|
| Unitário | | regra pura | |
| Integração pela borda | | contrato, autorização, persistência | |
| Ponta a ponta | | fluxos críticos de tela | |

## Qualidade e CI

| Repositório | Testes | Lint / análise estática | Build |
|---|---|---|---|

- Formatador, hooks, pipeline:

## Git

- Branch de integração:
- Padrão de branch e commit: o de `project.mdc`, salvo decisão aqui

## Decisões

| ADR | Título | Status |
|---|---|---|

## Riscos

| Risco | Impacto | Mitigação |
|---|---|---|

## Perguntas em aberto

- [ ] [Pergunta — quem responde]

## Backlog técnico

→ [`BACKLOG.md`](../../backlog/BACKLOG.md) _(gerado após aprovação da arquitetura)_

## Histórico de revisões

| Versão | Data | O que mudou | Aprovado por |
|---|---|---|---|
| 1 | YYYY-MM-DD | Versão inicial | |
