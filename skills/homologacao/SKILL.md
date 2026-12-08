---
name: homologacao
description: "Plans and runs user acceptance testing (UAT, \"homologação\") with the customer before a release: acceptance criteria traced to requirements, UAT scripts in business language, a staging environment that mirrors production, test accounts and data, evidence capture, defect triage (blocker vs can ship), regression scope, go/no-go meeting checklist and a formal sign-off record. Use when preparing a customer acceptance round, writing acceptance criteria or UAT scripts, deciding whether to release, or auditing how acceptance is done. Triggers: homologação, UAT, teste de aceite, aceite do cliente, termo de aceite, go/no-go, roteiro de teste, critérios de aceite, ambiente de homologação, sign-off, acceptance testing. Not for: automated test design (testing skills), test data generation (dados-teste), deployment and rollback mechanics (infra-operacao skills)."
license: MIT
metadata:
  department: qualidade
  argument-hint: "[review|plan] <release | system | customer>"
  forja-version: "0.2.0"
---

# Customer Acceptance (Homologação)

This department owns the last gate before a release reaches the customer: proving, with the people who will use the system, that it does what was agreed. The outcome it guarantees: every requirement has a testable criterion, the customer executes business-language scripts in an environment that mirrors production, every defect is triaged with a clear rule, and the decision to go live is recorded and signed by someone with authority.

## When to use
- Preparing a UAT / homologação round for a release, a module or a whole implementation.
- Writing acceptance criteria, UAT scripts, a test plan or a sign-off (termo de aceite) template.
- Running the go/no-go meeting and deciding what is a blocker.
- Auditing why acceptance keeps failing late, or why customers reject deliveries.

**Not for:** unit/integration/e2e automation (testing skills of this department); creating the test dataset (`dados-teste`); deploy, rollback and release mechanics (`containers-ambientes`, `backup-recuperacao`); contract wording and legal clauses (legal review by a human).

## Modes
- **build** — produces the acceptance pack: criteria matrix, UAT scripts, environment checklist, defect triage rules, go/no-go checklist and sign-off template.
- **review** — audits how acceptance is done in an existing project; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of acceptance for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Acceptance is a decision, not a phase.** It ends with a recorded yes/no by a named person against criteria agreed in advance.
2. **Criteria come before code.** Written in business language by (or with) the customer, each traced to a requirement; unclear criteria cause late disputes.
3. **The customer runs it.** Developers prepare and support; business users execute, because they know what "correct" looks like.
4. **Mirror production, protect people.** The environment behaves like production but holds no real personal data unprotected.
5. **Triage by agreed rule.** Severity is defined before testing starts, so the go/no-go meeting is about facts, not negotiation.
6. **Evidence beats memory.** Every executed script leaves a result, a date, a tester name and a screenshot or recording.

## Workflow (build)
1. Read the Project Profile and the contract/requirements list. Identify the sponsor (who signs), the business testers, the release scope and the planned go-live date.
2. Build the **traceability matrix**: requirement ID, acceptance criterion, UAT script ID, status. Every requirement has at least one criterion; every criterion at least one script; flag orphans both ways.
3. Define **entry criteria** (build deployed, smoke tests green, data loaded, accounts ready, training done) and **exit criteria** (all must-have scripts passed, no open blocker, agreed pass threshold for the rest).
4. Write the **UAT scripts** from `references/uat-templates.md`, as user journeys in the customer's vocabulary, with data, steps, expected result and a pass/fail field.
5. Prepare the **environment and data**: staging mirroring production (same versions, config shape, integrations in sandbox mode), named test accounts per role, dataset from `dados-teste`.
6. Hold a **kickoff** with testers: scope, schedule, how to log defects, how to record evidence, who to call.
7. Run the **UAT window** (typical: 3 to 10 working days for a release; longer for a first go-live). Triage defects daily with the rule in "Defect triage".
8. Fix, redeploy to staging, **retest** failed scripts and run the agreed **regression scope**.
9. Hold the **go/no-go meeting** with the checklist below; record the decision.
10. Produce the **sign-off record** (signed by the sponsor or delegate) and archive evidence with the release version. Confirm with the user before sending anything to the customer or marking an acceptance as granted.

