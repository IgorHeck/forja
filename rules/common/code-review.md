# Code review (all languages)

Always loaded. Skill: `revisar`; which agent reviews which stack is in the `diretor` registry.

- Review after non-trivial changes and before merging, including code written by Claude or subagents; security first when auth, input, queries, files, external calls, money or personal data change.
- Order: correct → secure → survives load (N+1, unbounded lists, indexes, timeouts) → tested → fast → lean.
- Severity: critical (security hole, data loss, wrong money — blocks), high (fix before merge), medium (schedule), low ("Nit:").
- Every finding has `file:line` and a concrete case (input → wrong result); no case, no finding.
- Size the review to the spending level: one reviewer by default; per-stack reviewers in parallel only at `alto`, above ~200 changed lines or in sensitive areas.
