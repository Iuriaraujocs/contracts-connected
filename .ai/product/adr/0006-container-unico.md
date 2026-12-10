# Um container no Compose

Status: superseded

Substituído, no trecho das portas, pelo ADR 0007. O container único permanece.

O humano fechou o ambiente nesta rodada: um service no `docker-compose.yml`, uma imagem, um Dockerfile, um volume SQLite. `docker compose up -d` sobe o projeto funcional. O cliente publica a porta 8080 e a API do Document Service publica a 3001. O AI Service escuta só em `127.0.0.1:3002`, dentro do container. Document Service e AI Service continuam módulos separados no código, como o brief pediu.

## Considered options

- Três containers (`web`, `document`, `ai`), com a porta do AI publicada no host. Era o desenho da versão 1. O humano pediu o container simplificado no lugar.
- Fundir os módulos num service só. O brief mantém os dois services no código; o que se unifica é o deploy.

## Consequences

O navegador não alcança o AI Service. O Document Service chama `http://127.0.0.1:3002` fixo, sem variável para apontar essa URL para fora. Um processo só escuta 8080, 3001 e o loopback: caiu o processo, caem os três listeners. A imagem carrega SuperDoc e o módulo de IA juntos; o efeito de licença está no ADR 0004.
