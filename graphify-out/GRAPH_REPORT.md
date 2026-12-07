# Graph Report - skills  (2026-12-08)

## Corpus Check
- 32 files · ~17,404 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 171 nodes · 175 edges · 25 communities (20 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `90ce4679`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Setup SvelteKit
- sveltekit-standards/SKILL.md
- Remote: contracts, entry points and errors
- Testing
- Setup Tauri
- Setup project
- Working standards
- Domain Docs
- Issue tracker: GitHub
- Agent skills
- Changelog
- .claude/CLAUDE.md
- triage-labels.md
- GLOSSARY.md
- Access: identity, permissions and logging
- RowPlay glossary and documentation index
- Svelte frontend standards
- Create RowPlay macros
- Svelte testing
- UI review
- Service: operations, transactions and providers
- Svelte frontend setup
- UI: routes, views and component tests
- SvelteKit standards

## God Nodes (most connected - your core abstractions)
1. `Setup SvelteKit` - 10 edges
2. `RowPlay glossary and documentation index` - 9 edges
3. `Setup project` - 9 edges
4. `Setup Tauri` - 9 edges
5. `Remote: contracts, entry points and errors` - 8 edges
6. `Issue tracker: GitHub` - 6 edges
7. `Working standards` - 6 edges
8. `Svelte testing` - 6 edges
9. `UI review` - 6 edges
10. `Access: identity, permissions and logging` - 6 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Communities (25 total, 5 thin omitted)

### Community 0 - "Setup SvelteKit"
Cohesion: 0.12
Nodes (13): Install, mehdikhody/skills, My skills, 1. Base setup (`setup-project`), 2. Create the SvelteKit app (`sv create`), 3. Add-ons (`sv add`), 4. Svelte & SvelteKit standards skills, 5. `shadcn-svelte` and Persian font (+5 more)

### Community 1 - "sveltekit-standards/SKILL.md"
Cohesion: 0.14
Nodes (10): Connection, Data: tables and queries, List scope, Migrations, Query, Table, Event bus, HTTP/2 setup (required) (+2 more)

### Community 2 - "Remote: contracts, entry points and errors"
Cohesion: 0.25
Nodes (8): Contract, Forms, Live reads, Outcomes, Pick the primitive, Read and write, Remote: contracts, entry points and errors, Rules

### Community 3 - "Testing"
Cohesion: 0.33
Nodes (6): Database, E2E database, Journey, Policy, Service, Testing

### Community 4 - "Setup Tauri"
Cohesion: 0.22
Nodes (9): 1. Create the Tauri app (`npm create tauri-app@latest`), 2. Base setup (`setup-project`), 3. Svelte frontend add-ons (`npx sv add`), 4. `svelte-standards` skill and ignores, 5. `shadcn-svelte` and Persian font, 6. Checks and commits, 7. Report, How to relay interactive CLI prompts (+1 more)

### Community 5 - "Setup project"
Cohesion: 0.22
Nodes (9): 1. Where to set up, 2. Git, 3. Skills, 4. Working standards (`AGENTS.md` and `CLAUDE.md`), 5. Matt Pocock skills config, 6. graphify, 7. Commits, 8. Report (+1 more)

### Community 6 - "Working standards"
Cohesion: 0.33
Nodes (6): Before writing code (`ponytail`), Changelog, Commits (`caveman-commit`), Grilling (`grilling`, `grill-me`, `grill-with-docs`), Token efficiency (`caveman`), Working standards

### Community 7 - "Domain Docs"
Cohesion: 0.33
Nodes (5): Before exploring, read these, Domain Docs, File structure, Flag ADR conflicts, Use the glossary's vocabulary

### Community 8 - "Issue tracker: GitHub"
Cohesion: 0.29
Nodes (6): Conventions, Issue tracker: GitHub, Pull requests as a triage surface, Wayfinding operations, When a skill says "fetch the relevant ticket", When a skill says "publish to the issue tracker"

### Community 9 - "Agent skills"
Cohesion: 0.33
Nodes (5): Agent skills, Domain docs, graphify, Issue tracker, Triage labels

### Community 15 - "Access: identity, permissions and logging"
Cohesion: 0.22
Nodes (9): Access: identity, permissions and logging, Better Auth, Hooks, Logging, Policy, Rate limits, Roles, Rules (+1 more)

### Community 16 - "RowPlay glossary and documentation index"
Cohesion: 0.22
Nodes (9): Data and variables, Getting started, Publisher references, Recording and editing, RowPlay glossary and documentation index, Running and results, Saving, sharing, and troubleshooting, Screenshots and extraction (+1 more)

### Community 17 - "Svelte frontend standards"
Cohesion: 0.40
Nodes (5): 1. UI components (`shadcn-svelte` & `shadcn-svelte-extras`), 2. Frontend design, 3. Testing (Vitest), 4. UI review (`agent-browser`), Svelte frontend standards

### Community 18 - "Create RowPlay macros"
Cohesion: 0.18
Nodes (9): Find and report the failed Excel rows, Handle failed rows in RowPlay, Retry or resume, Set the failure policy, Create RowPlay macros, Documentation and glossary, Failed batch rows, Importable JSON (+1 more)

### Community 19 - "Svelte testing"
Cohesion: 0.33
Nodes (6): Component tests, Runes unit tests, Running tests, Setup, Svelte testing, Wrapper components

### Community 20 - "UI review"
Cohesion: 0.29
Nodes (6): Connect, Inspect, Judge, Report, UI review, Who reviews

### Community 21 - "Service: operations, transactions and providers"
Cohesion: 0.50
Nodes (4): External providers, Operation, Service: operations, transactions and providers, Transactions

### Community 22 - "Svelte frontend setup"
Cohesion: 0.40
Nodes (5): 1. Required frontend companion skills, 2. Frontend `sv` add-ons, 3. `shadcn-svelte` initialization, Persian font (`fa` locale), Svelte frontend setup

### Community 23 - "UI: routes, views and component tests"
Cohesion: 0.50
Nodes (4): Component test, Route, UI: routes, views and component tests, View

### Community 24 - "SvelteKit standards"
Cohesion: 0.50
Nodes (4): Build a feature, Guides, Layers, SvelteKit standards

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `RowPlay glossary and documentation index` connect `RowPlay glossary and documentation index` to `Create RowPlay macros`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `Setup SvelteKit` be split into smaller, more focused modules?**
  _Cohesion score 0.11578947368421053 - nodes in this community are weakly interconnected._
- **Why does `Setup project` connect `Setup project` to `Setup SvelteKit`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Should `sveltekit-standards/SKILL.md` be split into smaller, more focused modules?**
  _Cohesion score 0.14035087719298245 - nodes in this community are weakly interconnected._