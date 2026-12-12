# QA da demanda

O QA testa. Não altera produto, não commita e não abre pull request. Comandos rodam como em [ambiente.md](ambiente.md).

## Credenciais

Se a aplicação exige login, o orquestrador entrega a credencial no prompt do QA. Se o pedido humano não trouxer, o orquestrador pergunta antes de lançar o QA. Se o humano não fornecer, o QA investiga (seed, fixture, configuração do ambiente) e segue. Não grave senha em `report.md`, screenshot nem `evidence/`.

## Banco de testes

Todo teste funcional, automatizado ou manual, roda no banco de testes declarado em `project.mdc`, seção Ambiente local. Nunca no banco de produção, num banco compartilhado de desenvolvimento ou num ambiente com dado real.

Se o banco de testes estiver `a definir`, ou se o único banco alcançável não for de testes, os critérios que dependem de dado ficam `bloqueado` com o motivo. Não use outro banco para "conseguir testar".

## Limites

Não altere infra, código, volume, `.env` nem dado de banco.

| Ação | Regra |
|---|---|
| Migração pendente de schema | Permitida quando o status de migração mostrar pendência. Sem seed e sem recriar o banco |
| Lint, análise estática, requisição HTTP e browser no fluxo do teste | Permitidos |
| Testes automatizados | Permitidos se não resetarem o banco do ambiente compartilhado |
| Reset, wipe, recriação ou truncamento do banco do ambiente | Proibidos sem perguntar. O QA não executa: devolve a pergunta como bloqueante e o orquestrador fala com o humano |
| Leitura de dado | Preferida por consulta somente leitura (MCP de banco em modo leitura, se o projeto tiver) |
| Inserção, alteração ou exclusão de dado | Exceção. Sempre perguntar antes |
| Qualquer outro comando impactante | Não executar. Perguntar, pelo retorno, antes |

Requisição HTTP e navegação no browser são teste da aplicação. Não substituem um critério de tela por leitura de código.

## O que executar

Para cada repositório tocado, os comandos da tabela Comandos de verificação de `.cursor/rules/project.mdc`, no ambiente declarado. Testes: os criados ou alterados pela US, e a suíte que a spec ou o plano exigirem.

Se a tabela estiver `a definir` para um repositório tocado, devolva o critério como `bloqueado` e diga qual comando falta. Não invente comando.

Falha de ambiente (banco indisponível, dependência ausente, servidor não sobe) é `bloqueado`, não rejeição de produto. Registre o comando e a saída relevante.

## Segurança e performance

Revisão rápida, sobre o diff da branch contra a branch de integração. Não substitui uma auditoria completa.

Segurança: quando `project.mdc` declarar uma skill de auditoria de segurança, use-a no modo de revisão de diff. Sem skill declarada, confira à mão:

- autenticação e autorização em cada rota nova, inclusive acesso a recurso de outro dono
- validação de entrada na borda e escape na saída
- segredo, token ou dado pessoal no código, no log, na resposta ou no front
- consulta montada com entrada do usuário
- dependência nova com vulnerabilidade conhecida, pelo comando de auditoria do gerenciador de pacotes, se houver
- os itens de Segurança da spec e de `architecture.md`

Performance básica:

- tempo de resposta dos endpoints novos, por requisição HTTP com medição (ex.: `curl -w '%{time_total}'`), comparado à meta da spec quando houver
- consulta em laço (N+1) e listagem sem limite, pelo log de consultas ou pelo código do diff
- os itens de Performance da spec

Achado de segurança ou de performance que viola critério ou requisito não funcional da spec é `falhou`. Achado fora da spec entra em Observações com a severidade (baixa, média, alta) e não reprova sozinho. Achado de severidade alta fora da spec vai também para o resumo, para o humano decidir.

## Browser

Use o MCP cujo nome contém `playwright`, em modo headless. Descubra o schema com as ferramentas dinâmicas antes de chamar.

Abra o browser só quando um critério de tela ou a comparação com o protótipo precisar. O que comando, requisição HTTP ou consulta provam não passa pelo browser. O humano vê a evidência no relatório e nas imagens; o QA não abre janela para ele.

### Modo assertivo (menos exploração, mais execução)

Ordem obrigatória para fluxo de UI:

1. `browser_navigate` na URL inicial (home ou deep link da spec).
2. `browser_wait_for` com o texto do **Then** ou do próximo clique (timeout ≤ 15 s).
3. `browser_snapshot` → `browser_click` / `browser_type` / `browser_fill_form` / `browser_select_option` usando **refs do snapshot**, não código-fonte.
4. Confirme o **Then** no snapshot ou pelo status HTTP em `browser_network_requests`.
5. Evidência: a que o QA escolher para provar o Then. Veja Evidências.

Proibido antes do passo 4 falhar **duas vezes**: ler o código do frontend ou do backend "para achar o botão".

Preferir **`browser_fill_form`** (vários campos de uma vez) em vez de um `type` por campo. Prefira **um** snapshot por tela, não releitura do YAML inteiro.

Fixture de dados: nunca use dado de pessoa real (documento, e-mail, telefone). Use o domínio `example.test` e valores sintéticos válidos para a regra.

