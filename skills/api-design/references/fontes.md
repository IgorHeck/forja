# API Design — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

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
