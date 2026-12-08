# UAT templates

Read when: writing the acceptance pack (criteria matrix, scripts, sign-off, go/no-go minutes). Copy and adapt; keep fields in the customer's language.

## 1. Traceability matrix

| Req ID | Requirement (source clause) | Criterion ID | Criterion (business language) | Script ID | Result | Build | Date |
| --- | --- | --- | --- | --- | --- | --- | --- |
| RF-012 | Register payment of an invoice (TR item 4.3) | AC-012-1 | Given an open invoice, when payment is registered, the invoice shows as paid and a receipt can be printed | UAT-07 | pass / fail / blocked | 1.4.2 | 2026-12-01 |

## 2. UAT script

```text
Script ID: UAT-07            Title: Register payment and print receipt
Requirement: RF-012          Criteria: AC-012-1, AC-012-2
Role: Cashier                Account: caixa.homolog (see environment sheet)
Preconditions / data: invoice INV-0042 open, value 150.00, customer "Maria da Silva Teste"
Estimated time: 15 min

Step | Action                                   | Expected result                            | Evidence
1    | Sign in as cashier                       | Home shows the cashier menu                | -
2    | Search invoice INV-0042                  | Invoice shown with status "Open"           | -
3    | Register payment of 150.00 by cash       | Message "Payment registered"               | screenshot
4    | Open the invoice again                   | Status "Paid"; payment date is today       | screenshot
5    | Print the receipt                        | Receipt shows value, payer, date, number   | PDF

Result: pass / fail / blocked     Tester:        Date:        Build:        Defect ID:
Comments:
```

## 3. Defect report (minimum fields)

ID; script and step; build; environment; severity (blocker / major / minor / enhancement); what was expected; what happened; evidence file; reproduced by developer (yes/no); owner; target build; retest result; closed by.

## 4. Environment checklist

| Item | Production | Staging | Same? | Risk if different |
| --- | --- | --- | --- | --- |
| Application version | | | | |
| Database engine and version | | | | |
| Configuration and feature flags | | | | |
| Integrations (mode: real / sandbox / stub) | | | | |
| Mail, SMS, payments, fiscal | | | | |
| Data volume for heavy scenarios | | | | |
| Personal data present? (none / anonymized / authorized) | | | | |
| Time zone and locale | | | | |

## 5. Go/no-go checklist

- [ ] Entry and exit criteria checked, dated
- [ ] Criteria matrix: no must-have criterion untested
- [ ] Script pass rate by journey shown
- [ ] Open defects listed by severity, workarounds written, dates agreed
- [ ] Regression run on the final build, result attached
- [ ] Data migration/import verified (counts, samples)
- [ ] Users trained; support channel and hours defined
- [ ] Rollback plan and decision point defined
- [ ] Monitoring and first-day watch agreed
- [ ] Decision: go / go with conditions / no-go; conditions with owner and date

## 6. Sign-off record

```text
System / release: ____   Version: ____   Environment: ____   Period: ____ to ____
Scope (scripts): ____    Results: passed __ / failed __ / blocked __
Open defects accepted: ID | severity | workaround | due date
Conditions: ____
Decision: GO / GO WITH CONDITIONS / NO-GO
Customer signer (name, role): ____   Date: ____   Signature: ____
Supplier representative (name, role): ____   Date: ____   Signature: ____
Evidence location: ____   Retention until: ____
```
