# Observability — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Google SRE Book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) — four golden signals, symptoms vs causes, every page actionable, black-box vs white-box.
- [Google SRE Book, Service Level Objectives](https://sre.google/sre-book/service-level-objectives/) — SLI/SLO/SLA, percentiles, error budgets, setting targets.
- [Google SRE Workbook, Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) — multiwindow multi-burn-rate alerts and example thresholds.
- [OpenTelemetry, Signals](https://opentelemetry.io/docs/concepts/signals/) — traces, metrics, logs.
- [OpenTelemetry, Logs data model](https://opentelemetry.io/docs/specs/otel/logs/data-model/) — trace/span id on logs, severity number ranges.
- [OpenTelemetry, Sampling](https://opentelemetry.io/docs/concepts/sampling/) — when to sample and trade-offs.
- [OpenTelemetry, Handling sensitive data](https://opentelemetry.io/docs/security/handling-sensitive-data/) — minimisation, Collector scrubbing processors, hashing caveat.
- [Grafana, The RED Method](https://grafana.com/blog/the-red-method-how-to-instrument-your-services/) — RED for services, USE for infrastructure.
- [Brendan Gregg, The USE Method](https://www.brendangregg.com/usemethod.html) — utilization, saturation, errors per resource.
- [PagerDuty, Alerting Principles](https://docs.pagerduty.com/ops-guides/incident-response-guide/alerting-principles) — alert priorities, required alert content, testing alerts.
- [Sentry, Data scrubbing](https://docs.sentry.io/security-legal-pii/scrubbing/) — server-side scrubbing on by default; SDK-side controls are in the SDK docs.
- [Lei 12.965/2014 (Marco Civil), art. 15](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm) — 6-month retention of application access logs.
- [Lei 13.709/2018 (LGPD), arts. 15-16, 46](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — end of processing, deletion, security measures.
