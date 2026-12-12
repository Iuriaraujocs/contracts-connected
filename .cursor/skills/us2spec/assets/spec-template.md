---
status: draft
us: ID
project: PROJECT
---

# Spec: [TÍTULO DA US]

> **Item #ID** · Projeto: `PROJECT` · Fonte: [`.ai/backlog/<PREFIXO><ID>-<slug>/<PREFIXO><ID>-<slug>.md`](../../../../backlog/)

Em bug, o rótulo é `BUG` e o path usa o prefixo `BUG`. Em user story e US técnica, o path usa `US` e o `#ID` é o número do frontmatter.

---

## Contexto

[Por que essa funcionalidade existe? Qual dor resolve? Qual o impacto no usuário/negócio?]

## Problema

[Descrição clara e objetiva do problema a ser resolvido.]

## Referências do produto

> Pointers, não cópias. Omitir o que o projeto não tem.

- PRD: [`F<NN>`]
- Protótipo: [`prototype#/<tela>`] — decomposto em [`design-spec.md`](./design-spec.md)
- System Design: [seção]
- Arquitetura: [seção de `architecture.md`]
- ADRs: [`NNNN-<slug>`]
- Orientação do humano para esta spec: [texto como chegou, ou "nenhuma"]

## Estado atual do código

[O que já existe nos repositórios que a US toca: módulos, contratos, tabelas e componentes reaproveitados, padrões a seguir, e o que outras US já entregaram. Sem código existente: "repositório vazio".]

## Goals

- [ ] [O que deve ser verdade quando estiver pronto — use linguagem verificável, não subjetiva]

## Non-Goals

- [O que explicitamente NÃO será feito nesta entrega]

## Requisitos Funcionais

> Critérios de aceitação seguem o padrão BDD. Evite termos subjetivos.

| # | Requisito | Critérios de Aceitação (BDD) |
|---|-----------|------------------------------|
| RF01 | [Requisito] | **Given** [pré-condição] **When** [ação] **Then** [resultado mensurável] |

_Inclua cenários negativos e edge cases como linhas adicionais na mesma tabela ou como RF separado quando relevante._

## Requisitos Não-Funcionais

- **Performance**: [ex: endpoint responde em < 500ms para payloads de até 100 registros]
  - [ ] Acesso a dados sem N+1 nas relações usadas
  - [ ] Paginação definida para listagens
  - [ ] Cache aplicável? TTL justificado?
- **Segurança**: [ex: requer autenticação; somente o papel `X` pode acessar]
  - [ ] Autenticação exigida onde o recurso não é público
  - [ ] Autorização definida por recurso e por dono
  - [ ] Dados sensíveis não expostos desnecessariamente
  - [ ] Entrada validada na borda do sistema
- **Acessibilidade**: [se aplicável]

## Contratos

> Toda interação externa deve ter contrato explícito. É o acordo entre quem consome e quem fornece.

### `[MÉTODO] /[path]`

**Request**
```json
// headers: Authorization: Bearer {token}
// body:
{
  "campo": "tipo | descrição"
}
```

**Response — Sucesso (`2xx`)**
```json
{
  "campo": "tipo | descrição"
}
```

**Respostas de Erro**

| Código | Condição | Body |
|--------|----------|------|
| 422 | Validação falhou | `{ "message": "...", "errors": { "campo": ["..."] } }` |
| 401 | Não autenticado | `{ "message": "..." }` |
| 403 | Sem permissão | `{ "message": "..." }` |
| 404 | Recurso não encontrado | `{ "message": "..." }` |
| 500 | Erro interno | `{ "message": "..." }` |

_Adicione um bloco por endpoint, evento ou storage. Ajuste o schema de erro ao padrão declarado do projeto._

## Cenários de Teste

> Cenários devem ser inequívocos e diretamente mapeáveis a testes automatizados.

### Happy Path
- [ ] **Given** [pré-condição] **When** [ação] **Then** [resultado esperado]

### Edge Cases
- [ ] **Given** [pré-condição] **When** [ação com dado limite/inválido] **Then** [comportamento esperado]

### Failure Cases
- [ ] **Given** [pré-condição] **When** [ação que causa falha] **Then** [erro esperado com código e mensagem]

## Testes exigidos

> Conforme a estratégia de testes de `architecture.md`. O QA roda estes e a suíte declarada.

| Nível | O que cobre | Critérios |
|---|---|---|
| [unitário, integração, ponta a ponta] | | RF01 |

## Dependências

- [Serviços externos, outros módulos, migrações necessárias, outras US]

## Perguntas em Aberto

- [ ] [Ambiguidade 1 — responsável por responder: ?]

## Decision Log

> Preencher apenas para decisões arquiteturais relevantes. Omitir para funcionalidades simples.

| # | Data | Decisão | Justificativa | Alternativas Rejeitadas |
|---|------|---------|---------------|-------------------------|
| D1 | YYYY-MM-DD | [o quê] | [por quê] | [alternativa — motivo rejeição] |

## Implementation Plan

→ [`plan.md`](./plan.md) _(gerado após aprovação da spec)_
