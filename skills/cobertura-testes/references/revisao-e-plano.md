# Test coverage and mutation testing — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Coverage runs in CI with the same command as locally | CI workflow | medium |
| 2 | Gate on changed code exists | CI config / tool settings | medium |
| 3 | Critical modules have branch coverage ≥ target | report | high |
| 4 | Exclusions justified, no inline ignores to pass | config + grep `istanbul ignore`, `@Generated` misuse | medium |
| 5 | No assertion-free tests | grep tests without `expect`/`assert` | high |
| 6 | Mutation testing on money/permission code | presence of PIT/Stryker/mutmut config | medium |
| 7 | Thresholds never lowered | git history of coverage config | medium |
| 8 | Reports published for reviewers (PR comment/artifact) | CI | low |

## Plan: what this department delivers
- **Foundation:** coverage tool per stack configured, CI publishing reports, diff-coverage gate.
- **MVP:** floors for critical modules; first mutation run on the payment/permission module.
- **Growth:** scheduled mutation runs, coverage trend per module, flaky/slow test dashboard.
- **Decisions for the user:** gate numbers, which modules count as critical, whether mutation testing blocks releases.
- **Depends on:** `tdd` and `testes-integracao` (tests to measure), `github` (CI), stack skills.
