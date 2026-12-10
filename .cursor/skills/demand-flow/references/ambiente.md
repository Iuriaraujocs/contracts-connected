# Ambiente local

O ambiente é o declarado em `.cursor/rules/project.mdc`, seção Ambiente local: onde os comandos rodam (host, container, devcontainer), serviços, portas e URL de cada app.

Antes de rodar teste, lint, build, migração ou consulta a banco, leia essa seção e o arquivo que ela apontar (ex.: `docker-compose.yml`, `devcontainer.json`, `Makefile`). Entenda serviço, porta e volume. Se o projeto declara container, não use o runtime do host para o mesmo comando.

Com container declarado, o comando entra no serviço, por exemplo:

```bash
docker compose exec <serviço> <comando>
```

As portas válidas são as publicadas no ambiente, não as de arquivos de exemplo (`.env.example`). Não mate processo ou container que já esteja de pé. Não suba stack nova se o serviço já estiver rodando.

Se a seção estiver `a definir`, pare e pergunte como rodar. Não adivinhe.

Testes e QA usam o banco de testes da mesma seção. Antes de rodar algo que escreve dado, confira pela configuração (variável de ambiente, nome do banco, serviço) que o alvo é o banco de testes. Banco de produção, compartilhado ou com dado real não é alvo de teste.

Credencial de banco e URL interna saem do ambiente. Não copie senha para relatório, evidência ou `demand.md`.
