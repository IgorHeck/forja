# Hunting method (audit phase 2)

> Adapted in my own words from cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Simplified for Claude Code.

Goal: find source-grounded invariant failures and the smallest fix, without widening harm beyond the boundary result. Source review plus bounded local checks with dummy data only.

## Assigning work
- Take rows of the coverage table in priority order: (1) unauthenticated or lowest-trust entry surfaces before authenticated ones; (2) boundaries guarding the most valuable resources (credentials, cross-tenant data, code execution, release authority); (3) prior gaps and changed source before re-passes of unchanged source; (4) classes that tend to yield confirmed findings for this kind of target.
- One hunter (or one pass) can own closely related rows in one subsystem, never unrelated boundaries. A row the budget cannot reach is marked `deferred` with the reason, not silently dropped.
- Give each hunter: the architecture summary, its rows, the exact text of the chosen attack-class blocks and each chosen reference file's discipline, classes, universal moves and validation rules (not just their names), the list of classes deliberately excluded with reasons, known confirmed items to skip, and a required result shape.

## Method
1. **Read the code at depth.** Follow each assigned input through parsing, identity, authorization, normalization, state, derived copies and the final sink. Read sibling, legacy, batch, retry, cancellation, migration and error paths that produce the same effect. Compare sibling controls for equivalence, not only presence; compare what one component guarantees with what the next assumes.
2. **Work from a concrete invariant.** (a) Name the lower-trust principal and its starting capability. (b) Name the accepted value, action, transition or resource selector. (c) Find the control that should reject, bind, isolate, limit or revoke it. (d) Trace the path after that decision. (e) Stop at the smallest affected dummy record, wrong return value or observable shared-resource effect. (f) State the source-level change and a regression test.
3. **Depth bound.** Trace only paths that reach the assigned boundary or whose guarantees it depends on. Stop a line of inquiry as soon as the invariant is settled either way and record the outcome (covered, candidate, blocked, or "uncovered" for a different boundary found on the way).
4. **Test sad paths and disagreements** where the interface accepts them: absent, empty, zero, negative, maximum, over-limit, duplicate, mixed encoding, stale, revoked, reordered, concurrent, partially migrated, failed dependency, rollback. Compare canonicalization and units at each parser or policy handoff. For multi-step issues treat each output as a prerequisite; if one is not established, record a blocker.
5. **Variants.** When a high or critical candidate shows a reusable root cause, look for lexical, structural and logical variants inside the assigned rows. Consolidate one root cause; establish each variant's conditions and impact separately. A variant outside your rows is returned as uncovered.

## Candidate gate
1. A candidate needs a complete repository-relative source trace and evidence for the root cause, including the strongest visible control.
2. A proposed confirmed finding needs a bounded observed result, meaningful impact across a stated boundary, complete conditions and no visible preventing layer.
3. Do not escalate a crash into code execution, ordinary work into shared availability, or a same-principal action into privilege gain.
4. If a required fact is not visible or locally observable, mark `needs_validation`, name the exact blockers, give no severity and do not speculate about completion.
5. A missing best practice with no affected principal or resource is excluded or a hardening note. A candidate disproved by source is not `needs_validation`.
6. Use one stable fingerprint per source-derived root cause across all states (no line numbers, wave, agent, severity or verdict in it).
7. Return an empty list when nothing survives the gate.

## Local validation boundaries
Local execution confirms; it does not expand impact.
- **Allowed** (only where an OS sandbox with no network, empty environment, read-only source, scratch-only writes and low resource limits exists): offline builds with dependencies already present, isolated loopback processes with dummy state, unit and integration tests, small fixtures, sanitizers, bounded fuzz or regression runs, deterministic concurrency checks, local browser or emulator tests with dummy accounts, rendered manifests and policy evaluation with dummy identities, mocked external and paid calls.
- **Not allowed:** live or deployed traffic; services not started for this check; installing dependencies from the network; real accounts, credentials or production data; shared queues, cloud resources, runners, registries, signing or release services; publishing; stress or cost generation; any work after the minimum boundary result.
- Treat everything written to scratch by target code as untrusted. If the sandbox cannot be enforced, do not run target code; record the missing capability as the `needs_validation` blocker.

## Result shape for each candidate
- fingerprint, title, verdict proposal (`confirmed` or `needs_validation`), affected boundary
- trace: entry point, propagation steps, sink, each with `path:line`
- evidence: the strongest control found and why it does not stop the path
- for confirmed: intended behavior, conditions, how it was reproduced locally (command or test, input, observed output), impact, likelihood, confidence, smallest fix
- for needs_validation: the claimed root cause, the exact blockers, a safe local plan and or a safe owner-observed deployment check

## Coverage critic (after each wave)
A fresh reader that did not hunt checks the coverage table and the candidates and returns: missing rows (surface, boundary, subsystem, class, starting paths, source-backed reason), rows that did not close and should be reassigned, prior leads resolved, and a stop signal. It looks for unmapped entry points, unchecked parallel paths, missing lifecycle modes, selected classes with no row, unjustified exclusions, rows closed without paths or checks, and prior needs-validation or changed-source gaps no row addresses. It proposes coverage, not findings. Run another wave only while the critic still accepts new rows or reassignments and the budget allows; the quick profile runs one wave and one critic and defers the rest.
