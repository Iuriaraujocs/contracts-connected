# Dois services de backend no monorepo

Status: accepted

O brief pede um monorepo com cliente, SQLite e dois services de backend. O Document Service lê o Word com SuperDoc, guarda o Template confirmado e grava o DOCX. O AI Service extrai, classifica e compara, e devolve Sugestões. No código continuam módulos separados: o Document Service não importa provider nem monta prompt, e o AI Service não abre SQLite nem SuperDoc. O container que hospeda os dois está no ADR 0006.

## Considered options

- Fundir os dois num service só, em que o mesmo módulo chama o modelo e grava o DOCX. O brief recusa essa fusão.
- Três repositórios Git. Separaria o que o brief pediu junto.

## Consequences

O cliente chama só a API do Document Service. A geração do DOCX não passa pelo AI Service. A chamada ao modelo atravessa `http://127.0.0.1:3002`, não um import direto do provider.
