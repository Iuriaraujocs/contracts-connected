tecnologias pensadas:

estrutura monorepo backend + frontend + sqlite

frontend: vuejs, tailwind, superdocs, typescript
backend: nodejs, express, Vercel AI SDK + Zod + LLM
banco de dados simplificado: sqlite

ambiente docker
deve-se subir todo o projeto apenas com o comando de docker-compose up -d
ou seja, ele 100% funcionando

sobre implementacao:

Na estrutura backend, teremos  dois services:

1 - document service (SuperDoc, leitura e geração DOCX, merge fields.)
2 - AI service (Extração, classificação e comparação)

1. SuperDoc: abrir, renderizar e permitir a inspeção visual dos documentos Word.
2. Document Service: executar a substituição controlada dos campos e gerar o DOCX final.

3 providers possiveis de LLM, sendo o ultimo uma versão demo que simula uma resposta

Exemplo:

AIProvider
 ├── GeminiProvider
 ├── GroqProvider
 └── DemoProvider

devemos sempre observar a parte de segurança. como prompt injection, delimitar o escopo de contexto que se pode trabalhar no llm


dissertar sobre os benefiios de usar o vercel ai sdk em detrimento a soluções mais robustas como langgraph, Rag, mcp, fine tunning

## Ajuste — 2026-12-10

- Incluir segurança explícita: prompt injection e limitação do contexto que vai ao LLM (allow-list do que entra no prompt).
- Registrar verificação se o arquivo é malicioso como fora do MVP, para versão futura.
- O ADR do Vercel AI SDK deve carregar o ensaio completo (benefícios frente a LangGraph, RAG, MCP, fine-tuning), não só um resumo.
- Ambiente Docker: decidir por um único container simplificado no compose (ainda `docker compose up -d`, projeto 100% funcionando).
