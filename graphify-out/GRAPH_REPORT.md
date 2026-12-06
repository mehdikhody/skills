# Graph Report - skills  (2026-12-07)

## Corpus Check
- 29 files · ~17,576 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 162 nodes · 160 edges · 22 communities (17 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `89f4c0d9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Setup SvelteKit
- sveltekit-standards/SKILL.md
- Remote: contracts, entry points and errors
- Testing
- Setup Tauri
- Setup project
- README.md
- Domain Docs
- Issue tracker: Local Markdown
- Agent skills
- Changelog
- .claude/CLAUDE.md
- triage-labels.md
- GLOSSARY.md
- Access: identity, permissions and logging
- UI: routes, views and stories
- Svelte frontend standards
- Create RowPlay macros
- RowPlay glossary and documentation index
- Data: tables and queries
- UI review

## God Nodes (most connected - your core abstractions)
1. `Setup SvelteKit` - 10 edges
2. `RowPlay glossary and documentation index` - 9 edges
3. `Setup project` - 9 edges
4. `Setup Tauri` - 9 edges
5. `Remote: contracts, entry points and errors` - 8 edges
6. `Svelte frontend standards` - 7 edges
7. `Working standards` - 6 edges
8. `Access: identity, permissions and logging` - 6 edges
9. `Data: tables and queries` - 6 edges
10. `Live reads` - 6 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Communities (22 total, 5 thin omitted)

### Community 0 - "Setup SvelteKit"
Cohesion: 0.20
Nodes (10): 1. Base setup (`setup-project`), 2. Create the SvelteKit app (`sv create`), 3. Add-ons (`sv add`), 4. Svelte & SvelteKit standards skills, 5. `shadcn-svelte` and Persian font, 6. Minimal architecture wiring, 7. Checks and commits, 8. Report (+2 more)

### Community 1 - "sveltekit-standards/SKILL.md"
Cohesion: 0.17
Nodes (8): External providers, Operation, Service: operations, transactions and providers, Transactions, Build a feature, Guides, Layers, SvelteKit standards

### Community 2 - "Remote: contracts, entry points and errors"
Cohesion: 0.15
Nodes (13): Ask first: HTTP/2 or a broadcaster, Broadcaster: one `query.live` for everything, Contract, Event bus, Forms, HTTP/2 setup, Live reads, One live read (+5 more)

### Community 3 - "Testing"
Cohesion: 0.33
Nodes (6): Database, E2E database, Journey, Policy, Service, Testing

### Community 4 - "Setup Tauri"
Cohesion: 0.22
Nodes (9): 1. Create the Tauri app (`npm create tauri-app@latest`), 2. Base setup (`setup-project`), 3. Svelte frontend add-ons (`npx sv add`), 4. `svelte-standards` skill and ignores, 5. `shadcn-svelte` and Persian font, 6. Checks and commits, 7. Report, How to relay interactive CLI prompts (+1 more)

### Community 5 - "Setup project"
Cohesion: 0.20
Nodes (9): 1. Where to set up, 2. Git, 3. Skills, 4. Working standards (`AGENTS.md` and `CLAUDE.md`), 5. Matt Pocock skills config, 6. graphify, 7. Commits, 8. Report (+1 more)

### Community 6 - "README.md"
Cohesion: 0.15
Nodes (9): Install, mehdikhody/skills, My skills, Before writing code (`ponytail`), Changelog, Commits (`caveman-commit`), Grilling (`grilling`, `grill-me`, `grill-with-docs`), Token efficiency (`caveman`) (+1 more)

### Community 7 - "Domain Docs"
Cohesion: 0.33
Nodes (5): Before exploring, read these, Domain Docs, File structure, Flag ADR conflicts, Use the glossary's vocabulary

### Community 8 - "Issue tracker: Local Markdown"
Cohesion: 0.33
Nodes (5): Conventions, Issue tracker: Local Markdown, Wayfinding operations, When a skill says "fetch the relevant ticket", When a skill says "publish to the issue tracker"

### Community 9 - "Agent skills"
Cohesion: 0.33
Nodes (5): Agent skills, Domain docs, graphify, Issue tracker, Triage labels

### Community 15 - "Access: identity, permissions and logging"
Cohesion: 0.22
Nodes (9): Access: identity, permissions and logging, Better Auth, Hooks, Logging, Policy, Rate limits, Roles, Rules (+1 more)

### Community 16 - "UI: routes, views and stories"
Cohesion: 0.33
Nodes (6): Fixtures, Histoire setup, Route, Story, UI: routes, views and stories, View

### Community 17 - "Svelte frontend standards"
Cohesion: 0.25
Nodes (8): 1. Required frontend companion skills, 2. Frontend `sv` add-ons, 3. `shadcn-svelte` initialization (`npx shadcn-svelte@latest init`), 4. UI components (`shadcn-svelte` & `shadcn-svelte-extras`), 5. Frontend design (`frontend-design`, `web-design-guidelines`, `ui-taste`, `ios-design`), 6. Browser verification (`agent-browser`), Persian font (`fa` locale), Svelte frontend standards

### Community 18 - "Create RowPlay macros"
Cohesion: 0.18
Nodes (9): Find and report the failed Excel rows, Handle failed rows in RowPlay, Retry or resume, Set the failure policy, Create RowPlay macros, Documentation and glossary, Failed batch rows, Importable JSON (+1 more)

### Community 19 - "RowPlay glossary and documentation index"
Cohesion: 0.22
Nodes (9): Data and variables, Getting started, Publisher references, Recording and editing, RowPlay glossary and documentation index, Running and results, Saving, sharing, and troubleshooting, Screenshots and extraction (+1 more)

### Community 20 - "Data: tables and queries"
Cohesion: 0.33
Nodes (6): Connection, Data: tables and queries, List scope, Migrations, Query, Table

### Community 21 - "UI review"
Cohesion: 0.33
Nodes (6): Connect, Inspect, Judge, Report, UI review, Who reviews

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Remote: contracts, entry points and errors` connect `Remote: contracts, entry points and errors` to `sveltekit-standards/SKILL.md`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **Why does `Setup SvelteKit` connect `Setup SvelteKit` to `README.md`?**
  _High betweenness centrality (0.089) - this node is a cross-community bridge._
- **Why does `RowPlay glossary and documentation index` connect `RowPlay glossary and documentation index` to `Create RowPlay macros`?**
  _High betweenness centrality (0.080) - this node is a cross-community bridge._