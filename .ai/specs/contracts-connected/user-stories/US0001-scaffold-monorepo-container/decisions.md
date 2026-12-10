# Decisões

| Data | Etapa | Decisão | Por quê | Alternativa rejeitada |
|---|---|---|---|---|
| 2026-12-10 | spec | Um Express na 8080 serve o Vue e as rotas. Document e AI são controllers, sem portas 3001 e 3002. | O humano tirou os listeners separados. | Dois listeners, 3001 e 127.0.0.1:3002, com saúde por fetch. |
| 2026-12-10 | spec | Solução 1: imagem com build fechado. | O humano escolheu a opção recomendada. | Bind mount e build na subida do container. |
| 2026-12-10 | desenvolvimento | `src/backend/express.d.ts` local para tipos do Express. | O pacote `express` 5.3 publicado não expõe `.d.ts`; `tsc` strict falharia no build da imagem. | Dependência `@types/express` extra fora da lista explícita do plano. |
| 2026-12-10 | QA | QA formal dispensado nesta US. | O humano pediu ir direto para delivery após o scaffold. | Ciclo qa-engineer com relatório e evidências. |
