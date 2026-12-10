# Prompt inicial

Recebido em 2026-12-10 01:50 (UTC-3), como chegou.

```text
/product-flow start
o sistema a ser desenvolvido segue as diretivas da referência c:\Users\renan\iuri\develop\personal\upwork challenges\first-contract-challenge-v2\BRIEF.md 
ajude a pensar em uma solução para o mesmo, priorizando os principais pontos para MVP

fluxo pensado:

dois fluxos principais:

1 - exportar contatos para template: 1 por vez para garantir simplicidade de experiência de usuário, sem deixar poluido com muita informação

1.1 Importar contratos existentes
1.2 Analisar e identificar informações
1.3 Revisar e aprovar o modelo

2 - gerar contratos
2.1 escolher template
2.2 preencher com campos personalizados por contrato
2.3 conferir e gerar e dar opção de download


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

Não vai para o mvp:

Chat com IA
login e autenticacao
envio de email
gestao de multiplos clientes e permissoes
Banco de dados mais robusto
Rag, mcp, fine tunning


dissertar sobre os benefiios de usar o vercel ai sdk em detrimento a soluções mais robustas como langgraph, Rag, mcp, fine tunning
```
