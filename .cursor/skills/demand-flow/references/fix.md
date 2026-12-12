# Correção da demanda

Invocação: `/demand-flow fix <ID>`. `<ID>` é `0020`, `US0020` ou `BUG0001`, como em `us2spec/references/sources.md`. Onde este arquivo diz US, leia o item do backlog.

A correção reaproveita os agents, os gates, os modelos e as referências do fluxo de entrega. O que muda é o diretório, a branch e o fato de a spec original ficar congelada.

## Quando abre

1. Ache o `demand.md` da US. Vários diretórios: pergunte qual.
2. Sem `demand.md`, pare. Correção não cria demanda nova.
3. Se o `status` não for `done`, diga o status e pergunte se a correção deve abrir mesmo assim. Sem um sim explícito, não abra.
4. O próximo número é a pasta `fixes/` seguinte, com dois dígitos: `01`, depois `02`.
5. Peça o insumo se a mensagem ainda não o trouxer: o que falhou, em qual ambiente, e o comportamento esperado. Grave o texto como chegou em `fixes/NN/intake.md`. Não reescreva esse arquivo depois.
6. Grave `fix.opened`. O `status` passa a `spec-draft`. As aprovações da entrega, a branch antiga e o `qa_cycles` da entrega permanecem. A correção tem a própria tabela e o próprio contador, começando em zero.

## Diretório

```text
fixes/NN/
  intake.md
  spec.md
  plan.md
  changes.md
  design-spec.md    # só se o visual mudou
  qa/<YYYYMMDD-HHMM>/
  delivery/pr.md    # título, corpo, URLs quando o PR existir; rascunho sem URL se a cadeia de abertura falhar
```

`spec.md` e `plan.md` da raiz não são sobrescritos. `design-spec.md` e `prototypes/` da raiz continuam sendo a referência visual, salvo o que `fixes/NN/design-spec.md` mudar.

## Spec e plano

O `spec-analyst` lê a spec, o plano, as decisões e o `intake.md`. Escreve `fixes/NN/spec.md` pelo template [fix-spec-template.md](../assets/fix-spec-template.md).

O arquivo deixa claro que é correção: o que já foi entregue, o que falhou fora, o que muda e o que permanece. Critérios novos ou alterados seguem Given/When/Then. Contrato só entra se o ajuste mudar a API.

Pare para a aprovação dessa spec. Plano só depois do sim, em `fixes/NN/plan.md`. Tarefas citam arquivos de código e, se houver, a seção visual.

## Desenvolvimento

A correção continua na branch da entrega, a que está em `demand.md`. Não abra outro nome.

1. Use esse nome em cada repositório que o plano da correção alterar.
2. Se a branch existir no local ou em `origin`, continue nela.
3. Se o checkout estiver ocupado, use worktree dessa mesma branch, como em [git.md](git.md).
4. Se a branch tiver sido apagada depois do merge, recrie o mesmo nome a partir de `origin/<integração>`, a branch de integração de `project.mdc`. O trabalho antigo já está nela. Os commits novos são só os desta correção.
5. Sem branch registrada, pare e pergunte. Não invente nome.

`changes.md` da correção é `fixes/NN/changes.md`. O da raiz não recebe esta leva.

QA que rejeita por implementação volta para a mesma branch da correção. QA que rejeita por requisito volta para `fixes/NN/spec.md` e `fixes/NN/plan.md`. O teto de três ciclos conta só esta correção.

## QA e delivery

O QA lê `fixes/NN/spec.md` e `fixes/NN/plan.md`. Evidência em `fixes/NN/qa/`.

O delivery commita a partir de `fixes/NN/changes.md`, reexecuta os comandos do último relatório dessa correção e abre o pull request para a branch de integração. Título:

```text
US <ID> correção NN: <título curto>
```

O corpo aponta `fixes/NN/spec.md` e `fixes/NN/plan.md`.

Quando o humano confirmar o merge, a correção fica registrada como mergeada e o `status` da demanda volta a `done`.
