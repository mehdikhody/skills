# Graph Report - skills  (2026-12-14)

## Corpus Check
- 37 files · ~20,521 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 4)

## Summary
- 214 nodes · 220 edges · 23 communities (18 shown, 5 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `59d7abc2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- README.md
- sveltekit-standards/SKILL.md
- Remote: contracts, entry points and errors
- Creational Patterns
- Behavioral Patterns
- Setup project
- Storybook for Svelte
- Domain Docs
- Issue tracker: GitHub
- Agent skills
- Changelog
- .claude/CLAUDE.md
- triage-labels.md
- GLOSSARY.md
- Access: identity, permissions and logging
- Setup SvelteKit
- Structural Patterns
- RowPlay glossary and documentation index
- Svelte testing
- UI review
- Svelte frontend standards
- Svelte frontend setup

## God Nodes (most connected - your core abstractions)
1. `Behavioral Patterns` - 11 edges
2. `Setup SvelteKit` - 10 edges
3. `RowPlay glossary and documentation index` - 9 edges
4. `Setup project` - 9 edges
5. `Setup Tauri` - 9 edges
6. `Structural Patterns` - 8 edges
7. `Remote: contracts, entry points and errors` - 8 edges
8. `Svelte testing` - 7 edges
9. `Issue tracker: GitHub` - 6 edges
10. `Creational Patterns` - 6 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Communities (23 total, 5 thin omitted)

### Community 0 - "README.md"
Cohesion: 0.09
Nodes (18): Install, mehdikhody/skills, My skills, 1. Create the Tauri app (`npm create tauri-app@latest`), 2. Base setup (`setup-project`), 3. Svelte frontend add-ons (`npx sv add`), 4. `svelte-standards` skill and ignores, 5. `shadcn-svelte` and Persian font (+10 more)

### Community 1 - "sveltekit-standards/SKILL.md"
Cohesion: 0.09
Nodes (18): Connection, Data: tables and queries, List scope, Migrations, Query, Table, Event bus, HTTP/2 setup (required) (+10 more)

### Community 2 - "Remote: contracts, entry points and errors"
Cohesion: 0.25
Nodes (8): Contract, Forms, Live reads, Outcomes, Pick the primitive, Read and write, Remote: contracts, entry points and errors, Rules

### Community 3 - "Creational Patterns"
Cohesion: 0.13
Nodes (11): Abstract Factory, Builder, Creational Patterns, Factory Method, Prototype, Singleton, CHOOSING THE IDIOMATIC FORM, Design Patterns in TypeScript (+3 more)

### Community 4 - "Behavioral Patterns"
Cohesion: 0.18
Nodes (11): Behavioral Patterns, Chain of Responsibility, Command, Iterator, Mediator, Memento, Observer, State (+3 more)

### Community 5 - "Setup project"
Cohesion: 0.22
Nodes (9): 1. Where to set up, 2. Git, 3. Skills, 4. Working standards (`AGENTS.md` and `CLAUDE.md`), 5. Matt Pocock skills config, 6. graphify, 7. Commits, 8. Report (+1 more)

### Community 6 - "Storybook for Svelte"
Cohesion: 0.33
Nodes (6): Install, Official guides, Run and build, Storybook for Svelte, SvelteKit limits, Write stories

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

### Community 16 - "Setup SvelteKit"
Cohesion: 0.20
Nodes (10): 1. Base setup (`setup-project`), 2. Create the SvelteKit app (`sv create`), 3. Add-ons (`sv add`), 4. Svelte & SvelteKit standards skills, 5. `shadcn-svelte` and Persian font, 6. Minimal architecture wiring, 7. Checks and commits, 8. Report (+2 more)

### Community 17 - "Structural Patterns"
Cohesion: 0.25
Nodes (8): Adapter, Bridge, Composite, Decorator, Facade, Flyweight, Proxy, Structural Patterns

### Community 18 - "RowPlay glossary and documentation index"
Cohesion: 0.10
Nodes (18): Find and report the failed Excel rows, Handle failed rows in RowPlay, Retry or resume, Set the failure policy, Data and variables, Getting started, Publisher references, Recording and editing (+10 more)

### Community 19 - "Svelte testing"
Cohesion: 0.11
Nodes (17): Component tests, Runes unit tests, Running tests, Setup, Svelte testing, Test levels, Wrapper components, Database (+9 more)

### Community 20 - "UI review"
Cohesion: 0.29
Nodes (6): Connect, Inspect, Judge, Report, UI review, Who reviews

### Community 21 - "Svelte frontend standards"
Cohesion: 0.33
Nodes (6): 1. UI components (`shadcn-svelte` & `shadcn-svelte-extras`), 2. Frontend design, 3. Testing and component development, 4. UI review (`agent-browser`), 5. TypeScript design patterns (`design-patterns-ts`), Svelte frontend standards

### Community 22 - "Svelte frontend setup"
Cohesion: 0.40
Nodes (5): 1. Required frontend companion skills, 2. Frontend `sv` add-ons, 3. `shadcn-svelte` initialization, Persian font (`fa` locale), Svelte frontend setup

## Knowledge Gaps
- **5 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Behavioral Patterns` connect `Behavioral Patterns` to `Creational Patterns`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `README.md` be split into smaller, more focused modules?**
  _Cohesion score 0.08923076923076922 - nodes in this community are weakly interconnected._
- **Why does `Setup SvelteKit` connect `Setup SvelteKit` to `README.md`?**
  _High betweenness centrality (0.071) - this node is a cross-community bridge._
- **Should `sveltekit-standards/SKILL.md` be split into smaller, more focused modules?**
  _Cohesion score 0.09420289855072464 - nodes in this community are weakly interconnected._
- **Should `Creational Patterns` be split into smaller, more focused modules?**
  _Cohesion score 0.13333333333333333 - nodes in this community are weakly interconnected._
- **Should `RowPlay glossary and documentation index` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Should `Svelte testing` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._