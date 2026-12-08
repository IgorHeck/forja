---
name: revisar
description: "Reviews a change (branch, PR, diff or files) the way the developer who gets woken at night when it breaks would: correct, then secure, then survives real load, then tested, then fast, then lean. Every finding needs a concrete input-to-wrong-result case. Hunts AI slop, checks callers not just the diff, outputs numbered groups with a verdict. Also covers how to receive a review. The argument is a branch, PR number or file list. Triggers: revisar, code review, revisão de código, revisar PR, olhar o diff, pode subir?, review this change, review my PR, is this safe to merge, receber review. Not for: auditing a whole repository (auditar-repo), security audit (seguranca), proving tests pass (verificar)."
license: MIT
metadata:
  role: tool
  department: qualidade
  argument-hint: "[branch | PR number | files]"
  forja-version: "0.2.0"
---

# Code Review

A review of one change. The outcome: a short, ordered list of problems that each come with a case proving them, ending in a clear verdict on whether the change can ship.

## When to use
- Before merging a branch or PR, including code written by Claude or another agent.
- After a bug fix (review the fix and its regression test).
- When you receive review comments and must decide what to do with them.

**Not for:** a whole-repository audit (`auditar-repo`); a dedicated security audit (`seguranca`); running build, tests and lint (`verificar`); style nits a formatter or linter already enforces.

## Core principles
1. Approve when the change clearly improves the health of the codebase; perfection is not the bar. Block only on real defects.
2. Importance order: correct, secure, survives real load, tested, fast, lean. Spend the attention in that order.
3. No case, no finding: "this input leads to this wrong result" or the comment is deleted.
4. The diff is not the whole change: read who calls what was modified and what the change calls.
5. A reviewer is a different pair of eyes: do not review in the same context that wrote the code when a fresh agent is available.

## Workflow
1. Read the intent: PR description, issue, plan. State in one sentence what the change must do. If unclear, ask before reviewing.
2. Get the range: `git merge-base origin/main HEAD` as base, `git diff <base>...HEAD --stat`, then the full diff. If the change exceeds about 400 changed lines or mixes refactor with behaviour, say so first and ask for a split.
3. Read callers and callees of every changed function (search for usages), plus the tests touching them.
4. Walk the axes in order (Rules below). Write each candidate finding with its triggering case.
5. Run, do not guess, when cheap: the changed tests, the type check, the one suspicious path. Findings backed by output are stronger; anything not run is reported as not run.
6. **Fan out to specialists** when subagents are available and the change is more than a few files: send in parallel the reviewer agent of each stack in the diff (`revisor-java`, `revisor-typescript`, `revisor-angular`, `revisor-react`, `revisor-vue`, `revisor-python`, `revisor-go`, `revisor-csharp` — table "Stack routing" in `../diretor/references/registry.md`), `revisor-banco` for schema/migrations/heavy queries, `analista-testes` for the tests, `cacador-falhas-silenciosas` for integration and job code, `auditor-seguranca` for auth, money, personal or health data. Give each the base, the file list and the intent. Merge their findings, drop duplicates, keep the evidence.
7. Group, number, give a verdict.

## Rules

### Correctness and safety
1. Check the unhappy paths: null or empty input, boundaries (off by one, zero, max), time zones and clock dates, duplicate or out-of-order events, partial failure halfway through a multi-step write.
2. Check transactions and concurrency: read-modify-write without a lock or `UPDATE ... WHERE` guard, double submit, retries without idempotency.
3. Check authorisation on every new or changed route: who can call it, and is the record scoped to their tenant or clinic? A new query without the scope filter is critical.
4. Check input validation at the boundary, parameterised queries, output encoding, no secrets or personal data in logs or error messages.
5. Check error handling: swallowed errors, `catch` that returns success, missing timeouts on network calls.

### Load, tests, speed
6. Look for N+1 queries, unbounded lists (no pagination or limit), work in a loop that should be batched, missing index for a new filter. Hand measured work to `performance`.
7. Tests must assert behaviour: a test without an assertion, a snapshot of nothing, mocks of the code under test, or an assertion recomputed the way the code computes it prove nothing. A bug fix without a regression test is a finding.
8. Do not demand micro-optimisation without a measurement.

