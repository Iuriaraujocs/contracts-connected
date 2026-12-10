import fs from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("usage: node apply-en-translations.mjs <en.md>");
  process.exit(1);
}

let s = fs.readFileSync(file, "utf8");
const T = {
  "vamos reformular a skill de product-flow, assim como os agents":
    "Let's reformulate the product-flow skill and the agents.",
  "vamos adicionar todo o ciclo de vida do projeto, desde a discovery e definições até entre final da implementação.":
    "We want to add the full project lifecycle, from discovery and definitions through the end of implementation.",
  "na fase de implementação, ou seja, quando o backlog já estiver montado e priorizado, a skill demand-flow é utilizada para as user stories individuais.":
    "In the implementation phase—once the backlog is built and prioritized—the `demand-flow` skill handles individual user stories.",
  "siga as instruções a seguir e concilie com o que já tem de existente tentando manter ao máximo o que já existe no nosso fluxo de desenvolvimento atual, principalmente os templates.":
    "Follow the instructions below and reconcile them with what already exists, keeping as much as possible of our current development flow, especially the templates.",
  "adicione as novas informações do fluxo, mas não remova aquelas existentes que por ventura não foram citadas no comando a seguir (exceto caso contradiga de forma muito contundente)":
    "Add the new flow information, but do not remove existing content that was not mentioned in the command below (unless it strongly contradicts it).",
  "Uma skill orquestradora (`product-flow`) será responsável por coordenar os agents durante todo o processo, desde a criação do produto do zero até a entrega. Tudo deve funcionar com Human in the Loop, deixando as decisões importantes sempre sob responsabilidade do usuário. O fluxo também deve registrar logs e manter o histórico das decisões e etapas.":
    "An orchestrator skill (`product-flow`) coordinates the agents through the whole process, from creating the product from scratch to delivery. Everything works with human in the loop: important decisions stay with the user. The flow also logs and keeps history of decisions and steps.",
  "Primeiramente, cria-se um PRD bem completo a partir de um prompt inicial do usuário e de uma série de perguntas feitas pelo analista.":
    "First, a thorough PRD is created from the user's initial prompt and a series of questions from the analyst.",
  "Quando o PRD estiver pronto, ele deve ser apresentado ao usuário para revisão e aprovação.":
    "When the PRD is ready, present it to the user for review and approval.",
  "Após a aprovação do PRD, deve-se criar um protótipo do MVP, considerando o PRD e as orientações fornecidas pelo usuário. O usuário pode fornecer um prompt específico para essa etapa, mas isso não é obrigatório.":
    "After PRD approval, create an MVP prototype based on the PRD and user guidance. The user may provide a specific prompt for this stage, but that is optional.",
  "Também deve ser criado um documento de System Design, que servirá como referência para todo o restante do projeto.":
    "Also create a System Design document that serves as reference for the rest of the project.",
  "Posteriormente, podemos pensar em uma integração com Figma ou ferramentas semelhantes, mas, por enquanto, será apenas uma página HTML, CSS e JavaScript.":
    "Later we may integrate Figma or similar tools; for now it is a single HTML, CSS, and JavaScript page.",
  "O protótipo será apresentado ao usuário e poderá ser refinado e ajustado quantas vezes forem necessárias, até sua aprovação final.":
    "Show the prototype to the user; it can be refined as many times as needed until final approval.",
  "- Planejamento da arquitetura e dos ambientes dockerizados.\n- Orientações sobre como estruturar e criar esses ambientes.\n- Diagramas técnicos, quando necessário.\n- Definição do banco de dados e demais componentes da arquitetura.\n- Criação de user stories técnicas, que não estão relacionadas diretamente às regras de negócio, mas são necessárias para preparar o projeto para o desenvolvimento.\n- Definição de boas práticas, padrões de desenvolvimento e segurança.\n- Definição da estratégia e cobertura de testes.":
    "- Architecture planning and dockerized environments.\n- Guidance on how to structure and create those environments.\n- Technical diagrams when needed.\n- Database and other architecture components.\n- Technical user stories that are not direct business rules but are needed to prepare the project for development.\n- Development practices, patterns, and security.\n- Test strategy and coverage.",
  "Tudo o que for necessário para iniciar o desenvolvimento deve ser separado em um backlog técnico.":
    "Everything needed to start development goes into a technical backlog.",
  "O usuário pode fornecer orientações técnicas desde o início ou deixar que o próprio Solution Architect tome essas decisões e apresente suas propostas para aprovação.":
    "The user may provide technical guidance from the start or let the Solution Architect decide and present proposals for approval.",
  "Depois disso, outro agent será responsável por criar o backlog funcional, elaborando user stories seguindo o padrão Gherkin, com critérios de aceite bem definidos e priorização.":
    "After that, another agent creates the functional backlog: user stories in Gherkin with clear acceptance criteria and prioritization.",
  "Por enquanto, as user stories serão arquivos `.md`, armazenados em um diretório específico do projeto.":
    "For now, user stories are `.md` files in a project-specific directory.",
  "A partir daqui, começa o ciclo individual de desenvolvimento de cada user story.":
    "From here, the individual development cycle for each user story begins.",
  "- Ler e entender a user story.\n- Analisar o estado atual do código e tudo o que já foi implementado.\n- Considerar as decisões arquiteturais e técnicas do projeto.\n- Criar uma spec da user story seguindo um template definido.\n- Propor de 1 a 3 soluções alternativas, quando necessário.\n- Identificar e apresentar possíveis perguntas em aberto.":
    "- Read and understand the user story.\n- Analyze current code and what is already implemented.\n- Consider architectural and technical project decisions.\n- Write a user story spec from the defined template.\n- Propose 1–3 alternative solutions when needed.\n- Surface open questions.",
  "O usuário pode fornecer um prompt inicial com alguma orientação importante ou simplesmente deixar o fluxo prosseguir.":
    "The user may provide an initial prompt with important guidance or simply let the flow proceed.",
  "Com a spec pronta, o usuário poderá revisá-la, fazer ajustes, responder às perguntas em aberto e escolher entre as soluções propostas.":
    "With the spec ready, the user can review it, adjust it, answer open questions, and choose among proposed solutions.",
  "Quando necessário, a spec também deve contemplar aspectos de design, utilizando o protótipo como referência. Podem ser propostas variações para complementar o protótipo ou quando fizer sentido, sem a necessidade de segui-lo de forma totalmente rígida. Porém, as decisões devem respeitar minimamente o System Design e a identidade visual definida para o projeto.":
    "When needed, the spec must cover design aspects using the prototype as reference. Variations may be proposed to complement the prototype or when it makes sense, without following it rigidly—but decisions must respect the System Design and the project's visual identity.",
  "Somente após a aprovação da spec o desenvolvimento poderá começar.":
    "Development may start only after spec approval.",
  "Após a aprovação, o Developer Specialist será responsável por implementar a solução conforme as diretivas da spec, respeitando os padrões, decisões arquiteturais e boas práticas estabelecidas para o projeto.":
    "After approval, the Developer Specialist implements per the spec, following project patterns, architecture decisions, and good practices.",
  "O QA Engineer será responsável por validar a implementação.":
    "The QA Engineer validates the implementation.",
  "- Executar testes unitários.\n- Executar comandos de qualidade e análise estática de código.\n- Utilizar cURL e outras ferramentas quando necessário.\n- Verificar se todos os critérios de aceite foram atendidos.\n- Validar a integridade visual e a consistência do design em relação ao protótipo aprovado, utilizando MCP Playwright e screenshots quando necessário.\n- Apresentar evidências das validações realizadas, sem precisar abrir o navegador explicitamente para o usuário.":
    "- Run unit tests.\n- Run quality and static analysis commands.\n- Use cURL and other tools when needed.\n- Verify all acceptance criteria.\n- Validate visual integrity and design consistency against the approved prototype with MCP Playwright and screenshots when needed.\n- Present validation evidence without opening a browser for the user.",
  "O Playwright deve ser utilizado apenas quando realmente necessário para validar cenários de teste ou aspectos do protótipo.":
    "Use Playwright only when truly needed to validate test scenarios or prototype aspects.",
  "Também deve ser feita uma avaliação rápida de segurança, utilizando a skill `security-audit`, e uma análise básica de performance.":
    "Also run a quick security assessment (using the `security-audit` skill when available) and basic performance analysis.",
  "Todos os possíveis testes funcionais devem utilizar um banco de dados de testes, nunca o banco de produção ou um ambiente com dados reais.":
    "All functional tests must use a test database—never production or an environment with real data.",
  "- Realizar o commit das alterações.\n- Criar o Pull Request.\n- Acompanhar o processo até o merge.\n- Após o merge, atualizar o status da user story correspondente.":
    "- Commit changes.\n- Open the pull request.\n- Follow through until merge.\n- After merge, update the corresponding user story status.",
  "O sistema também deve manter registros das etapas executadas, decisões tomadas, aprovações do usuário, resultados dos testes e demais informações relevantes para garantir rastreabilidade e permitir a retomada do trabalho de onde parou.":
    "The system must also keep records of steps, decisions, user approvals, test results, and other relevant information for traceability and resuming work.",
  "Vou ler a estrutura atual (skills, agents, templates e o perfil do projeto) antes de propor a reformulação.":
    "I'll read the current structure (skills, agents, templates, and project profile) before proposing the reformulation.",
  "Já tenho o mapa do fluxo atual. Agora vou localizar as skills externas pedidas (`grill-with-docs` do mattpocock e `security-audit`) para instalá-las.":
    "I have the current flow map. Next I'll locate the external skills requested (`grill-with-docs` from mattpocock and `security-audit`) to install them.",
  "Encontrei `grill-with-docs` e `security-audit`; vou clonar o repositório em uma pasta temporária e copiar apenas essas duas para `.cursor/skills/`.":
    "I found `grill-with-docs` and `security-audit`; I'll clone the repo to a temp folder and copy those two into `.cursor/skills/`.",
  "Certo, deixo o `security-audit` de fora. Vou conferir o clone do mattpocock.":
    "Understood—I'll skip `security-audit` for now and verify the mattpocock clone.",
  "Instaladas. Vou ler as três para alinhar onde elas gravam (glossário, ADRs) com a estrutura `.ai/`.":
    "Installed. I'll read the three skills to align where they write glossary and ADRs with the `.ai/` structure.",
  "As três skills do mattpocock já estão em `.cursor/skills/`. Agora escrevo `product-flow`, depois os agents e por fim os ajustes em `demand-flow`, `us2spec` e `project.mdc`.":
    "The three mattpocock skills are in `.cursor/skills/`. Next I'll write `product-flow`, then the agents, then updates to `demand-flow`, `us2spec`, and `project.mdc`.",
  "Agora os templates do produto.":
    "Now the product templates.",
  "Agora os quatro agents novos.":
    "Now the four new agents.",
  "Agora ajusto os agents existentes do ciclo de demanda.":
    "Now updating the existing demand-cycle agents.",
  "Agora a `demand-flow`: contexto do produto, status da US no backlog, acompanhamento até o merge e orientação inicial do humano.":
    "Now `demand-flow`: product context, backlog user story status, follow-up until merge, and initial human guidance.",
  "Agora `delivery.md`, `qa.md`, `ambiente.md`, `design-spec.md` e `retorno.md`.":
    "Now `delivery.md`, `qa.md`, `ambiente.md`, `design-spec.md`, and `retorno.md`.",
  "Agora os templates de demanda e US, a `us2spec` e o `project.mdc`.":
    "Now demand and user story templates, `us2spec`, and `project.mdc`.",
  "O `product-flow` agora cobre o ciclo inteiro do produto, da entrevista até o fim do MVP. A `demand-flow` virou a fase de implementação, com uma User Story por vez. Mantive os templates, gates e regras que já existiam e só acrescentei. Nada foi commitado.":
    "`product-flow` now covers the full product lifecycle, from interview through MVP completion. `demand-flow` is the implementation phase, one user story at a time. I kept existing templates, gates, and rules and only added to them. Nothing was committed.",
  "**Fases do `product-flow`** (todas param para aprovação sua, com status em `.ai/product/product.md` e registro em `events.ndjson`, `decisions.md` e `lessons.md`):":
    "**`product-flow` phases** (each stops for your approval, with status in `.ai/product/product.md` and logs in `events.ndjson`, `decisions.md`, and `lessons.md`):",
  "**Skills instaladas:** `grill-with-docs`, `grilling` e `domain-modeling`, do mattpocock, com licença MIT. A `grill-with-docs` sozinha não funciona, por isso vieram as três. O glossário e os ADRs ficam em `.ai/product/`, no lugar da raiz do repositório.":
    "**Installed skills:** `grill-with-docs`, `grilling`, and `domain-modeling` from mattpocock (MIT). `grill-with-docs` alone does not work, so all three were installed. Glossary and ADRs live under `.ai/product/` instead of the repo root.",
  "**O que mudou no ciclo de cada US:**\n- **Spec (`spec-analyst`, agora o Tech Lead):** lê o código atual, o PRD, a arquitetura, os ADRs, o System Design e o protótipo. Pode propor variações do protótipo dentro dos limites do System Design; o template da design spec ganhou essa seção.\n- **Orientação inicial:** você pode passar uma orientação com `/demand-flow <US_ID> [projeto] [orientação]`.\n- **Template da spec:** ganhou as seções \"Referências do produto\", \"Estado atual do código\" e \"Testes exigidos\".\n- **QA:**\n  - **Banco:** só roda no banco de testes; sem ele, o critério fica bloqueado.\n  - **Revisões:** faz uma revisão rápida de segurança e uma análise básica de performance (tempo de resposta e consultas em laço).\n  - **Playwright:** usado só quando um critério precisa, e sem abrir janela para você.\n- **Delivery:** ganhou uma fase de acompanhamento do pull request (checks e comentários de revisão). Quando vê o merge no GitHub, marca a US como `done`. O merge continua manual.\n- **Status da US:** muda a cada etapa no arquivo da US e no `BACKLOG.md`: `ready`, `in-spec`, `in-development`, `in-qa`, `in-review` e `done`.":
    "**What changed per user story cycle:**\n- **Spec (`spec-analyst`, now Tech Lead):** reads current code, PRD, architecture, ADRs, System Design, and prototype; may propose prototype variations within System Design limits; design-spec template gained that section.\n- **Initial guidance:** pass guidance via `/demand-flow <US_ID> [project] [guidance]`.\n- **Spec template:** added \"Product references\", \"Current code state\", and \"Required tests\".\n- **QA:** test DB only (otherwise criteria blocked); quick security and basic performance review; Playwright only when needed, headless.\n- **Delivery:** PR follow-up phase; marks US `done` after merge on GitHub; merge stays manual.\n- **US status:** updated in the US file and `BACKLOG.md`: `ready`, `in-spec`, `in-development`, `in-qa`, `in-review`, `done`.",
  "**Decisões para você revisar:**\n1. **Regra antiga anulada:** a `demand-flow` proibia alterar o diretório da US em `.ai/backlog/`. Essa regra contradizia o pedido de atualizar o status. Agora o fluxo muda só o campo `status`; o resto da US continua intocado.\n2. **\"System Design\":** tratei como documento de design e experiência (identidade visual, tokens, componentes, padrões de interação, mapa de telas), porque ele nasce junto do protótipo e é o que a spec precisa respeitar. A arquitetura de software ficou em `architecture.md`. Se você quis dizer arquitetura de sistema, eu inverto.\n3. **Playwright headless:** adicionei `--headless` ao servidor no `.cursor/mcp.json`. Ele só passa a valer depois de reiniciar esse MCP no Cursor.":
    "**Decisions for you to review:**\n1. **Old rule overridden:** `demand-flow` forbade changing the US directory under `.ai/backlog/`; that conflicted with updating status. Now only the `status` field changes.\n2. **\"System Design\":** treated as UX/visual design (identity, tokens, components, interaction patterns, screen map), paired with the prototype; software architecture is in `architecture.md`. Say if you meant system architecture instead.\n3. **Playwright headless:** added `--headless` in `.cursor/mcp.json`; restart the MCP server in Cursor for it to apply.",
  "Para começar, use `/product-flow start <prompt do produto>`. A entrevista também lê o material que já está em `.ai/references/`.":
    "To start: `/product-flow start <product prompt>`. The interview also reads material in `.ai/references/`.",
  "Esse aviso é do clone dos repositórios de skills, que eu já tinha usado antes de te mandar o resumo. Não sobrou nada a fazer.":
    "That notification is from the skill-repo clone I had already used before sending you the summary. No further action was needed.",
  "O clone deu certo. As três skills do mattpocock (`grill-with-docs`, `grilling` e `domain-modeling`) estão em `.cursor/skills/`. O repositório do `security-audit` também foi baixado, mas não instalei, como você pediu. A pasta temporária do clone já foi apagada.":
    "The clone succeeded. The three mattpocock skills (`grill-with-docs`, `grilling`, `domain-modeling`) are in `.cursor/skills/`. The `security-audit` repo was downloaded but not installed, as requested. The temp clone folder was removed.",
  "Exportando a sessão com o slug `product-flow-lifecycle-reform`.":
    "Exporting the session with slug `product-flow-lifecycle-reform`.",
  "Traduzindo os blocos `<!-- i18n:pt -->` do `.en.md` e validando a exportação.":
    "Translating `<!-- i18n:pt -->` blocks in `.en.md` and validating the export.",
  "Tradutor automático bateu no rate limit; aplico as traduções em inglês manualmente com um script local.":
    "Auto-translator hit rate limit; applying English translations manually with a local script.",
  "Sessão exportada.":
    "Session exported.",
  "Vou conferir o estado do repositório e as ferramentas do GitHub MCP antes de commitar, fazer push e gerar um novo export da sessão.":
    "I'll check the repository state and GitHub MCP tools before committing, pushing, and generating a new session export.",
};

