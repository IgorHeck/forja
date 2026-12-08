# Release templates

Read when: classifying a release, writing the release plan, the rollback plan, smoke tests or a maintenance notice.

## 1. Risk classes

| Class | Examples | Mandatory steps |
| --- | --- | --- |
| routine | Copy change, small fix with a test, dependency patch bump | Green pipeline, smoke test of the changed screen, short watch (30 min) |
| standard | New feature with no schema change, UI change, new endpoint | Above + flag or staged rollout, smoke list, rollback command written, release notes |
| risky | Schema migration, auth or session change, billing, data migration, infra or provider change, anything touching clinical or financial data | All of the Rules: backup check, expand/contract, rehearsal in staging, numeric rollback trigger, customer notice, two-person approval when possible, 24 h watch |

When in doubt, move up one class.

## 2. Release plan (fill one per release)

```markdown
# Release <version> - <date> (<routine|standard|risky>)

**Commit/tag:** <sha or tag>      **Deployer:** <name>      **Approver:** <name>
**Window:** <date, hour-hour, America/Sao_Paulo>      **Expected downtime:** <none | N min>

## What changes
- Features/fixes: <list>
- Migrations: <names, additive or destructive>
- New environment variables: <names only>
- Removed/renamed endpoints, jobs, columns: <list or none>

## Gates
- [ ] Pipeline green on this commit        - [ ] Backup at <time>, restore tested <date>
- [ ] Env vars set in production           - [ ] Health, errors and alerts working
- [ ] Rollback rehearsed (risky only)      - [ ] Customer notified (if needed)

## Steps (each needs confirmation before it runs in production)
1. <migration via pipeline: command>
2. <deploy: strategy and command>
3. <flag steps, if any>
4. Smoke tests (section 4)
5. Watch window until <time>

## Rollback
See section 3.

## After
- Release log updated - Release notes input sent to notas-cliente - Flag cleanup date: <date>
```

## 3. Rollback plan

```markdown
## Rollback - release <version>
**Decider:** <name>  **Time to execute:** <minutes>
**Triggers (any one):**
- Error rate > 2x baseline (baseline = <number> over <period>)
- p95 latency > 1.5x baseline (<ms>)
- Smoke test fails on: login, <core flow>, <core flow>
- Data integrity doubt, or a security finding
**Hold and investigate (do not advance):** error rate 10-100% above baseline; p95 20-50% above.
**How:**
1. Turn the flag <name> off, or
2. Redeploy previous artifact <tag>: <command>
3. Database: no revert (migrations are expand-only). Restore from backup only by user decision.
**After:** freeze releases, note the cause, open an incident if users were affected.
```

## 4. Smoke test list (starter for a clinic SaaS)

| # | Check | Pass condition |
| --- | --- | --- |
| 1 | Health endpoint | 200 with the new version string |
| 2 | Login with the test account | Lands on the main screen, no console errors |
| 3 | Open the schedule/agenda | Loads under 3 s, shows the test tenant's data |
| 4 | Create a test appointment and read it back | Appears in the list with the right time zone |
| 5 | Cancel it | Status changes, audit entry written |
| 6 | Background job runs | Test reminder job completes, no failed jobs |
| 7 | Test e-mail/notification | Arrives at the test inbox |
| 8 | Payment (test mode) | Test charge succeeds; webhook processed |
| 9 | Logout and session expiry | Protected pages redirect to login |

Run on the dedicated test tenant. Never use real patients, real phone numbers or real cards.

## 5. Maintenance notice (Portuguese, for the customer contact)

```text
Assunto: Manutenção programada - <sistema> - <data>

Olá, <nome>.

Vamos fazer uma manutenção no <sistema> em <dia da semana>, <data>, das <hora> às <hora> (horário de Brasília).
Duração prevista: <X> minutos (no pior caso, até <hora>).

O que você vai notar: <o sistema ficará fora do ar | alguma tela ficará lenta | nada>.
O que recomendamos: finalizar os atendimentos/lançamentos em andamento antes das <hora> e salvar o que estiver aberto.
Motivo: <uma frase simples, ex.: melhorias de segurança e desempenho>.

Avisaremos por este mesmo canal quando terminar. Em caso de dúvida ou problema, fale com <nome> pelo <telefone/WhatsApp/e-mail>.

Atenciosamente,
<nome e cargo>
```

Finished message: "A manutenção terminou às <hora>. O sistema está normal. Se notar qualquer diferença, fale com <contato>."
Overrun message: "A manutenção está levando mais tempo que o previsto. Nova estimativa: <hora>. Avisaremos assim que terminar."

For public-sector customers keep a copy with date and recipient, and ask whether the contract requires an official letter or a specific channel.

## 6. Post-deploy watch table

| Metric | Baseline | Advance | Hold | Roll back |
| --- | --- | --- | --- | --- |
| Error rate | <n> | within 10% | 10-100% above | > 2x |
| p95 latency | <ms> | within 20% | 20-50% above | > 50% above |
| New client-side error types | 0 | none | < 0.1% of sessions | > 0.1% of sessions |
| Core business metric (e.g. appointments created/hour) | <n> | neutral or up | down < 5% | down > 5% |
