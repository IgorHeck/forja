---
name: api-design
description: "Designs and audits consistent HTTP APIs - resource naming, methods and status codes, RFC 9457 problem-details errors, cursor vs offset pagination, filtering and sorting, Idempotency-Key for POST, versioning, validation at the boundary, per-route authentication and authorization, rate limiting, OpenAPI as the contract, deprecation with Sunset/Deprecation headers, ISO 8601 UTC dates and money. Use when creating or reviewing REST/JSON endpoints, an OpenAPI file, error formats or API versioning. Triggers: desenhar API, endpoints REST, padrão de erro, paginação, idempotência, versionamento de API, OpenAPI, rate limit, deprecar endpoint, design an API, REST conventions, error format, pagination, api versioning. Not for - webhooks and third-party calls (integracoes-webhooks), file uploads (upload-arquivos), background jobs (jobs-filas)."
license: MIT
metadata:
  department: backend-integracoes
  argument-hint: "[review|plan] <API, route or OpenAPI file>"
  forja-version: "0.2.0"
---

# API Design

This department owns the shape of the HTTP contract between a backend and its clients: how resources are named, how failures are reported, how lists are paged, how changes are rolled out without breaking anyone. The outcome it guarantees is an API that behaves the same way on every route, is documented by a machine-readable contract, and can evolve without surprising consumers.

## When to use
- Creating a new endpoint, a new API, or a public/partner API.
- Reviewing an existing API for consistency, security at the route level, or breaking-change risk.
- Choosing error format, pagination, versioning, idempotency or rate-limit policy.
- Writing or fixing an OpenAPI document.

**Not for:** receiving or sending webhooks and calling third-party APIs (`integracoes-webhooks`); file upload flows (`upload-arquivos`); queues and scheduled work (`jobs-filas`); database schema (`modelar-banco`); threat modelling and auth design in depth (security departments).

## Modes
- **build** — designs or implements endpoints, the shared error/pagination/validation helpers and the OpenAPI document, following the rules below.
- **review** — audits the API surface of an existing system (routes, handlers, OpenAPI, middleware); output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of API design for a new project; output follows the Department Plan in the same contract

If no mode is given: existing code plus "check/audit" means review; a description of something to build plus "plan" means plan; otherwise build. Read the Project Profile first and do not ask what it already answers.

## Core principles
1. **One convention, everywhere.** A client that learned one endpoint must be able to guess the next. Consistency beats local cleverness.
2. **The contract comes first.** OpenAPI is the source of truth; code and docs are checked against it, not the reverse.
3. **Validate at the boundary, authorize per route.** Nothing reaches business logic unvalidated, and every route states who may call it.
4. **Failures are part of the API.** Errors have a stable machine-readable shape; clients never parse prose.
5. **Retries are inevitable.** Design writes so a repeated request is safe.
6. **Change is additive.** Breaking changes need a new version and a visible deprecation window.

## Workflow (build)
1. Read the Project Profile and list the resources and actions in the brief. Result: a table resource / operations / owner.
2. Name resources and choose methods (Rules: Resources and methods). Result: route list with method, path, success code.
3. Define shared pieces once: problem-details error type catalogue, pagination envelope, auth scheme, idempotency middleware, rate-limit policy. Result: one module or OpenAPI `components` section.
4. Write the OpenAPI document for the routes, including every error response and security requirement. Result: spec passes a linter (for example Spectral).
5. Implement handlers with boundary validation generated from, or checked against, the spec. Result: invalid input returns a 400/422 problem response, never a 500.
6. Add contract tests: each route is called and the response is validated against the spec. Result: CI fails when code and spec diverge.
7. Publish a changelog and, when replacing something, set deprecation headers. Result: documented migration path.

## Rules

### Resources and methods
1. Use plural nouns for collections and nest at most one level: `/patients/{id}/appointments`, not deeper. Deeper relations get their own top-level collection with a filter.
2. Never put verbs in paths for CRUD (`/createOrder`). For real actions that are not CRUD use a sub-resource noun or a verb suffix, consistently: `POST /invoices/{id}/cancellation` or `POST /invoices/{id}:cancel`; pick one style per API.
3. Use kebab-case or lowercase paths, and one casing for JSON fields (camelCase or snake_case) across the whole API.
4. `GET` and `HEAD` never change state. `PUT` replaces and is idempotent. `PATCH` updates partially (prefer JSON Merge Patch, `application/merge-patch+json`). `DELETE` is idempotent. `POST` creates or triggers an action.
5. Never expose database tables or internal ids by habit: map to API resources. Use opaque ids (UUID/ULID) for anything user-facing so ids cannot be enumerated.
6. For work longer than about 2 seconds, return `202 Accepted` with a `Location` header pointing at a status resource; when finished, that resource points at the created result.

