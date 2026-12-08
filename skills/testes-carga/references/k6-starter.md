# k6 starter

Read when writing the first script, the CI job or the results record.

## Script (open model, thresholds)
```js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    average_load: {
      executor: 'ramping-arrival-rate',
      startRate: 1, timeUnit: '1s', preAllocatedVUs: 50, maxVUs: 500,
      stages: [
        { target: 50, duration: '2m' },   // ramp up to 50 req/s
        { target: 50, duration: '15m' },  // hold
        { target: 0,  duration: '1m' },   // ramp down
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500', 'p(99)<1500'],
    'http_req_duration{endpoint:list_appointments}': ['p(95)<400'],
  },
};

const BASE = __ENV.BASE_URL;  // never hardcode; staging only

export default function () {
  const res = http.get(`${BASE}/api/appointments?page=1`, { tags: { endpoint: 'list_appointments' } });
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(1);
}
```
Run: `k6 run -e BASE_URL=https://staging.example.com perf/average-load.js` (exit code is non-zero when a threshold fails).

## CI smoke job (GitHub Actions)
```yaml
perf-smoke:
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4
    - uses: grafana/setup-k6-action@v1
    - run: k6 run -e BASE_URL=${{ vars.STAGING_URL }} perf/smoke.js
```
smoke.js: `vus: 3, duration: '30s'`, thresholds `http_req_failed rate<0.01` and `p(95)<1000`.

## Results record
| Date | Test | Env (size) | Load (RPS/VUs) | p95 | p99 | Error % | First bottleneck | Action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

## Bottleneck checklist
CPU, memory, DB connections and pool wait, slow queries, queries per request (N+1), locks, queue depth, third-party latency, generator saturation.
