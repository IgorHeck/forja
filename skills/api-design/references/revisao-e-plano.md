# API Design — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | An OpenAPI document exists and is current | Find `openapi.*`; diff routes in code against paths in the spec | high |
| 2 | Spec is linted and contract-tested in CI | Read CI config for Spectral/oasdiff/contract tests | medium |
| 3 | Every route authenticates by default | Inspect global guard/middleware; list routes lacking it | critical |
| 4 | Object-level authorization on routes with an id | Read handlers: is ownership/tenant checked against the principal? | critical |
| 5 | Tenant comes from the token, not the request | grep for `tenantId` read from body, query or path | critical |
| 6 | Request bodies validated by schema, unknown fields rejected | Read validators; send a body with extra fields | high |
| 7 | Server-owned fields cannot be written (mass assignment) | Check DTOs vs ORM models; try writing `role`/`id` | high |
| 8 | Errors use RFC 9457 problem details, one shape | Trigger 400/401/404/500; compare bodies and content type | medium |
| 9 | No stack traces or SQL in error responses | Force a 500; read the body | high |
| 10 | Status codes are correct (no 200 with error, 201 + Location) | grep handlers; run requests | medium |
| 11 | Lists are paginated with a default and a maximum limit | Call a list with no params and `limit=100000` | high |
| 12 | Cursor pagination on growing collections, stable sort | Read query: keyset with tie-breaker vs deep offset | medium |
| 13 | Sort and filter fields use an allowlist | Read query builder for raw field names from the client | high |
| 14 | Payment-like POSTs accept Idempotency-Key and replay | Send the same request twice; send the same key with another body | high |
| 15 | Idempotency record is written in the same transaction | Read the handler/middleware | medium |
| 16 | Rate limiting exists, stricter on auth and export routes | Read middleware/gateway config; hit a route in a loop | high |
| 17 | 429 includes Retry-After; limits are documented | Trigger a limit; read docs | low |
| 18 | CORS is an explicit allowlist | Read CORS config | high |
| 19 | Dates are RFC 3339 UTC; money is integer minor units | grep serializers and sample responses | medium |
| 20 | One versioning scheme; breaking changes are detected | Read routes and CI for oasdiff or equivalent | medium |
| 21 | Deprecated routes send Deprecation/Sunset and have a date | Request a deprecated route; read headers | low |
| 22 | Response DTOs hide internal fields (hashes, internal ids) | Read serializers; read a sample response | high |
| 23 | Naming is consistent: plural nouns, one casing, no verbs | List all routes | low |
| 24 | Max request body size is set | Read server/proxy config | medium |
| 25 | Request id is returned and logged | Read a response; read logger config | low |

Findings follow the contract severity scale: critical, high, medium, low. Every finding needs evidence (file and line, config or a request/response pair).

## Plan: what this department delivers
- **foundation:** API conventions document (naming, casing, status codes, error types, pagination, dates, money); problem-details error module and type catalogue; auth guard with deny-by-default; boundary validation approach; OpenAPI skeleton with CI lint; request id; versioning decision; CORS and body-size limits.
- **mvp:** OpenAPI for every shipped route; contract tests; cursor pagination helper; Idempotency-Key middleware on money-moving or create-with-side-effect routes; rate limits on auth and expensive routes; role and object-level authorization tests.
- **growth:** breaking-change detection (`oasdiff`) gate; deprecation policy and headers; generated SDKs and a public docs portal; per-client API keys and quotas; usage analytics per route.

Decisions the user usually must make: versioning scheme (recommend a `/v1` path prefix); error shape (recommend RFC 9457); cursor vs offset (recommend cursor); JSON casing; whether partners or third parties will consume the API (changes deprecation windows and rate limits); sync vs `202` for slow operations.

Depends on: `modelar-banco` (ids, tenant columns), security departments (authentication scheme, tenant isolation), `jobs-filas` (202 operations, async work), `integracoes-webhooks` (outbound events), observability (request ids, route metrics).
