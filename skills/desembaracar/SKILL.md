---
name: desembaracar
description: "Safely refactors a messy, AI-generated or vibe-coded repository across several sessions in six gated phases (triage, audit, safety net, refactor, hardening, handover) without breaking what works. Never rewrites from scratch. Needs a clean git tree, a refactor/ branch, a baseline tag and the user's confirmation; commits stay under 500 changed lines; tests are green before and after each change; state lives in .untangler/. The argument is optional (a path or focus area). Triggers: desembaracar, bagunça, código bagunçado, vibe coded, código gerado por IA, refatorar sem quebrar, medo de mexer, devo reescrever do zero, untangle, messy codebase, tangled code, clean up my project, refactor safely. Not for: one-off bug (diagnosticar), reviewing a PR (revisar), read-only report on the repo (auditar-repo)."
license: MIT
metadata:
  role: tool
  department: qualidade
  argument-hint: "[optional: path or focus area]"
  forja-version: "0.1.0"
---

# Untangle a Messy Codebase

A stateful, gated refactoring workflow. The outcome: the app does exactly what it did before, and is safe to keep building on, delivered as small reversible commits with a recorded state so any session can resume.

## When to use
- A working app built fast (by hand or with AI tools) that nobody dares touch: duplicated logic, giant files, mixed layers, dead code.
- The question "should I rewrite this from scratch?" (the answer starts here and is almost always no).
- Onboarding a developer to code with no structure.
- The work spans several sessions and must be resumable.

**Not for:** a single bug (`diagnosticar`); reviewing one change (`revisar`); a read-only report with no changes (`auditar-repo`, which is the audit phase alone); adding features (`aplicar`); framework swaps or performance tuning (separate plans, `performance`). Do not touch Betha/BFC code: the separate `betha` plugin owns it.

## Core principles
1. Preserve behaviour. Everything that works today works after every commit.
2. Never rewrite from scratch. Change the structure in small steps behind tests, or replace one piece at a time (strangler fig).
3. Safety net before surgery: no refactor of code whose behaviour is not pinned by a test or a documented check.
4. State on disk, not in memory: the work is picked up and dropped over days.
5. Stop when the code is safe to build on. Beauty is not the goal; do not gold-plate.
6. The mess is the price of speed, not a failure; be direct and kind.

## Workflow
Start every session by reading `.untangler/state.json` and `.untangler/STATE.md` if they exist, summarise the phase and next action to the user, and continue from there. Do not restart.

1. **Phase 0 Triage.** Pre-flight (rule 1), read the README, manifests and entry points, detect the stack, run the existing tests and record pass/fail, write the run command to `.untangler/RUNNING.md`, capture baseline metrics (lines, files, dependencies, tests). Gate: app runs locally, tests run (red is acceptable but recorded), baseline saved.
2. **Phase 1 Audit (no code changes).** Produce `REFACTOR_AUDIT.md` and `.untangler/audit.json`: app summary, entry points (routes, jobs, webhooks, CLI), module map with lines and mixed concerns, hotspots (files over 500 lines, high churn from `git log --stat`), duplication, boundary violations, dead-code candidates, dependency issues, risk register, and a Top 5 list of what will be fixed. Gate: the user signs off the Top 5 and `git diff` is empty.
3. **Phase 2 Safety net.** For each Top 5 item list the behaviours that must not change and pin them with the highest practical layer: e2e, integration (API), unit, snapshot, smoke script, manual checklist last. Gate: all pass on the untouched code and at least one was broken on purpose and seen red.
4. **Phase 3 Refactor.** One issue at a time, using the ritual (rule 6). New problems found go to `.untangler/deferred.md`, never fixed on the spot. Gate: Top 5 done, tests green, app runs, clean focused commit history, the user walked one critical flow.
5. **Phase 4 Hardening.** Lock the gains in: `ARCHITECTURE.md` (module layout and rules), lint rules enforcing boundaries (for example `eslint-plugin-boundaries` or `import/no-restricted-paths` in TypeScript), pre-commit hooks, contribution conventions, guard rails in the project's `CLAUDE.md`, CI that runs the safety-net tests on every PR. Gate: CI fails when a boundary is violated.
6. **Phase 5 Handover.** `.untangler/HANDOVER.md`: what was audited, fixed (commit links), deferred, guard rails now active, suggested cadence, next three priorities; tag the finish; leave the branch for the user to merge. Gate: the user read it.
7. **End of every session.** Update state, commit it, tell the user the phase, progress and the first action next time.