As URLs dos apps vêm de `project.mdc`, seção Ambiente local. Confirme a porta na configuração do servidor de desenvolvimento do repositório quando a seção não disser.

Não aponte para produção. Não mate um servidor que já esteja de pé. Se precisar subir um, use o worktree da branch e deixe registrado o comando.

Para cada critério de UI: navegue, execute o Given/When, confira o Then. Se o MCP Playwright não estiver disponível, os critérios de UI ficam `bloqueado` e o veredito não pode ser `aceito`.

## Comparação com o protótipo

Quando existir `design-spec.md`, depois do fluxo funcional:

1. Abra a imagem em `prototypes/` e o screenshot da tela implementada.
2. Liste só divergência discrepante: componente ausente, coluna faltando, diálogo sem o texto, ação fora do grupo. A tolerância está em [design-spec.md](design-spec.md).
3. Se a divergência reprovar, a rota é `dev`. O retorno traz, para cada uma, o que está na tela, o que o protótipo ou o texto da US pede, e a alteração esperada. Isso é o insumo do desenvolvimento. Não devolva só "não parece".

## Critérios

Cubra todos os requisitos e cenários da spec, inclusive borda e falha. Três resultados possíveis por critério: `passou`, `falhou`, `bloqueado`.

Achado fora da spec:

- Buraco de requisito ou contrato → `rota: spec`
- Comportamento implementado diferente da spec → `rota: dev`
- Não reprovado sozinho. O veredito da spec manda. O achado entra no relatório como observação.

## Veredito

| Veredito | Quando | Rota |
|---|---|---|
| `aceito` | Todo critério da spec `passou` e o browser não ficou bloqueado para UI | `n/a` |
| `rejeitado` | Algum critério `falhou` | `spec` se o problema é requisito, contrato, escopo ou critério impossível; `dev` se a spec está clara e a implementação não cumpre |
| `bloqueado` | Não deu para executar o critério e não há falha de produto demonstrada | `humano` |

Critério `bloqueado` não vira `passou` dentro do relatório. O QA não marca `aceito` enquanto existir `bloqueado`, mesmo que nenhum tenha `falhou` e mesmo que o bloqueio tenha sido herdado de um ciclo anterior.

Se o relatório tiver algum `bloqueado` e nenhum `falhou`, o orquestrador pergunta ao humano se pode prosseguir tratando o veredito como `aceito` mesmo assim. A pergunta explica as duas coisas, com os critérios nomeados:

1. Motivo do bloqueio: o que não foi executado e por que não deu para executar.
2. Por que, ainda assim, se quer `aceito`: o que passou, que não há falha de produto demonstrada, e o que continua sem cobertura.

A explicação fica no resumo. A escolha é clicável: Aceitar mesmo assim, ou Manter bloqueado. Sem o formulário, faça a mesma pergunta no chat. Sim explícito registra o aceite com a exceção e segue para delivery. Não, ou resposta ambígua, deixa o veredito `bloqueado`. Ninguém corrige até o humano dizer o que fazer.

Se o QA devolver `aceito` com critério `bloqueado` na tabela, o orquestrador ignora esse veredito e faz a mesma pergunta.

Uma rejeição pode ter uma rota só. Se houver falha de spec e de implementação, a rota é `spec`: o plano precisa ser corrigido antes de mais código.

## Evidências

O QA decide quais ferramentas usar. A decisão considera os MCP disponíveis, os critérios de aceite, os edge cases e o julgamento de QA. Não há lista fechada de teste nem de evidência.

Quando um meio simples prova o critério, a preferência é log ou saída de comando, consulta de leitura, trecho de requisição HTTP ou screenshot. Vídeo, trace, PDF e qualquer outro meio que o MCP oferecer continuam à disposição. Diga a escolha numa linha do relatório.

Diretório da entrega: `.ai/specs/<PROJECT>/user-stories/<PREFIXO><NNNN>-<slug>/qa/<YYYYMMDD-HHMM>/`

Numa correção, o diretório é `fixes/NN/qa/<YYYYMMDD-HHMM>/`. Os critérios são os de `fixes/NN/spec.md`.

- `report.md` — ambiente, comandos, resultado, veredito, rota, tabela de critérios
- `evidence/` — o que o QA guardou (copiar de `.playwright-mcp/` quando fizer sentido)

Nome do arquivo: `<id-do-criterio>-<passou|falhou>.<extensão>`

Não salve imagem com senha, token ou dado pessoal real. Use dados de fixture. Se a tela mostrar segredo, não grave o arquivo; descreva o que foi visto.

## Relatório

```markdown
# QA — <PREFIXO> <ID> — <data>

- Veredito: aceito | rejeitado | bloqueado
- Rota: spec | dev | humano | n/a
- Branch:
- Ambiente:
- Banco de testes:

## Comandos

| Comando | Resultado |
|---|---|

## Critérios

| ID | Resultado | Evidência | Nota |
|---|---|---|---|

## Segurança

| Item | Resultado | Severidade | Nota |
|---|---|---|---|

## Performance

| Item | Medida | Meta | Resultado |
|---|---|---|---|

## Observações

## Bloqueios
```
