# Graph Report - skills  (2026-12-04)

## Corpus Check
- 23 files · ~10,881 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 130 nodes · 124 edges · 18 communities (13 shown, 5 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `e4288f3f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- README.md
- Setup SvelteKit
- Architecture: strict layering
- Setup project
- Setup Tauri
- Svelte frontend standards
- Working standards
- Domain Docs
- Issue tracker: Local Markdown
- Agent skills
- Changelog
- .claude/CLAUDE.md
- triage-labels.md
- GLOSSARY.md
- logger.ts
- events.postgres.ts
- mehdikhody/skills

## God Nodes (most connected - your core abstractions)
1. `Setup SvelteKit` - 10 edges
2. `Setup project` - 9 edges
3. `Setup Tauri` - 9 edges
4. `Architecture: strict layering` - 8 edges
5. `Svelte frontend standards` - 7 edges
6. `Working standards` - 6 edges
7. `Domain Docs` - 5 edges
8. `Issue tracker: Local Markdown` - 5 edges
9. `Shared helpers` - 5 edges
10. `Agent skills` - 4 edges

## Surprising Connections (you probably didn't know these)
- `My skills` --references--> `paginate()`  [INFERRED]
  README.md → skills/sveltekit-standards/references/pagination.ts
- `3. Query layer — `#lib/server/db/query/*.query.ts`` --references--> `paginate()`  [INFERRED]
  skills/sveltekit-standards/SKILL.md → skills/sveltekit-standards/references/pagination.ts

## Import Cycles
- None detected.

## Communities (18 total, 5 thin omitted)

### Community 0 - "README.md"
Cohesion: 0.24
Nodes (4): Backend stack & `sv` add-ons, General conventions, SvelteKit architecture & backend standards, What NOT to do

### Community 1 - "Setup SvelteKit"
Cohesion: 0.20
Nodes (10): 1. Base setup (`setup-project`), 2. Create the SvelteKit app (`sv create`), 3. Add-ons (`sv add`), 4. Svelte & SvelteKit standards skills, 5. `shadcn-svelte` and Persian font, 6. Minimal architecture wiring, 7. Checks and commits, 8. Report (+2 more)

### Community 2 - "Architecture: strict layering"
Cohesion: 0.17
Nodes (12): 1. Schema layer — `#lib/schema/*.schema.ts`, 2. DB schema layer — `#lib/server/db/schema/*.schema.ts`, 4. Service layer — `#lib/server/services/*.service.ts`, 5. Remote layer — `*.remote.ts`, 6. Permissions layer — `#lib/permissions.ts` (when roles are used), Architecture: strict layering, `#lib/server/events.ts`, `#lib/server/hooks/logging.hook.ts` and `error.hook.ts` (+4 more)

### Community 3 - "Setup project"
Cohesion: 0.22
Nodes (9): 1. Where to set up, 2. Git, 3. Skills, 4. Working standards (`AGENTS.md` and `CLAUDE.md`), 5. Matt Pocock skills config, 6. graphify, 7. Commits, 8. Report (+1 more)

### Community 4 - "Setup Tauri"
Cohesion: 0.22
Nodes (9): 1. Create the Tauri app (`npm create tauri-app@latest`), 2. Base setup (`setup-project`), 3. Svelte frontend add-ons (`npx sv add`), 4. `svelte-standards` skill and ignores, 5. `shadcn-svelte` and Persian font, 6. Checks and commits, 7. Report, How to relay interactive CLI prompts (+1 more)

### Community 5 - "Svelte frontend standards"
Cohesion: 0.25
Nodes (8): 1. Required frontend companion skills, 2. Frontend `sv` add-ons, 3. `shadcn-svelte` initialization (`npx shadcn-svelte@latest init`), 4. UI components (`shadcn-svelte` & `shadcn-svelte-extras`), 5. Frontend design (`frontend-design`, `web-design-guidelines`, `ui-taste`, `ios-design`), 6. Browser verification (`agent-browser`), Persian font (`fa` locale), Svelte frontend standards

### Community 6 - "Working standards"
Cohesion: 0.33
Nodes (6): Before writing code (`ponytail`), Changelog, Commits (`caveman-commit`), Grilling (`grilling`, `grill-me`, `grill-with-docs`), Token efficiency (`caveman`), Working standards

### Community 7 - "Domain Docs"
Cohesion: 0.33
Nodes (5): Before exploring, read these, Domain Docs, File structure, Flag ADR conflicts, Use the glossary's vocabulary

### Community 8 - "Issue tracker: Local Markdown"
Cohesion: 0.33
Nodes (5): Conventions, Issue tracker: Local Markdown, Wayfinding operations, When a skill says "fetch the relevant ticket", When a skill says "publish to the issue tracker"

### Community 9 - "Agent skills"
Cohesion: 0.33
Nodes (5): Agent skills, Domain docs, graphify, Issue tracker, Triage labels

### Community 15 - "logger.ts"
Cohesion: 0.13
Nodes (7): createRoot(), fileStream(), LogContext, loggers, logOptions, LogStore, REDACT_KEYS

### Community 16 - "events.postgres.ts"
Cohesion: 0.14
Nodes (9): AppEvents, emitter, Events, Topic, AppEvents, emitter, Events, Log (+1 more)

### Community 17 - "mehdikhody/skills"
Cohesion: 0.29
Nodes (6): Install, mehdikhody/skills, My skills, paginate(), Pagination, 3. Query layer — `#lib/server/db/query/*.query.ts`

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture: strict layering` connect `Architecture: strict layering` to `README.md`, `mehdikhody/skills`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `logger.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Why does `Setup SvelteKit` connect `Setup SvelteKit` to `README.md`?**
  _High betweenness centrality (0.072) - this node is a cross-community bridge._
- **Should `events.postgres.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14285714285714285 - nodes in this community are weakly interconnected._
- **Why does `Setup project` connect `Setup project` to `README.md`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._