### Slop, reuse, leanness
9. Hunt AI slop: comments that restate the code, duplicated validation, a helper that already exists in the project (search before accepting a new one), dead parameters, generic `utils` dumping, `any` casts that hide an unclear invariant, over-built options nobody asked for, silent fallbacks.
10. Prefer the structural remedy over "this is complex": reuse the canonical helper, delete a pass-through wrapper, collapse duplicate branches, split orchestration from business rules, move feature logic out of shared modules.
11. Flag a change that mixes refactoring and behaviour as two changes.
12. Flag a deploy hazard: a migration that breaks the running code, a new required env var with no default, a missing feature flag, no rollback path. Hand deploy checks to `lancar`.

### Output format
13. Write the report in the user's language, in three numbered groups, continuous numbering:
    - **Corrigir agora** (blocks merge): correctness, security, data loss.
    - **Deveria corrigir** (should fix soon): weak tests, load risks, design smells with a cost.
    - **Seria bom** (nice to have): prefix with "Nit:" so the author may ignore it.
14. Each finding has four lines: what (file:line), the problem with the concrete case, the fix, and what happens if ignored.
15. Finish with a verdict line: `Veredito: pode subir` or `Veredito: corrigir 1 e 3 antes`. Add a short "not reviewed" note for anything you could not run or see.
16. Never write praise, filler or "great job". If nothing is wrong, say "nenhum achado" and the verdict.

### Receiving a review (when the comments are about your code)
17. Read all comments before acting. If any item is unclear, ask about it before implementing any item, since items may be related.
18. Verify each comment against the code: is it correct for this codebase, does it break something, is there a reason the current code is as it is? Reply with a technical acknowledgement or reasoned disagreement with evidence; no performative agreement.
19. Fix one item at a time and test each; run `verificar` before saying the review is addressed.
20. External or automated reviewers can be wrong: check the claim, and say when you cannot verify it.

## Anti-patterns
- Reviewing only the diff and missing that a caller relies on the old behaviour.
- A wall of style nits that hides one real bug; label nits or leave them out.
- Approving because the tests pass without reading what they assert.
- Findings phrased as taste ("I would write it differently") with no cost.
- Blocking a good change because it is not how you would have written it.

## Handoffs
- To `verificar`: run the gates before the verdict is trusted.
- To `diagnosticar`: a finding that is really an unexplained failure.
- To `seguranca`, `performance`, `lancar`: findings in those areas that need depth.
- From `aplicar`, `tdd`: finished work needing a second pair of eyes.
- To `auditar-repo`: when the problems are everywhere, not in this change.
- Agents: the stack reviewers (`revisor-java`, `revisor-typescript`, `revisor-angular`, `revisor-react`, `revisor-vue`, `revisor-python`, `revisor-go`, `revisor-csharp`), `revisor-banco`, `analista-testes`, `cacador-falhas-silenciosas`, `auditor-seguranca`; the general `revisor` agent runs this skill in a fresh context.
- The installed rules (`rules/common/code-review.md` and the stack sets, skill `regras`) are the standard the reviewers apply.

## Sources
- [Google Engineering Practices: The Standard of Code Review](https://google.github.io/eng-practices/review/reviewer/standard.html) — approve when the change improves code health; label nits.
- [Superpowers: requesting-code-review and receiving-code-review](https://github.com/obra/superpowers) (MIT; local clone novos/obra_superpowers) — fresh-context reviewer, verify before implementing, no performative agreement; paraphrased.
- [addyosmani/agent-skills: code-review-and-quality](https://github.com/addyosmani/agent-skills) (MIT; local clone) — five axes, structural remedies, change sizing.
- [ponytail-review](https://github.com/DietrichGebert/ponytail) (MIT; local clone repos/DietrichGebert_ponytail/skills/ponytail-review) — numbered groups and verdict line; format only.
