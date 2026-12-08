# Market research — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | A written market brief or equivalent exists | look in `docs/`, README, wiki for competitors and market sections | medium |
| 2 | Competitors are named, including substitutes (spreadsheet, paper) | read the competitor section; count named alternatives | medium |
| 3 | Claims such as "no competitors" or "market leader" are absent or proven | grep docs and pitch for these phrases | high |
| 4 | Every number has a source and date | scan for figures without a link | medium |
| 5 | Facts, estimates and assumptions are labelled | look for labels or an assumptions list | medium |
| 6 | Market size is bottom-up with a range | find the formula and inputs | medium |
| 7 | TAM is not used as the revenue forecast | check financial or pitch docs | high |
| 8 | Pricing of competitors is recorded with dates and within 6 months | read matrix dates | low |
| 9 | Differentiation is stated and not copyable in a month | read positioning; compare with Tier 1 | medium |
| 10 | The target segment and the payer are identified | read the customer section | high |
| 11 | Jobs and current workaround are recorded from evidence, not invented | check for interview notes or links | medium |
| 12 | Code and roadmap reflect the differentiator (features exist or are scheduled) | map each differentiator to a module, issue or roadmap item | high |
| 13 | A decision followed from the research (segment chosen, features cut, price set) | compare brief with MVP scope and pricing page | medium |
| 14 | The brief was refreshed in the last 6 months | file dates, git log of the doc | low |
| 15 | Regional constraints (LGPD, TISS, NFS-e, regulators) were checked against sources | search for them in the brief | high where regulated |

## Plan: what this department delivers
- **foundation:** research question, alternatives list, jobs for the primary segment, bottom-up sizing with range, assumptions table. Acceptance: a go / narrow / no-go decision is recorded.
- **mvp:** full competitor matrix (Tier 1 in depth), positioning statement, 2–3 price hypotheses with tests, first 5–10 customer conversations summarised.
- **growth:** quarterly matrix refresh, win/loss notes, price experiments results, segment expansion sizing.
- **Decisions the user must make:** primary segment (specialty and size), who pays, price model (per professional vs per clinic), time-box. Recommend the narrowest segment you can reach personally.
- **Dependencies:** receives constraints from the `brasil` and `seguranca-conformidade` departments; provides segment, jobs and risks to `definir-mvp`, `jornadas-usuario`, `priorizar`.