## Rules

### Acceptance criteria
1. Write each criterion as an observable outcome: "Given a patient with an open invoice, when the cashier registers payment, then the invoice shows as paid and a receipt can be printed." One behaviour per criterion.
2. Trace every criterion to a requirement ID (contract clause, term of reference item, user story). Orphan criteria are scope creep; orphan requirements are untested promises.
3. Agree criteria with the customer before development of the feature ends, and record the version/date of agreement. Changes after that go through the change-control path, not through the test round.
4. Include non-functional criteria that the customer cares about and can verify: response time on the real screens, printing and report layout, access by profile, accessibility basics, data import accuracy.
5. Include the regulatory or legal criteria that apply (for example, official report formats, mandatory fields, audit trail); say which norm each comes from, and mark unknown ones as open questions.
6. Use business language only: no table names, endpoints or stack traces in criteria and scripts.

### UAT scripts
1. Write scripts as end-to-end business journeys (for example "register a citizen, request a service, approve it, issue the certificate"), not field-by-field clicks.
2. Each script has: ID, title, linked requirement and criteria, role, preconditions and data, steps, expected result per step, evidence required, result (pass / fail / blocked), tester, date, defect ID.
3. Cover the happy path, the main alternatives (cancel, correct, reverse), permissions (what each profile can and cannot do), and 2 to 3 error cases per journey.
4. Include the data-heavy scenarios the customer fears: month-end close, bulk import, long reports, concurrent users from the real offices.
5. Keep a script executable in under 30 minutes; split longer journeys.
6. Number steps so the defect report can point to "script 14, step 6".

### Environment (staging)
1. Mirror production: same application version, same configuration keys and feature flags, same database engine and major version, same integrations in sandbox or stub mode, similar data volume for the heavy scenarios. List every known difference in the environment checklist.
2. Deploy to staging with the same pipeline used for production; never hand-patch staging.
3. No real personal data unless anonymized or authorized under the project's data policy (LGPD); see `dados-teste`. Health, tax and citizen data are the default risk.
4. Block outbound side effects: e-mails, SMS, payments, fiscal documents and calls to government services go to sandboxes or are captured in a mail trap; mark the UI banner "HOMOLOGAÇÃO" so nobody mistakes it for production.
5. Create named test accounts per role (administrator, clerk, approver, auditor, read-only) with throwaway passwords delivered through a secure channel; remove or reset them after sign-off.
6. Freeze the build during the UAT window: only agreed defect fixes are deployed, each with a version tag and release note, so testers know what changed.
7. Back up and be able to reset the staging dataset to its initial state in one command, so scripts can be re-run.

### Evidence
1. Capture a screenshot or a short recording for each script's decisive step (the expected result) and for every failure.
2. Name files `<release>/<script-id>/<step>-<pass|fail>-<date>.png`; store them with the execution sheet, not in chat messages.
3. Redact personal data in evidence when it leaves the environment.
4. Record the build version, environment URL, tester and timestamp on every executed script.
5. Keep the evidence for the contract's retention period; if none is defined, ask and record the answer (open question).

### Defect triage
1. Agree severity definitions before the round starts:
   - **Blocker** — a must-have journey cannot be completed, data is lost or wrong, a legal obligation is not met, or there is a security problem. Release does not go.
   - **Major** — a journey works only through a workaround that the customer accepts in writing, with a dated fix. Release may go by explicit decision.
   - **Minor** — cosmetic or low-impact; ships and is scheduled.
   - **Enhancement** — a new request, not a defect; goes to the backlog and change control.
