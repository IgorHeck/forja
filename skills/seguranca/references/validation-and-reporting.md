# Validation and reporting (audit phases 3 to 6)

> Adapted in my own words from cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Simplified for Claude Code; upstream's JSON schema and validator scripts are not reproduced here (see its repository if you want them).

## Phase 3: independent validation
Every candidate proposed as `confirmed` or `needs_validation` goes to a fresh reader that did not find it (a separate subagent when available). Instruction to that reader: "You did not write this candidate. Try to refute it from the repository and bounded local evidence." It does the following.
1. Check every trace entry and evidence reference: file, line, scope, description. The first step must be a real lower-trust entry point and the last the claimed sink or effect.
2. Rebuild the strongest visible controls on the path (validation, identity, authorization, normalization, lifecycle, framework defaults, containment).
3. For a proposed confirmed finding, reproduce the minimum observed result independently when possible; verify inputs, interface shape, conditions and the affected dummy resource; do not infer a stronger result.
4. Check that likelihood, impact, confidence and the proposed fix match only what the evidence shows.
5. For a proposed needs-validation item, decide whether the blocker is really outside source and local observation. If source refutes it, reject it. If the missing fact is decisive, keep it and make the local and owner-observed plans exact and non-destructive.
6. Keep the same fingerprint for the same root cause.

Verdicts:
- `confirmed`: complete path and a bounded observed result; may be promoted from needs-validation only after independent confirmation.
- `needs_validation`: a specific boundary hypothesis blocked by a named fact; never a parking place for a vague idea; no severity.
- `rejected`: source, local behavior, a visible control, absent impact or an impossible prerequisite refutes it. Keep it (with the reason) so later runs do not repeat the claim without new evidence.

## Phase 4: structured records
Write one record per fingerprint, sorted by fingerprint.
- **confirmed:** fingerprint, title, description, source paths, root cause, intended behavior, conditions, how to reproduce (in the target's native interface: HTTP call, function call, CLI, file fixture, browser action, rendered policy), remediation, likelihood, impact, overall severity, confidence. Overall severity cannot exceed demonstrated impact.
- **needs_validation:** fingerprint, title, source paths, claimed root cause, trace, evidence, blockers, and at least one plan: a bounded local check and or an owner-observed deployment check. No severity, no remediation claims.
- **rejected:** fingerprint, claimed root cause, trace, evidence, reason.
Keep fields of different verdicts apart; do not carry hunter-only wrapper fields.

## Severity calibration
- **critical:** an unauthenticated actor gets code execution, full data-store access or takeover of arbitrary accounts.
- **high:** an actor fully defeats an explicit security control with real consequences: authentication bypass, cross-tenant read or write, stored script execution affecting other users, authenticated code execution, an unauthenticated remote stop of a shared service.
- **medium:** a real boundary violation with limited blast radius, unusual preconditions or a narrow resource set.
- **low:** disclosure of non-secret internals, or an effect needing sustained effort for little gain.
- **informational:** confirmed but minimal; useful mainly as a step in a larger chain.
Discriminator between high and medium: does the demonstrated result fully defeat an explicit control for an action with real consequences, or only weaken it? If you cannot state the concrete damage, the severity is lower than it feels. Map to the forja contract scale: critical and high stay as they are; medium and low likewise; informational goes under "hardening" in the report.

## Phase 5: verify the final records
A second fresh reader verifies each final confirmed and needs-validation record against the source. For confirmed: paths and lines, real entry interface and input shape, conditions and preventing layers, affected resource and impact, severity separation (likelihood, impact, overall no greater than impact), and whether the fix enforces the invariant rather than merely moving trust. For needs-validation: the path is real and supports only the stated claim, every blocker is decisive and not answerable locally, a boundary and possible concrete result are named, and the plan is exact and never sends test traffic to a deployment. Result: verified, or replaced with a corrected record. A replacement that raises a verdict or changes the root cause, impact or severity goes to a third reader that did not hunt, validate or propose it. Verify needs-validation records too: a misleading handoff wastes the owner's time. In a quick run phases 3 and 5 merge, but a confirmed record is never published without independent review.

## Phase 6: reports
Write only after phase 5 passes. Prose never changes a verdict, severity or blocker.
- **REPORT.md:** (1) profile, scope, commit, execution statement ("source and local sandbox only"), what was deferred or out of scope, and a plain statement when the run is partial; (2) a short security posture summary; (3) table of confirmed findings: severity, title, boundary, observed result; (4) each confirmed finding: location, lower-trust principal, bounded reproduction, conditions, result, impact, priority reason, smallest fix; (5) a separate NEEDS VALIDATION table with title, trace, exact blocker, local next step and owner-observed check, no severity; (6) hardening notes and good patterns; (7) coverage summary from the table plus the final critic result.
- **FINDINGS-DETAIL.md:** for each confirmed medium, high or critical finding the full ordered trace, the dummy principal and resource, the exact bounded reproduction, observed output and the invariant proven, conditions, the source-level fix and a regression test.
- **NEEDS-VALIDATION.md:** per unresolved record the trace, evidence, blocker and plans as prioritized leads, not live-test instructions.
Do not describe rejected records as findings. HTTP is one native interface, not the default: a library finding may use a function call, a parser a fixture, a CLI a command. A clean run can have zero confirmed findings; say so and give the coverage limits instead of inventing low findings.

## In forja's report formats
In `review` mode (not the full audit) fold this into the Review Report of the contract: confirmed items become Findings with evidence, risk, action, effort; needs-validation items go under "Not checked" with the exact missing fact; hardening notes go under "What is already good" or the last finding as low. Write all reports in Portuguese for this user, keeping paths and code as they are.
