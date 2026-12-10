# Subcontratos

Contexto em que uma empreiteira parte de um subcontrato já preenchido, aprova um template e gera o subcontrato seguinte.

## Language

**Empreiteira**:
A empresa que emite o **Subcontrato**. No MVP há uma só, sem login e sem outra empresa no mesmo produto.
_Avoid_: cliente, tenant, conta

**Subempreiteiro**:
A empresa contratada pela **Empreiteira** para executar um escopo de obra.
_Avoid_: fornecedor, contato

**Subcontrato**:
O acordo entre a **Empreiteira** e um **Subempreiteiro** para um escopo, um valor e um prazo.
_Avoid_: contato, contrato genérico

**Contrato de origem**:
Um **Subcontrato** Word já preenchido que a pessoa importa para criar um **Template**, um arquivo por vez.
_Avoid_: contato, documento-base

**Template**:
Um **Subcontrato** Word aprovado por uma pessoa, em que as partes que mudam de um contrato para outro são **Merge fields**.
_Avoid_: modelo, formulário

**Merge field**:
Trecho nomeado de um **Template** que a geração troca por um valor. O texto ao redor permanece **Cláusula travada**.
_Avoid_: campo personalizado, variável

**Cláusula travada**:
Trecho de um **Template** que não é **Merge field**. Entra no **Contrato gerado** como foi aprovado.
_Avoid_: texto da IA

**Contrato gerado**:
O **Subcontrato** produzido ao preencher os **Merge fields** de um **Template** aprovado.
_Avoid_: minuta enviada

**Título**:
Nome que a pessoa dá ao **Template** ao cadastrá-lo.
_Avoid_: nome do arquivo

**Categoria**:
Texto curto e opcional que a pessoa associa a um **Template** para reconhecê-lo na escolha.
_Avoid_: tipo de obra fechado, etiqueta de sistema

**Sugestão**:
Proposta de **Merge field** ainda não aceita nem recusada. Aceitar torna o trecho variável. Quando a proposta é incerta, a pessoa ajusta o nome e a descrição sugeridos. Recusar deixa o trecho como **Cláusula travada**.
_Avoid_: palpite, tipo do campo

**Campo adicional**:
**Merge field** que o catálogo não fecha sozinho. Nasce de uma **Sugestão** incerta, com nome e descrição propostos, ou de um trecho que a pessoa marca no documento depois de validar as sugestões.
_Avoid_: campo extra, variável livre

**Retenção**:
Parcela retida sobre cada medição do **Subcontrato**. No documento, as palavras e o número formam um único **Merge field**.
_Avoid_: dois campos, um para o número e outro para as palavras

**Data de vigência**:
Data em que o **Subcontrato** passa a valer.
_Avoid_: data de início da obra

**Valor por extenso**:
O valor do **Subcontrato** escrito por extenso. Acompanha o valor em moeda.
_Avoid_: campo digitado à parte

**Pronto para enviar**:
Estado do **Contrato gerado** em que os **Merge fields** estão preenchidos, as **Cláusulas travadas** estão iguais às do **Template** e o arquivo está disponível para download.
_Avoid_: enviado, assinado
