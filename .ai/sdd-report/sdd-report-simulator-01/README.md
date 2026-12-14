# SDD Factory Command Center — Prototype

A navigable, static, local prototype of the Command Center, based on the actual repository structure of `Iuriaraujocs/contracts-connected`.

## How to Run

No build process, backend, database, or npm dependencies are required.

1. Extract the package.
2. Open the extracted folder.
3. Double-click `index.html` to open the prototype in your browser.

That's it. No installation or additional setup is required.

## Files

- `index.html` — application structure.
- `styles.css` — visual identity, layout, and responsiveness.
- `data.js` — documentary snapshot and historical data.
- `app.js` — navigation, filters, panels, timeline, and interactions.
- `previews/` — reference screenshots of the main screens.

## What Is Represented

The snapshot was assembled from repository files reviewed on December 12, 2026, including:

- `.ai/product/product.md` and `.ai/product/events.ndjson`;
- `.ai/backlog/BACKLOG.md` and the frontmatter of items US0001–US0005;
- 13 demand directories under `.ai/specs/contracts-connected/user-stories/`;
- `product-flow` and `demand-flow` contracts;
- `.cursor/agents/` and available outputs in `ai-history/`;
- PR records #1, #2, #3, #4, #5, #9, #11, #14, and #16.

The data was prepared specifically for this demonstration and is stored in `data.js`. Document previews are summaries; source buttons link directly to the actual files on GitHub.

## Real-Time Simulation

The pulsing indicator and refresh counter are demonstration effects only. They **do not** read the filesystem, query GitHub, create events, or modify the state of the product or its demands.

The snapshot remains fixed at December 12, 2026. The latest demand event displayed is the merge of US0020 at 15:28 (UTC−3). No active execution is recorded in this snapshot.

## Prototype Decisions

- Plain HTML, CSS, and JavaScript, with no runtime framework.
- Custom CSS with visual design tokens instead of Tailwind CDN, keeping the demonstration independent of network access and installation.
- Read-only: no action writes to repository files.
- `DemandExecution` is modeled separately from `BacklogItem`, since a single execution can group multiple user stories and bugs.
- Conflicting statuses are presented as diagnostics rather than silently choosing a source or modifying files.

## Known Limitations

- No dynamic integration with Cursor, OpenCode, the filesystem, or GitHub.
- Does not execute skills, agents, QA, or delivery workflows.
- Does not capture intermediate agent progress.
- Does not track tokens, costs, or model usage.
- Agent history only displays metadata found in the exported outputs that were reviewed.