### Status codes
7. Return `200` for reads and updates with a body, `201` with a `Location` header for creation, `204` for success without a body, `202` for accepted-but-not-finished.
8. Client errors: `400` malformed request, `401` not authenticated, `403` authenticated but not allowed, `404` not found (also for resources the caller may not know exist), `409` state conflict, `412` failed precondition (ETag), `415` unsupported content type, `422` well-formed but semantically invalid, `429` rate limited. Server errors: `500`, `502`, `503`, `504`. Choose between `400` and `422` once and apply it everywhere.
9. Never return `200` with an error inside the body.

### Errors (RFC 9457)
10. Return errors as `application/problem+json` with members `type`, `title`, `status`, `detail`, `instance`. The `status` value must equal the HTTP status.
11. Give each error kind a stable `type` URI (for example `https://api.example.com/problems/validation-error`) that resolves to documentation, and keep `title` constant for that type.
12. Put machine-readable data in extension members, never in `detail`. For validation use an `errors` array of `{ "pointer": "/email", "detail": "..." }` with a JSON Pointer to the invalid field.
13. Add a `traceId` (or request id) extension member and mirror it in a response header so support can find the log line.
14. Never leak stack traces, SQL, file paths or internal hostnames in any member. Log them server-side only.
15. Clients must ignore unknown members; so evolve error types by adding members, not by renaming.

### Pagination, filtering, sorting
16. Use cursor (keyset) pagination for any collection that can grow or change: parameters `limit` and `cursor`, response `{ "items": [...], "nextCursor": "..." }`. Cursors are opaque, URL-safe, and tied to the same filters and sort; `nextCursor` is absent or null only on the last page.
17. Offset pagination (`limit` + `offset`) is acceptable only for small, stable, admin-style lists, because deep offsets are slow and pages shift when rows are inserted.
18. Set a default `limit` (for example 25) and a hard maximum (for example 100); above the maximum, clamp or return `400`, and document which.
19. Total counts are optional and expensive; offer them only on request (`?includeTotal=true`) and say if they are estimates.
20. Sort with a documented allowlist: `sort=-createdAt,name`. Always add a unique tie-breaker (the id) so pages are stable.
21. Filter with explicit query parameters (`status=active&createdFrom=2026-01-01T00:00:00Z`). Allowlist filterable fields; never pass raw query strings to the database. Validate field selection (`fields=`) against a permitted list.

### Idempotency
22. Accept an `Idempotency-Key` request header on every non-idempotent `POST` (payments, orders, anything that creates or charges). Keys are client-generated UUIDv4 or similar random strings, up to 255 characters, never personal data.
23. Store key, request fingerprint (hash of method, path, body, caller) and the response for at least 24 hours. A repeat with the same key and same fingerprint replays the stored response; the same key with a different body returns `422`; a repeat while the first is still running returns `409`.
24. Save the key and the business write in the same database transaction so a crash cannot leave one without the other.
25. Document which routes require the key; when it is required and missing, return `400` with a problem type that links to the docs.

### Validation and security
26. Validate every request at the edge with a schema (Zod, JSON Schema, class-validator): types, formats, lengths, enums, maximum body size (for example 1 MB default), and reject unknown fields on writes.
27. Authenticate every route by default (deny by default); public routes are an explicit, short allowlist in code and in OpenAPI (`security: []`).
28. Authorize at two levels on every route: the function (role or scope may call this operation) and the object (the caller may touch this specific id, in this tenant). Object-level checks are the most common API breach (OWASP API1).
29. Never trust ids in the body or path for tenant scoping; derive the tenant from the authenticated principal and add it to every query.
30. Do not return more properties than the caller may see; use explicit response DTOs, and reject writes to server-owned fields (`id`, `role`, `tenantId`, `createdAt`) to prevent mass assignment.
31. Apply rate limits per principal and per IP, with stricter limits on login, password reset, and expensive search or export routes. Return `429` with `Retry-After` and document the limits; also cap request size, page size, and query cost (OWASP API4).
32. Set CORS to an explicit origin allowlist, never `*` together with credentials; send `Cache-Control: no-store` on responses with personal data.

### Dates, numbers, money
33. Send timestamps as ISO 8601 / RFC 3339 in UTC with `Z` (`2026-03-01T14:30:00Z`); date-only values as `YYYY-MM-DD`; never send local time without an offset. Store UTC and convert at the display edge.
34. Send money as an integer in the smallest currency unit plus the currency code (`{ "amount": 1990, "currency": "BRL" }`), or as a decimal string; never as a binary float.
35. Send ids that exceed 2^53 as strings. Use `null` for known-empty and omit for not-applicable, consistently.
36. Use enums as lowercase strings with documented values, and tell clients to tolerate new values.

