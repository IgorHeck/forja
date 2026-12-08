# Load and Performance Testing — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Grafana k6, Test types](https://grafana.com/docs/k6/latest/testing-guides/test-types/) — smoke, average-load, stress, soak, spike, breakpoint; simple shapes.
- [Grafana k6, Thresholds](https://grafana.com/docs/k6/latest/using-k6/thresholds/) — pass/fail syntax, `abortOnFail`, per-tag thresholds, exit code.
- [Grafana k6, Open and closed models](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/) — arrival-rate executors and coordinated omission.
- [Grafana k6, Automated performance testing](https://grafana.com/docs/k6/latest/testing-guides/automated-performance-testing/) — smoke tests in CI, scheduling, avoiding flakiness, careful production testing.
- [Grafana k6, Running large tests](https://grafana.com/docs/k6/latest/testing-guides/running-large-tests/) — generator sizing, OS limits, generator vs system errors.
- [Artillery, ensure plugin](https://www.artillery.io/docs/reference/extensions/ensure) — p95/p99 thresholds, non-zero exit on failure.
- [Locust, Running without the web UI](https://docs.locust.io/en/stable/running-without-web-ui.html) — headless flags, exit codes, failing on stats, CI example.
- [Brendan Gregg, The USE Method](https://www.brendangregg.com/usemethod.html) — finding resource bottlenecks.
- [Google SRE Book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) — latency, saturation and percentile thinking.
