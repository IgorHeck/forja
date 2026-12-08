---
name: aprender
description: Compounding knowledge. After solving a non-trivial problem, record it as a short, searchable solution doc in docs/solucoes/<area>/<slug>.md (problem, symptoms, root cause, fix, detection, commits), propose a CLAUDE.md or skill line when it is a rule, search existing solutions before new work, deduplicate, and periodically prune stale entries. Use after fixing a hard bug, an incident, a surprising integration behaviour, or when the user says the same correction twice. Triggers - "registrar o que aprendi", "documentar a solução", "já resolvemos isso antes?", "compound", "lições aprendidas", "post-mortem curto", "atualizar CLAUDE.md", "record this fix", "have we seen this before". Not for - milestone retrospectives (retrospectiva), progress tracking (progresso-marcos).
license: MIT
metadata:
  department: processo
  argument-hint: "[review|plan] <problem solved, area, or 'refresh'>"
  forja-version: "0.1.0"
---

# Aprender (compounding knowledge)

This department makes every solved problem cheaper the next time. It guarantees that non-trivial fixes end up as short, findable documents in `docs/solucoes/`, that real rules graduate into `CLAUDE.md` or a skill, and that the collection stays small, deduplicated and true.

## When to use
- A bug took more than ~1 hour, had a non-obvious root cause, or came back after a first fix.
- An incident, a surprising third-party behaviour, a migration trap, a flaky test cause.
- The user corrects the agent for the second time on the same thing.
- Before starting new work in an area: search first (step 1 of the workflow).
- Periodically (every ~3 months or ~20 entries): refresh.

**Not for:** milestone or incident retrospectives with the team (`retrospectiva`), tracking status and next actions (`progresso-marcos`), architecture decision records of design choices (`arquitetura` skills).

## Modes
- **build** — searches existing solutions, then writes or updates one solution doc, proposes CLAUDE.md/skill lines, and runs refreshes
- **review** — audits the knowledge base of an existing repo (does `docs/solucoes/` exist, is it searchable, deduplicated, current); output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of knowledge capture for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Capture while it is fresh.** The cause and the dead ends are forgotten within days; write the entry in the same session as the fix.
2. **Findable beats complete.** An entry nobody retrieves is waste. Frontmatter, one clear title and exact error strings matter more than prose.
3. **Short and deduplicated.** One problem, one file, 30–80 lines. Update an existing entry instead of adding a near-copy.
4. **Rules go where they are read.** A lesson that is a rule belongs in CLAUDE.md or a skill, which load every session; a story stays in `docs/solucoes/`.
5. **Verify the learning.** Ask whether a test, lint rule or check would now catch the problem automatically; if yes, add it and link it.
6. **Delete what is stale.** A wrong old solution is worse than none.

The loop (plan, work, review, compound) and the four parts of the compound step (capture, make findable, update the system, verify) come from Every's compound engineering guide.

## Workflow (build)
1. **Search before working.** Run `grep -ril "<error string or keyword>" docs/solucoes/` and list `docs/solucoes/<area>/`. Result: either a matching entry (read and apply it) or "no prior art".
2. **Decide if it is worth recording** with rule 1.1. Result: record / skip, with one-line reason.
3. **Gather facts** from `git log`, the diff and the session: symptoms (exact messages), what was tried, the root cause, the fix commit SHAs. Result: no claim without a source.
4. **Check duplicates.** If an entry covers the same root cause, update it (add a symptom, a link, a date) instead of creating a file.
5. **Write the entry** with the template in Rules 2.x at `docs/solucoes/<area>/<slug>.md`. Result: file exists, frontmatter valid.
6. **Classify the lesson.** Is it a rule ("always/never X in this repo")? Draft the exact line for CLAUDE.md or the skill, show it to the user, and add it only after confirmation.
7. **Add prevention.** If a test, lint rule, CI check or type can catch it, create it (or open an issue) and link it in the entry.
8. **Report** what was recorded, what was proposed, and what was skipped.

### Refresh (periodic)
1. List entries with `last_verified` older than 6 months or referencing removed files, versions or services.
2. For each: still true (bump `last_verified`), partly true (edit), or obsolete (delete via `git rm`; history keeps it).
3. Merge duplicates; fix `related` links; propose removal of CLAUDE.md lines that no longer apply.
4. Show the deletion list to the user before removing anything.

## Rules

### 1. What to record
1. Record a problem when any of these is true: more than 1 hour to diagnose, root cause not obvious from the error, same class of bug seen twice, production impact, or external behaviour that contradicts the docs.
2. Never record trivia (typos, one-line fixes with an obvious cause, anything already covered by the library docs).
3. Never record secrets, tokens, real patient or customer data; replace with placeholders. For clinical systems, even example payloads must be synthetic.
4. Record the root cause, not only the fix; a fix without a cause cannot be generalised.

### 2. Entry format
1. Path: `docs/solucoes/<area>/<slug>.md`; `<area>` is a stable noun (`banco`, `auth`, `ci`, `integracoes`, `frontend`, `infra`); `<slug>` is kebab-case, 3–6 words, describing the symptom (`prisma-migrate-timeout-em-view`).
2. Use this skeleton:

```markdown
---
title: <symptom in one line>
area: <area>
tags: [<tech>, <error-code>, ...]
status: active | superseded | obsolete
created: YYYY-MM-DD
last_verified: YYYY-MM-DD
related: [docs/solucoes/<area>/<other>.md]
commits: [<sha>, <sha>]
---
## Problem
<what was being done and what was expected, 1–3 lines>
## Symptoms
- <exact error text, log line, behaviour>
## Root cause
<the actual cause, 1–5 lines>
## Fix
<what changed and why it works; code only if short>
## How to detect next time
<a command, query, test or signal; link to the test/lint added>
## Rule (optional)
<the one-line rule proposed for CLAUDE.md or a skill, and whether it was adopted>
```

