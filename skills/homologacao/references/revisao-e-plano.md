# Customer Acceptance (Homologação) — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Every requirement has at least one acceptance criterion | open traceability matrix; count requirements without criteria | high |
| 2 | Criteria are written in business language, observable and versioned | read 10 random criteria | medium |
| 3 | UAT scripts exist for all must-have journeys, with data, steps, expected results | read script folder | high |
| 4 | Entry and exit criteria are written and were checked before starting | find the checklist and its dates | high |
| 5 | Staging mirrors production (version, config, DB engine, integrations) and differences are listed | compare environment checklist with prod config | high |
| 6 | Staging holds no unprotected real personal data | inspect data source and refresh process | critical |
| 7 | Outbound side effects (mail, SMS, payments, fiscal) are sandboxed | send a test action; check mail trap and integration settings | critical |
| 8 | Environment shows a visible "homologação" marker | open the app | low |
| 9 | Test accounts exist per role; throwaway credentials; removed after sign-off | list users in staging | medium |
| 10 | Build was frozen during the round; fixes carry version tags | read deploy log | medium |
| 11 | Severity definitions were agreed before the round | find the document | high |
| 12 | Every defect has severity, owner, status and retest result | read defect tracker | medium |
| 13 | Defects and change requests are separated | scan the tracker for enhancements marked as bugs | medium |
| 14 | Evidence (screenshots/recordings) exists for executed scripts, named and stored | open evidence folder | medium |
| 15 | Regression scope was defined and run on the final build | find regression report with build version | high |
| 16 | A go/no-go meeting happened and its decision is recorded | find minutes | high |
| 17 | A sign-off record exists, signed by a person with authority, listing accepted open defects | read the document | high |
| 18 | Rollback and support plan were presented before go-live | read go/no-go material | high |
| 19 | Testers are real business users, trained before the round | read attendance list | medium |
| 20 | Evidence retention period is defined | read contract/plan; ask | low |

## Plan: what this department delivers
- **foundation:** agreed severity definitions; traceability matrix template; staging definition (mirror list, sandboxes, banner, resettable data); named roles for sponsor, business testers and signer.
- **mvp:** acceptance criteria for every must-have requirement; UAT scripts; test accounts and dataset (with `dados-teste`); defect triage routine; go/no-go checklist; sign-off template; the first full UAT round and sign-off.
- **growth:** automate the stable acceptance scripts as e2e regression; recurring UAT cadence per release; metrics (defects found in UAT vs production, round duration); lightweight UAT for hotfixes.
- **Decisions the user usually makes:** length of the UAT window (recommend 5 working days per release, longer for first go-live); who signs; pass threshold; what the contract says about acceptance deemed after a number of days of silence (open question, ask the contract owner); whether training precedes UAT (recommend yes).
- **Dependencies:** `dados-teste` (accounts and dataset), `containers-ambientes`, `backup-recuperacao` (staging, deployment, rollback), `lgpd`, `segredos-config` (data in staging, access), automated testing skills (regression suite), `diretor` (profile and master plan).