2. Distinguish a defect (the system differs from the agreed criterion) from a change request (the criterion itself changes). Only defects block acceptance.
3. Triage daily with a developer and a business representative; each defect gets severity, owner, target build and a status.
4. Every fix is retested by the tester who found it; closing without retest is not allowed.
5. Any blocker fix triggers the regression scope below.
6. Pass threshold for the remainder: agree numbers in advance (for example "zero blockers, zero major without workaround, at most N minor with dated plan").

### Regression scope
1. Define it by risk: all must-have journeys touched by the fixes, plus the shared components they use (login, permissions, reports, integrations), plus the money/legal flows.
2. Run the automated suite on the final build and attach the result; add a manual smoke script of the top 5 journeys.
3. After the last deployment to staging, repeat the critical scripts on that exact build; a pass on an earlier build is not acceptance of the final one.

### Go/no-go meeting
1. Invite the decision makers: sponsor (signs), business lead, technical lead, support/operations, and the supplier's project manager. Fix the agenda to 45 minutes.
2. Bring facts: criteria matrix status, script pass rate by journey, open defects by severity with workarounds, regression result, environment differences, data migration status, rollback plan, support plan.
3. Decide one of: **go**, **go with conditions** (list each condition, owner, due date), **no-go** (list what must change, new date).
4. Record the decision, attendees, conditions and date in the sign-off record before leaving the meeting.

### Sign-off record
1. Contents: system and release version, environment, period, scope (script IDs), results summary, open defects accepted (ID, severity, workaround, due date), conditions, decision, names, roles and signatures with date.
2. The signer is the person who has authority in the customer organization; a tester's "looks fine" in chat is not a sign-off.
3. Store it in the project repository or document system next to the evidence and the release note.
4. Signing off does not remove warranty obligations: say in the record which defects remain under warranty or support, as defined by the contract.
5. Never mark acceptance as granted, or send a sign-off for signature, without the user's explicit confirmation.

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

## Anti-patterns
- Developers run the UAT themselves: have business users execute, developers only support.
- Criteria invented during the test round: agree them before development finishes.
- Staging that differs from production in version or config: list differences and fix the risky ones.
- "Temporary" copy of real data in staging: use anonymized or synthetic data.
- Fixing in staging by hand: always deploy through the pipeline.
- Accepting by email thread ("ok, pode subir"): use a signed record naming conditions.
- Treating every request as a bug or every bug as a request: triage by the agreed rule.
- Retesting only the fixed defect: run the regression scope on the final build.

## Handoffs
- `dados-teste`: UAT accounts, dataset, anonymization when real data is requested.
- `containers-ambientes`, `backup-recuperacao`: staging provisioning, deploy pipeline, rollback plan, monitoring during go-live.
- `lgpd`, `segredos-config`: LGPD review of staging data, access rules.
- Automated testing skills: regression suite results and e2e coverage of accepted journeys.
- `diretor`: receives the Review Report or Department Plan.

## Sources
- [Wikipedia: Acceptance testing](https://en.wikipedia.org/wiki/Acceptance_testing) — acceptance criteria, business-language cases, pass thresholds, sign-off, alpha/beta, contract and regulation acceptance.
- [ISTQB glossary (PDF)](https://api.glossary.istqb.org/storage/help/R0uz58NqLzUz48LVUuyGSF76NFj4LHQazSs0GlNS.pdf) — definitions of acceptance testing, UAT and regression testing.
- [Australian DTA Digital Service Standard, criterion 10: Test the service](https://dta.gov.au/standard/10-test-the-service) — end-to-end tests in an environment mirroring live, documented environments, test plans and scenarios, roll-back option.
- [GOV.UK Service Manual: How the beta phase works](https://www.gov.uk/service-manual/agile-delivery/how-the-beta-phase-works) — testing with a limited set of real users before wider release, keeping the legacy service until live.
- [GOV.UK Service Manual: Quality assurance and testing your service regularly](https://www.gov.uk/service-manual/technology/quality-assurance-testing-your-service-regularly) — testing types, usability and accessibility, automated tests in CI to protect existing behaviour.
