# Guia de Classificação de Complexidade

## Como avaliar

Considere **todos** os seguintes fatores ao classificar:

| Fator | Perguntas-guia |
|-------|---------------|
| **Escopo funcional** | Quantas entidades/modelos são afetados? |
| **Sistemas envolvidos** | Quantos serviços, APIs externas ou módulos distintos participam? |
| **Impacto em produção** | A mudança afeta dados existentes ou fluxos críticos em uso? |
| **Risco de regressão** | Há funcionalidades adjacentes que podem quebrar? Há cobertura de testes atual? |
| **Migração de dados** | Requer migration destrutiva, backfill ou transformação de dados em produção? |
| **Contratos de API** | Altera endpoints já consumidos pelo frontend ou por integrações externas? |

---

## Simples → 1 Solução

- CRUD em uma única entidade sem impacto em outras
- Ajuste de validação ou regra de negócio pontual
- Novo campo em formulário/tabela existente (migration additive, sem backfill)
- Endpoint que agrega dados já disponíveis
- 1 sistema envolvido, risco de regressão baixo, sem contrato de API alterado

## Média → 2 Soluções

- Fluxo envolvendo 2+ serviços ou modelos
- Integração com API externa
- Funcionalidade com múltiplos estados/transições
- Refatoração com impacto em outras partes do sistema
- Migration que altera coluna existente sem backfill complexo
- Altera contrato de API interno (frontend ↔ backend), sem quebrar integrações externas
- 2–3 sistemas envolvidos ou risco de regressão moderado

## Complexa → 3 Soluções

- Decisão arquitetural (ex: cache, filas, eventos)
- Funcionalidade transversal (ex: auditoria, permissões)
- Performance-sensitive ou alta frequência de uso
- Mudanças em contratos de API pública/integração externa
- Múltiplos stakeholders com requisitos conflitantes
- Migration destrutiva ou com backfill de dados em produção
- 4+ sistemas envolvidos, alto impacto em produção ou alto risco de regressão