3. Keep each entry under 80 lines; link to the commit or PR for the full diff instead of pasting it.
4. Put exact error strings in Symptoms so `grep` finds them.
5. Link the fix with commit SHAs (`git log --oneline -n 5`) and PR numbers; never write "see the code" without a path.

### 3. Searching
1. Search before starting work in an area: `grep -rli` by error text, then by tag, then list the area folder.
2. When an entry applies, say so to the user ("applying docs/solucoes/banco/x.md") and follow it, but verify it still matches the current versions.
3. If an applied entry was wrong or outdated, fix it in the same session.

### 4. Promoting to CLAUDE.md or a skill
1. Promote only rules that are short, imperative, checkable and likely to recur (for example "run `pnpm db:generate` after editing schema.prisma").
2. Keep CLAUDE.md small: one line per rule, grouped by topic, each pointing to its solution file when more context exists.
3. Never edit CLAUDE.md, a skill or a hook silently; show the exact diff and wait for confirmation.
4. Do not promote one-off facts, opinions, or anything that a linter or test already enforces.
5. When a lesson needs a procedure of several steps, propose a skill or script instead of a long CLAUDE.md paragraph.

### 5. Hygiene
1. One root cause, one file. Mark replaced entries `status: superseded` and link the successor, or delete.
2. Review `last_verified` every 6 months; entries tied to a library version must name the version in `tags`.
3. Cap: if an area passes ~30 entries, split by sub-area or consolidate into a guide.
4. Commit entries together with the fix when possible (same PR), so review covers them.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | A `docs/solucoes/` folder (or equivalent) exists | `ls docs/solucoes` | medium |
| 2 | Entries have valid frontmatter (title, area, tags, dates) | `grep -L "^last_verified" docs/solucoes/**/*.md` | low |
| 3 | Entries contain exact error strings in Symptoms | read 5 entries | low |
| 4 | No secrets or real personal data in entries | `grep -riE "(password|token|secret|cpf)" docs/solucoes` and read hits | critical |
| 5 | No entry above ~120 lines or pasted diffs | `wc -l docs/solucoes/**/*.md` | low |
| 6 | Duplicates: two entries with the same root cause | compare titles/tags per area | low |
| 7 | Entries older than 6 months without `last_verified` bump | compare dates | medium |
| 8 | Entries reference files, versions or services that no longer exist | grep paths in repo | medium |
| 9 | Recent incident-fix commits (`git log --grep=fix`) have a matching entry | spot-check last 10 fixes | medium |
| 10 | CLAUDE.md exists and is under ~200 lines | `wc -l CLAUDE.md` | medium |
| 11 | CLAUDE.md rules are imperative, checkable, not duplicated by lint | read it | low |
| 12 | CLAUDE.md has no stale rule (references removed tooling) | grep each tool/path | medium |
| 13 | Entries link commits or PRs | check `commits:` | low |
| 14 | Prevention exists for repeated bug classes (test, lint, CI) | search tests named in entries | medium |
| 15 | Repeated "root cause" categories across entries without a guardrail | group by tags | high |
| 16 | Search step is documented for agents (CLAUDE.md mentions `docs/solucoes/`) | grep CLAUDE.md | low |

## Plan: what this department delivers
- **foundation:** create `docs/solucoes/` with a README holding the template and the search command; add a CLAUDE.md line telling agents to search it first and to propose entries after non-trivial fixes.
- **mvp:** record the first entries as they happen; add a "compound" checklist item to the PR template ("non-trivial fix? entry added or skipped with reason").
- **growth:** quarterly refresh; promote recurring lessons into skills; track count of entries per area to spot weak spots.
- **Decisions for the user:** folder name (`docs/solucoes` recommended, consistent with the Portuguese catalogue) and whether entries are written automatically at the end of a fix session (recommended: propose, user confirms).
- **Dependencies:** `retrospectiva` (feeds repeated causes), `progresso-marcos` (decision log), `qualidade` skills (tests that implement prevention), `diretor`.

## Anti-patterns
- Long narrative post-mortems nobody reads; write the 6-section entry instead.
- Recording after weeks; the dead ends are gone. Write it in the fix session.
- Appending every lesson to CLAUDE.md until it is ignored; promote only rules.
- Never deleting; stale entries mislead agents. Refresh.
- Entries without exact error text; they cannot be found.

## Handoffs
- `retrospectiva`: receives recurring causes as evidence; sends back process actions.
- `progresso-marcos`: decisions made while fixing go to its decision log.
- `resolver-feedback-pr`: recurring review feedback is a candidate rule.
- `diretor`: consumes the Review Report and Plan.

## Sources
- [Compound Engineering guide (Every)](https://every.to/guides/compound-engineering) — the plan/work/review/compound loop, the four parts of the compound step, docs/solutions and CLAUDE.md as destinations.
- [Claude Code memory and CLAUDE.md docs](https://code.claude.com/docs/en/memory) — CLAUDE.md is loaded at the start of each session, so it is the place for rules that must always apply.
- [ce-compound skill (Every compound-engineering-plugin)](https://github.com/EveryInc/compound-engineering-plugin/tree/main/skills/ce-compound) — capture vs refresh jobs; store each lesson in its cheapest durable form (a test or lint rule first, then a coding standard, then a repo learning).
- [continuous-learning-v2 skill (ECC)](https://github.com/affaan-m/ECC/tree/main/skills/continuous-learning-v2) — small learned rules kept per project, promoted to global only when they repeat across projects.