### Versioning, compatibility, deprecation
37. Pick one versioning scheme and keep it: a path prefix (`/v1/`) is the simplest and most cache-friendly; header or date-based versions are fine when documented. Version the whole API, not individual routes.
38. Treat these as non-breaking: adding an optional request field, adding a response field, adding an endpoint, adding an enum value (if clients were told to tolerate it). These are breaking: removing or renaming a field, changing a type, making an optional field required, tightening validation, changing a status code or the meaning of a value.
39. Run an OpenAPI diff tool (for example `oasdiff breaking`) in CI between the base branch and the change.
40. To retire something: announce it, then send `Deprecation: @<unix-seconds>` (RFC 9745) and, once the end date is set, `Sunset: <HTTP-date>` (RFC 8594) with a `Link: <url>; rel="deprecation"` header to the migration guide. Keep at least 6 months for public APIs (shorter for internal ones, agreed with consumers) and watch usage before switching off.
41. Never remove a version while authenticated traffic still uses it; show the remaining callers (by client id) first and get confirmation before shutting a version down.

### Contract
42. Maintain an OpenAPI 3.1 document in the repository, with `operationId`, request and response schemas, all error responses, `security`, examples, and a `servers` entry per environment.
43. Lint the spec in CI, and validate real responses against it in contract tests. Generate client SDKs and docs from it instead of writing them by hand.
44. Add `ETag` and `If-Match` for resources that can be edited concurrently; return `412` or `409` rather than silently overwriting.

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

## Anti-patterns
- Returning `200 {"success": false}` — use the proper status code and a problem-details body.
- A different error shape per endpoint — one shared error module.
- Offset pagination on large tables — keyset cursors with a tie-breaker.
- Verbs and inconsistent plurals in paths — nouns, plural, one convention.
- Checking only roles, not object ownership — add the object-level and tenant check to every id route.
- Taking `tenantId` from the request body — derive from the token.
- Retry-unsafe `POST /payments` — require `Idempotency-Key`.
- Local-time strings and float money — UTC RFC 3339 and integer minor units.
- Removing a field in place — add the new field, deprecate the old, set a Sunset date.
- Hand-written docs that drift — generate from or validate against OpenAPI.

## Handoffs
- `modelar-banco`: receives resource list, id strategy, tenant column needs; provides indexes required by keyset sorts.
- `integracoes-webhooks`: shares the error format, idempotency approach and event naming.
- `jobs-filas`: receives long-running operations behind `202` status resources.
- `upload-arquivos`: shares the presigned-URL request/response shapes.
- Security departments: receive the route-by-route auth matrix; provide the authentication scheme and scopes.

## Sources
- [RFC 9457 - Problem Details for HTTP APIs](https://www.rfc-editor.org/rfc/rfc9457.html) — error media type, members, extension members, security note on internals.
- [Microsoft Azure Architecture: RESTful web API design](https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design) — noun resources, method semantics, status codes per method, limit/offset caps, versioning options, 202 async pattern.
- [Microsoft Azure REST API Guidelines](https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md) — RFC 3339 dates, error structure, paging with nextLink, repeatable requests with a 5 minute minimum window.
- [Google AIP-158 Pagination](https://google.aip.dev/158) — page size defaults and clamping, opaque tokens, end-of-collection signal, token expiry guidance.
- [Stripe API: Idempotent requests](https://docs.stripe.com/api/idempotent_requests) — key generation, 255 characters, 24 hour pruning, parameter comparison, saved responses.
- [IETF draft: The Idempotency-Key HTTP Header Field](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/) — 400/409/422 behaviours; still an Internet-Draft, not an RFC.
- [RFC 9745 - The Deprecation HTTP Response Header Field](https://www.rfc-editor.org/rfc/rfc9745.html) — date format, deprecation link relation, relation to Sunset.
- [RFC 8594 - The Sunset HTTP Header Field](https://www.rfc-editor.org/rfc/rfc8594.html) — HTTP-date format, sunset link relation, hint semantics.
- [RFC 6585 - Additional HTTP Status Codes](https://www.rfc-editor.org/rfc/rfc6585.html) — 429 and Retry-After.
- [OWASP API Security Top 10 (2023)](https://api-security.owasp.org/editions/2023/en/0x11-t10/) — BOLA, broken authentication, property-level authorization, unrestricted resource consumption.
