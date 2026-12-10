---
id: "0008"
title: "Geração de DOCX por substituição de Merge fields"
type: technical
status: in-qa
priority: alta
created: 2026-12-10
tags: [document-service, superdoc, docx]
attachments: []
depends_on: ["0007"]
refs:
  - architecture.md#visão-de-componentes
  - architecture.md#dados
  - ADR 0002
  - ADR 0004
---

# US 0008 — Geração de DOCX por substituição de Merge fields

## Narrativa

**Como** desenvolvedor do Document Service
**Quero** rota de geração que substitui Merge fields aceitos no corpo, cabeçalho e rodapé, calcula Valor por extenso e não chama IA
**Para** entregar o DOCX Pronto para enviar conforme F06–F07 no backend

## Critérios de aceitação

```gherkin
Scenario: CA01 — Geração não aceita provider
  Given um template confirmado válido
  When envio POST de geração com corpo contendo valores dos campos e tentativa de incluir provider
  Then a geração ignora ou rejeita provider no schema Zod
  And nenhuma chamada é feita ao AI Service durante a geração (teste de integração com spy)
```

```gherkin
Scenario: CA02 — Campo vazio retorna empty_field
  Given template com campos obrigatórios para geração
  When envio geração com valor em branco em campo exigido
  Then error.code é empty_field
  And nenhum arquivo DOCX é devolvido
```

```gherkin
Scenario: CA03 — Substituição no corpo e cabeçalho/rodapé
  Given fixture de template cujo merge field aparece no corpo e no header/footer
  When gero com valores distintos aplicáveis
  Then o DOCX baixado contém os valores substituídos em todas as ocorrências
  And teste automatizado abre o DOCX com SuperDoc no Document Service para verificar texto
```

```gherkin
Scenario: CA04 — Valor por extenso derivado da moeda
  Given valor monetário numérico no payload de geração
  When o campo de extenso está no template
  Then o texto por extenso em inglês é calculado na regra do Document Service sem chamada ao modelo
```

```gherkin
Scenario: CA05 — Contrato gerado não é persistido
  Given geração bem-sucedida
  When consulto o SQLite após a resposta
  Then não há nova tabela ou linha de contrato gerado
  And apenas o stream ou download do arquivo é o artefato
```

## Regras de negócio

- Não aplica (US técnica).

## Fora desta US

- Formulário e conferência visual no cliente (US funcionais).
- Persistir Contrato gerado (fora do MVP).

## Anexos

- nenhum

## Notas

- Mesmo engine SuperDoc para leitura e escrita (mitiga runs partidos).
- Cláusulas travadas permanecem byte-a-byte fora dos merge fields substituídos.