## Rules

### Start and safety
1. Pre-flight, all must be true before Phase 0 work: clean git tree, working on a branch named `refactor/<topic>-<date>`, a baseline tag (`pre-refactor-baseline`), the app can run locally, and the user said yes to a multi-session gated process. Show the exact `git checkout -b` and `git tag` commands before running them (see `git-seguro`).
2. Never run destructive commands (`reset --hard`, `clean -f`, force-push, branch deletion) without the confirmation required by `git-seguro`. Never touch production data or services.
3. Do not work from a dirty tree: unrelated uncommitted changes make rollback impossible.

### Gates and overrides
4. A failed gate stops the workflow: show which condition failed and what is missing. Gates are strong pushes, not hard locks: the user may skip one only by writing exactly `Entendo o risco, pular portão`. No paraphrase counts. Log the override (time, phase, gate) in `.untangler/overrides.log` and add a warning block to `STATE.md`.
5. Do not skip or invent phases, and do not proceed to the next one without the previous gate.

### Refactoring
6. The ritual for every code change: state the change in one sentence (if you cannot, split it); run all tests and confirm green; make the smallest change toward the goal; run all tests, and revert and shrink if red; commit as `refactor(scope): one sentence`; update the audit state.
7. Commits: at most 500 changed lines (aim for 200), one logical change, no "wip". Never mix refactoring and behaviour change.
8. Forbidden inside Phase 3: framework swaps, library replacements (unless that is a Top 5 item), performance optimisation, new features, project-wide type tightening, renames for taste. They become their own plans.
9. Untested code that must change: first add a characterisation test at a seam (extract a function, inject a dependency, wrap behind an interface), then refactor behind it.
10. Replacing a whole subsystem: strangler fig. Build the new module beside the old, route one call site, verify, repeat, delete the old module when it has no callers.
11. Dead code: verify before deleting (search for dynamic imports and string references, check `git blame`); delete in its own commit.
12. Duplication: pick one canonical home, move callers one by one, delete the copies last.
13. After each phase run `verificar` and read the real output; do not report green from memory.

### State
14. Keep `.untangler/` with `state.json` (phase, progress, baseline), `audit.json` (issues with `id`, `title`, `severity`, `files`, `status`, `safety_net`), `STATE.md` (human mirror), `RUNNING.md`, `deferred.md`, `overrides.log`, `HANDOVER.md`. Commit it.
15. The audit output follows the structure in Phase 1; severity words follow the shared scale (critical, high, medium, low) of `../diretor/references/contract.md`.

### Tone
16. Be direct and specific; no buzzwords; celebrate finished phases in one line; remind the user why the override phrase exists if they push to skip.

## Anti-patterns
- "Let us rewrite it cleanly": the rewrite loses years of silent bug fixes and behaviour nobody documented.
- Refactoring first and writing tests later.
- "While I am in here..." fixes inside a refactor commit.
- A 3,000-line commit titled "cleanup".
- Introducing a new framework or architecture as the refactor.
- Deleting "unused" code that is called by name from config or a string.
- Doing everything in one session with no recorded state.

## Handoffs
- To `auditar-repo`: if the user only wants the report (Phase 1 without the rest).
- To `tdd`: characterisation tests and new behaviour.
- To `git-seguro`: branch, tag and commit rules.
- To `verificar`: after every phase.
- To `revisar`: review of each refactor commit batch.
- To `diagnosticar`: a behaviour change discovered during the refactor.
- To `performance`, `seguranca`: items found but out of scope; they become their own work.

## Sources
- [Mrsavage92/codebase-untangler](https://github.com/Mrsavage92/codebase-untangler) (MIT; local clone repos/Mrsavage92_codebase-untangler) — the six-phase state machine, gates, override phrase, refactor ritual, audit template and patterns (strangler fig, introduce seam); adapted and paraphrased, override phrase translated.
- [Superpowers: executing-plans and finishing-a-development-branch](https://github.com/obra/superpowers) (MIT; local clone) — verify-before-continue and branch finishing.
- [Strangler Fig pattern (Martin Fowler)](https://martinfowler.com/bliki/StranglerFigApplication.html) — incremental replacement (page not fetched in this session; open question: confirm wording).
- [Martin Fowler: Test Pyramid](https://martinfowler.com/bliki/TestPyramid.html) — prefer many fast low-level tests, fewer broad ones; applied to the safety-net hierarchy.
