---
name: testing
description: "Diretivas de teste automatizado, agnósticas de linguagem e de framework. O framework, a estrutura de pastas e os comandos vêm de .cursor/rules/project.mdc e do código de teste existente. Use ao escrever, revisar ou diagnosticar testes em qualquer repositório."
version: "1.0.0"
---

# testing

Diretivas. A ferramenta, a sintaxe e os utilitários da stack ficam com o repositório e com o modelo.

- Teste comportamento observável. Teste que quebra quando só a implementação muda está testando o detalhe errado.
- O teste é rápido, isolado dos outros, repetível em qualquer máquina e decide sozinho se passou. Sem `sleep`, sem ordem entre testes, sem serviço externo real.
- Escreva o teste junto com o código. Cada critério Given/When/Then da spec tem ao menos um teste.
- Três blocos visíveis: preparar o cenário, executar uma ação, verificar o resultado. Sem lógica condicional dentro do teste.
- Escolha o nível pelo que se quer proteger. Regra pura: unitário. Contrato, autenticação, autorização e persistência: pela borda. Fluxo crítico de tela: poucos testes de ponta a ponta, estáveis.
- Substitua só o que é externo, lento ou tem efeito real: rede, relógio, mensagem, arquivo. Não substitua a unidade que está sob teste.
- Cubra caminho feliz, cada ramo de decisão, entrada inválida e o valor na fronteira. Na borda, cubra também: forma exata do contrato, validação, não autenticado, sem permissão, recurso de outro dono e não encontrado.
- Controle o relógio e o aleatório. Dado de teste é sintético; nunca de pessoa real. Cada teste cria o que precisa.
- O nome do teste diz a condição e o resultado esperado.
- Sem a suíte verde, não refatore. Não mude comportamento e estrutura no mesmo passo.
- Os comandos são os de `project.mdc`, no ambiente declarado. Sem comando declarado, pergunte. Não invente.
