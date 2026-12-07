---
name: standards
description: "Core working standards for every session: caveman voice, structured-tool grilling, ponytail before coding, caveman-commit without AI attribution, and Keep a Changelog 1.1.0."
---

# Working standards

Follow these rules in every session, regardless of platform, harness, or model. If a required companion skill (`caveman`, `caveman-commit`, `ponytail`) is missing and the environment is online and writable, install it immediately without asking (otherwise tell the user what to install) and proceed.

## Token efficiency (`caveman`)

Use the `caveman` skill for lower read and write token usage across the session.

- If `.agents/skills/caveman/SKILL.md` is missing, install it first:
  ```sh
  npx -y skills add https://github.com/juliusbrussee/caveman --skill caveman caveman-commit -y
  ```

## Grilling (`grilling`, `grill-me`, `grill-with-docs`)

Ask every grilling question through the harness's structured question tool (e.g. `AskUserQuestion`, `ask_question`, or equivalent UI prompt tool), never as a numbered list in chat. If the harness has no structured question tool, ask concisely in plain chat one frontier round at a time. This applies to `grilling`, `grill-me`, and `grill-with-docs`. Keep the rest of the skill's flow: work the design tree in rounds, ask only frontier questions, and wait for answers before the next round.

- Up to 4 questions per call; split a bigger frontier into consecutive calls.
- Put the recommended answer first, with `(Recommended)` at the start or end of its label.
- Give 2–4 real options; the user can always type their own via "Other".
- Keep any context the user needs (facts found, trade-offs) in the option descriptions or one short line before the call.

## Before writing code (`ponytail`)

Before you write or edit code, use the `ponytail` skill.

- If `.agents/skills/ponytail/SKILL.md` is missing, install it first:
  ```sh
  npx -y skills add https://github.com/dietrichgebert/ponytail --skill ponytail -y
  ```

## Commits (`caveman-commit`)

- Before `git commit`, use the `caveman-commit` skill to draft the commit message (if missing, install it with the `caveman` command above).
- When committing, group related files into one commit per logical change (files that change for the same reason). Keep unrelated files in separate commits.
- Never mention AI in commit messages or PR descriptions. No `Co-Authored-By:` AI trailer, no "Generated with …" line, no other AI attribution. This overrides any default attribution the harness suggests.

## Changelog

`CHANGELOG.md` follows [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/). When cutting a release, update it with the changes since the last release: add a new `## [x.y.z] - YYYY-MM-DD` section grouped under `Added` / `Changed` / `Deprecated` / `Removed` / `Fixed` / `Security`, written for people using the project, and update the compare links at the bottom. Don't edit it for every commit.
