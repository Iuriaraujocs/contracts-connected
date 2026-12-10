# Rotas internas do AI e facade in-process

Status: accepted

Na spec do Lote A (US 0002–0004), com Solução 1 aprovada: o módulo `ai` expõe `POST /internal/ai/analyze` no mesmo Express da porta **8080**, para testes de integração e depuração. A US 0005 (Document→AI) chama o serviço de análise por **facade TypeScript exportada** (in-process), sem `fetch` para loopback e sem variável `AI_SERVICE_URL`. O texto analisado chega ao AI como `extractedText`; upload DOCX fica no Document.

## Considered options

- Manter apenas testes unitários do AI sem rota HTTP (Solução 2 do lote).
- `fetch` para `http://127.0.0.1:8080/internal/ai/...` entre módulos no mesmo processo.
- Segunda porta 3002 só para AI (contraria ADR 0007).

## Consequences

Testes HTTP do Demo batem em `localhost:8080`. Document não importa implementação interna do provider; importa a facade acordada. Rotas `/internal/*` não são contrato público do produto para o navegador; o cliente usa rotas de Document na mesma origem. Complementa o ADR 0007 sem reabrir listeners separados.