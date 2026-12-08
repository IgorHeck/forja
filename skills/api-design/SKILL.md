---
name: api-design
description: "HTTP API contract: resources, status codes, RFC 9457 errors, pagination, idempotency, versioning, OpenAPI. Triggers: API, endpoint, REST, contrato, OpenAPI, status code, API design."
license: MIT
metadata:
  department: backend-integracoes
  argument-hint: "[review|plan] <API, route or OpenAPI file>"
  forja-version: "0.3.0"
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

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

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
Listed in `references/fontes.md` (for maintainers).
