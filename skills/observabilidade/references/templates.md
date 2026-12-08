# Observability templates

Read when writing the log schema, an alert definition or a runbook.

## Log line (JSON, one per line)
```json
{"timestamp":"2026-12-03T14:05:11.123Z","level":"info","message":"request completed","service":"api","env":"prod","version":"1.8.2","request_id":"01JX...","trace_id":"4bf92f3577b34da6a3ce929d0e0e4736","span_id":"00f067aa0ba902b7","tenant_id":"t_123","user_id":"u_456","http":{"method":"POST","route":"/appointments","status":201,"duration_ms":84}}
```
Forbidden fields: raw body, `Authorization`, cookies, CPF, e-mail, phone, address, clinical data.

## pino redaction (Node)
```ts
const logger = pino({
  redact: { paths: ['req.headers.authorization','req.headers.cookie','*.password','*.token','*.cpf','*.email'], censor: '[redacted]' },
});
```

## Alert definition
```yaml
alert: ApiAvailabilityFastBurn
expr: error_ratio_1h > (14.4 * 0.001) and error_ratio_5m > (14.4 * 0.001)   # SLO 99.9%
severity: page
owner: team-backend
summary: "API is burning the monthly error budget 14x too fast"
dashboard: https://grafana.example/d/api-overview
runbook_url: https://wiki.example/runbooks/api-availability
```

## Runbook template
```markdown
# <Alert name>
**Impact:** who is affected and how it looks to them
**Severity / SLO:** which SLO this protects
**First 5 minutes:** 1) open dashboard <link>; 2) check last deploy <link>; 3) roll back if deploy < 1 h ago (command)
**Diagnose:** common causes and the query/command that confirms each
**Mitigate:** safe actions in order (scale, restart, disable feature flag, fail over); mark which need approval
**Escalate to:** name/role and when (after 15 min without progress)
**After:** open incident if customer-visible (see `incidentes`); add what you learned to this page
**Last tested:** <date>
```

## Retention table (starting point; confirm with legal)
| Signal | Retention | Notes |
| --- | --- | --- |
| Debug / info logs | 14-30 days | no personal data by design |
| Error logs, traces | 30-90 days | scrubbed |
| Metrics | 13 months (downsampled after 30 days) | no personal data in labels |
| Application access logs | 6 months minimum (Marco Civil art. 15) | separate store, restricted access |
| Audit trail | per its legal basis | owned by `seguranca-conformidade` |
