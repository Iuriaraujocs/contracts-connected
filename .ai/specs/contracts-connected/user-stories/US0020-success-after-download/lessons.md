# Lessons — US0020

## 2026-12-12 — spec

- Fato: O roteador atual ainda é hash + `/new`, enquanto o destino contratado já é `/templates` (BUG0002 pendente).
- Próxima vez: Navegar sempre por nome de rota ao implementar US0020; o BUG0002 muda só paths/histórico, sem tocar os pontos de navegação.
- Evidência: spec.md, seções Contratos e Dependências e premissa.

## 2026-12-12 — spec (ajuste de URL)

- Fato: Path fora do prefixo do fluxo não exclui a rota do fluxo quando o pertencimento é semântico (sessão/guarda).
- Próxima vez: Declarar a inclusão da rota no fluxo de geração explicitamente por conjunto, não por correspondência de prefixo de path.
- Evidência: spec.md, seção Contratos e esboço do `router.ts`.

## 2026-12-12 — plano

- Fato: O router limpa a sessão por `generationRouteNames` (nome) combinado ao prefixo `/contracts/new`, não só pelo path.
- Próxima vez: Ao criar rota fora do prefixo, incluí-la explicitamente no conjunto por nome no mesmo passo da rota.
- Evidência: plan.md, T2 item 2 (`router.ts` l.71-90).

## 2026-12-12 — desenvolvimento

- Fato: O preview da conferência chama `downloadDocxFromSession` na montagem quando os campos estão preenchidos, consumindo a primeira resposta mockada.
- Próxima vez: Em teste de falha de download, montar com campo vazio e preencher antes do clique, ou mockar as duas chamadas.
- Evidência: `ContractReviewView.spec.ts` estendido na T3.

## 2026-12-12 — correção do teste manual

- Fato: Flag de sessão que também controla UI no topo da página pode pintar estado intermediário entre a marcação e a navegação, disparando scroll anchoring.
- Próxima vez: Suprimir a pintura intermediária por flag local de navegação em vez de mexer no scroll global.
- Evidência: `ContractReviewView.vue` (`navigatingToSuccess`), correção do feedback de scroll.
