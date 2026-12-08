# Repository Audit — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | The project installs and runs from the README steps | Follow the README on a clean clone | high |
| 2 | Build, type check and lint pass | Run the project's commands | medium |
| 3 | A test suite exists and passes | Run it; count tests per area | high |
| 4 | No secrets in the tree or the history | Secret scan on the tree and `git log -p` samples | critical |
| 5 | Every route has authentication and an authorisation decision | List routes, read middleware | critical |
| 6 | Queries on tenant-owned data filter by tenant | Grep data access layer | critical |
| 7 | No string-built SQL or unescaped HTML from user input | Grep raw queries and `dangerouslySetInnerHTML` | high |
| 8 | Dependency audit has no high or critical findings | `npm audit --omit=dev` or equivalent | high |
| 9 | Writes that must be atomic use transactions | Read the multi-step write paths | high |
| 10 | List endpoints paginate and queries on filters have indexes | Read handlers and schema | medium |
| 11 | No N+1 patterns in hot paths | Read loops that call the database | medium |
| 12 | Money, scheduling and permission logic has tests | Match modules to tests | high |
| 13 | CI runs on every push | Read workflow files | medium |
| 14 | Dead code and unused dependencies are known | Check imports, unused exports, `depcheck`-style tools | low |
| 15 | No file mixes unrelated concerns past about 500 lines | Largest-files list | low |
| 16 | The debt ledger has triggers for each marker | Ledger count | low |
| 17 | Logs and errors are structured and free of personal data | Read logging calls | high |
| 18 | Backups and a restore path are evidenced | Look for scripts, provider config, docs | high |

## Plan: what this department delivers
- **foundation:** the repository stays auditable from day one: README with run steps, `.env.example`, CI with type check, lint and tests, a rule for shortcut comments (`shortcut: <ceiling>, <trigger>`), boundary lint rules, a `docs/` with ADRs.
- **mvp:** a baseline audit before the first real user, with all critical and high findings closed or accepted in writing.
- **growth:** a repeat audit each quarter or before major launches; the debt ledger reviewed monthly; dependency audit in CI.

Decisions the user usually has to make: how deep to go (whole repository versus the money and patient-data paths), whether to keep a saved report in the repo, and whether to refactor, untangle or rebuild (recommend untangle with `desembaracar` unless the stack itself is unfit). Depends on every other department for the fixes it routes.
