# Arquitetura e backlog técnico

Agent: [solution-architect](../../../agents/solution-architect.md). Template: [architecture-template.md](../assets/architecture-template.md). US técnica: [user-story-template.md](../../us2spec/assets/user-story-template.md), com `type: technical`.

Só começa com o protótipo e o System Design aprovados.

## Orientação técnica

O humano pode dar orientação desde o início (na entrevista, no `brief.md`) ou na aprovação do protótipo. Grave o texto em `.ai/product/architecture/brief.md`, como chegou. Orientação do humano é restrição, não sugestão: o arquiteto só diverge dela como pergunta em aberto, com o motivo.

Sem orientação, o arquiteto decide e justifica. Toda escolha continua proposta até o sim.

## Fase 1 — arquitetura

`architecture-draft`. O arquiteto escreve `architecture.md` pelo template. Cobre:

- stack de cada camada, com a alternativa considerada e o motivo
- visão de componentes e integrações, com diagrama quando ajudar (Mermaid dentro do documento)
- repositórios: um ou vários, papel de cada um (`backend`, `frontend`)
- ambientes em Docker: serviços, imagens, portas, volumes, variáveis, rede, `docker-compose` por ambiente, e como subir do zero
- banco de dados: tecnologia, modelo inicial das entidades do glossário, migrações e seed
- banco de testes isolado: os testes e o QA nunca usam o banco de desenvolvimento compartilhado, de produção ou com dado real
- integrações externas, inclusive APIs de LLM: provedor, modelo, onde fica a chave, limite de custo e de taxa, comportamento em falha
- padrões de desenvolvimento: estrutura de pastas, camadas, tratamento de erro, padrão de contrato de API, logs
- segurança: autenticação, autorização, segredos, validação de entrada, dados sensíveis, dependências
- estratégia de testes: níveis, ferramentas, meta de cobertura por camada e o que cada nível protege
- ferramentas de qualidade: formatador, linter, análise estática, hooks
- comandos de verificação por repositório: testes, lint, build
- git: branch de integração e padrão de branch e commit, quando o humano não definiu

Decisão que passe nas três condições da skill [domain-modeling](../../domain-modeling/SKILL.md) vira ADR proposto (`status: proposed`), no path de ADR de `project.mdc`. O `architecture.md` lista os ADRs e não copia o conteúdo deles.

`awaiting-architecture-approval`. Mostre no chat a stack, o diagrama, os ADRs propostos e as perguntas em aberto. Quando um ADR tiver alternativas reais, a pergunta oferece uma opção por alternativa.

## Fase 2 — backlog técnico e perfil do projeto

Só depois do sim à arquitetura. `tech-backlog-draft`. O arquiteto:

1. Marca os ADRs aprovados como `accepted` e `architecture.md` como `status: reviewed`.
2. Preenche em `.cursor/rules/project.mdc` os campos que a arquitetura aprovada decidiu: stack, repositórios, ambiente local, comandos de verificação, banco de testes, branch de integração. Campo ainda não decidido continua `a definir`. Não altere os demais campos.
3. Cria as US técnicas em `.ai/backlog/US<ID>-<slug>/`, uma por entrega verificável, pelo template, com `type: technical`. Exemplos: estrutura Docker e `docker-compose`, esqueleto dos repositórios, dependências, configuração da API de LLM, banco e migrações iniciais, ferramentas de qualidade e de teste, pipeline de CI.
4. Cria ou atualiza `.ai/backlog/BACKLOG.md` pelo [template do índice](../assets/backlog-index-template.md), com as US técnicas na ordem de execução.

Regras da US técnica:

- A narrativa é do time de desenvolvimento. Os critérios são Gherkin verificáveis por comando, não "configurar X" (ex.: Given o repositório recém-clonado, When `docker compose up -d`, Then o serviço `api` responde 200 em `/health`).
- `depends_on` liga as US na ordem em que precisam acontecer.
- `refs` cita a seção de `architecture.md` e o ADR que a justificam.
- A US técnica não carrega regra de negócio. Regra de negócio vai para o backlog funcional.

`awaiting-tech-backlog-approval`. Mostre a lista ordenada, as dependências e o diff de `project.mdc`.