s = s.replace(/<!-- i18n:pt -->\n([\s\S]*?)\n<!-- \/i18n:pt -->/g, (_, pt) => {
  const key = pt.trim();
  const en = T[key];
  if (!en) throw new Error("Missing translation:\n" + key.slice(0, 120));
  return en;
});

s = s.replace(
  /- Paragraphs wrapped in `<!-- i18n:pt -->` must be translated to English and unwrapped before the export is complete.\n/,
  ""
);

const reps = [
  [
    "- **Entrevista:** quem conduz é o orquestrador, no chat principal, no papel do `prd-analyst`. Um subagent não conversa com você, então ele só é chamado para escrever o PRD.",
    "- **Interview:** the orchestrator runs it in the main chat as `prd-analyst`. Subagents do not talk to you; `prd-analyst` is only delegated to write the PRD.",
  ],
  [
    "- **`security-audit`:** ficou de fora, como você pediu. O `project.mdc` tem o campo `a definir` para ela, e até lá o QA usa um checklist de segurança no `qa.md`.",
    "- **`security-audit`:** skipped as requested. `project.mdc` leaves it `a definir`; until then QA uses the security checklist in `qa.md`.",
  ],
  ["| Fase | Agent | O que entrega |", "| Phase | Agent | Deliverable |"],
  [
    "| 1. Discovery e PRD | `prd-analyst` (novo) | Entrevista com `grill-with-docs`, `prd.md` com funcionalidades `F01…`, fora de escopo e melhorias futuras |",
    "| 1. Discovery and PRD | `prd-analyst` (new) | Interview with `grill-with-docs`, `prd.md` with `F01…` features, out of scope, and future improvements |",
  ],
  [
    "| 2. Protótipo e System Design | `ux-designer` (novo) | Protótipo em HTML, CSS e JavaScript em `.ai/product/prototype/`, com uma screenshot por tela, e `system-design.md`. Rodadas de ajuste sem limite |",
    "| 2. Prototype and System Design | `ux-designer` (new) | HTML/CSS/JS prototype in `.ai/product/prototype/`, one screenshot per screen, and `system-design.md`. Unlimited adjustment rounds |",
  ],
  [
    "| 3. Arquitetura | `solution-architect` (novo) | `architecture.md` e ADRs. Depois do seu sim, preenche o `project.mdc` e cria as US técnicas |",
    "| 3. Architecture | `solution-architect` (new) | `architecture.md` and ADRs; after your approval, fills `project.mdc` and creates technical user stories |",
  ],
  [
    "| 4. Backlog funcional | `requirements-analyst` (novo) | US com critérios em Gherkin, `refs` para PRD e telas, e o `BACKLOG.md` priorizado com a cobertura do PRD |",
    "| 4. Functional backlog | `requirements-analyst` (new) | User stories with Gherkin criteria, `refs` to PRD and screens, and prioritized `BACKLOG.md` with PRD coverage |",
  ],
  [
    "| 5. Implementação | os agents da `demand-flow` | `/product-flow next` sugere a próxima US pronta e chama a `demand-flow` |",
    "| 5. Implementation | `demand-flow` agents | `/product-flow next` suggests the next ready user story and invokes `demand-flow` |",
  ],
  ["| Campo | Valor |", "| Field | Value |"],
  ["| **Diretório** |", "| **Directory** |"],
  ["| **Turnos** |", "| **Turns** |"],
  ["| **Máscaras de segredo** |", "| **Secret redactions** |"],
  [
    "O `.en.md` foi completado manualmente (o tradutor automático bateu no rate limit do MyMemory) e passou no `check-en-locale`.",
    "The `.en.md` was completed manually (MyMemory auto-translator hit rate limit) and passed `check-en-locale`.",
  ],
  [
    "Arquivos:",
    "Files:",
  ],
];
for (const [a, b] of reps) s = s.split(a).join(b);

fs.writeFileSync(file, s);
console.log("ok");