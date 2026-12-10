# Um Express no container

Status: accepted

O humano fechou, na spec da US 0001, que Document e AI não escutam portas próprias. Um processo Express escuta `0.0.0.0:8080`, serve o estático do Vue e as rotas. Os dois módulos continuam separados no código e entram como controllers desse Express. Não há listener em 3001 nem em 3002.

## Considered options

- Três containers (`web`, `document`, `ai`). O humano pediu o container simplificado.
- Dois listeners no mesmo processo: 3001 para documentos e `127.0.0.1:3002` para AI, com saúde por fetch. Era o ADR 0006. O humano trocou isso por controllers no mesmo Express.
- Fundir os módulos num só, em que o mesmo código chama o modelo e grava o DOCX. Os módulos continuam separados.

## Consequences

O navegador fala só com a 8080. Não há segunda API nem `AI_SERVICE_URL`. A chamada entre Document e AI, quando existir, é no processo, sem porta. Caiu o processo, caem o cliente e as rotas juntos. A imagem carrega SuperDoc e o módulo de IA juntos; o efeito de licença está no ADR 0004. Este ADR substitui o trecho de portas do ADR 0006.
