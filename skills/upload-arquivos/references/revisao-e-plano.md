# File Uploads — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Buckets block public access | Read bucket policy/ACL/IaC; run `aws s3api get-public-access-block` | critical |
| 2 | Private files are only reachable via authorization | Request a file URL without a session | critical |
| 3 | The endpoint that issues presigned URLs checks user, tenant and resource | Read the handler | critical |
| 4 | Presigned URLs are short-lived (uploads at most 15 min) | Read `expiresIn` values | high |
| 5 | Size is limited in storage policy and re-checked on the server | Read POST policy or post-upload check; upload an oversized file | high |
| 6 | Type is validated by magic bytes, not only extension or MIME | Read validation code; upload an `.exe` renamed `.jpg` | critical |
| 7 | Allowlist of types, no HTML/SVG/executables by default | Read the allowed list | high |
| 8 | Keys are generated server-side, no user text | Read key construction | high |
| 9 | Key includes tenant and the DB row authorizes access | Read key scheme and access code | high |
| 10 | Uploads are malware-scanned before becoming available | Read pipeline; find status gating | high |
| 11 | Scanning/processing runs isolated from the API | Read worker deployment | medium |
| 12 | Images are re-encoded, EXIF stripped, dimensions capped | Read image code | medium |
| 13 | Downloads send Content-Disposition, nosniff and the verified type | Download a file; read headers | high |
| 14 | User content is served from a separate origin | Read file URLs and domain config | medium |
| 15 | Signed URLs do not appear in logs | grep log config and sample logs | medium |
| 16 | Metadata table has tenant, status, hash, detected type | Read migration | medium |
| 17 | Pending/abandoned uploads and multipart parts are cleaned | Read lifecycle rules and cleanup job | low |
| 18 | Retention and deletion policy exists and is applied | Read policy doc, lifecycle rules, deletion code | high |
| 19 | Sensitive files are encrypted with a managed key | Read bucket encryption config | high |
| 20 | Access to sensitive files is audit-logged | Read audit events for view/download | high |
| 21 | CORS on the bucket allows only the app origins | Read CORS config | medium |
| 22 | Zip handling caps size, count, depth, paths | Read archive code | high |
| 23 | Cross-tenant access returns 404 | Request another tenant's file id | critical |
| 24 | Uploads are never written to the web-served filesystem | grep for local write paths | high |
| 25 | Per-user/tenant quotas and rate limit on issuing URLs | Read limits | medium |

Findings follow the contract severity scale: critical, high, medium, low, each with evidence.

## Plan: what this department delivers
- **foundation:** file classification table; private bucket(s) with encryption, block-public-access and CORS; `files` metadata table; key scheme; upload and download authorization design; retention decision requested from the user and legal counsel.
- **mvp:** presigned upload and completion flow; size and magic-byte validation; scan pipeline with status gating; signed downloads; cleanup job; audit logging for sensitive files.
- **growth:** image derivatives and CDN for public assets; per-tenant keys and export; CDR for PDFs; deduplication by hash; quotas and cost reports; legal-hold and retention automation.

Decisions the user usually must make: storage provider (recommend S3-compatible storage such as AWS S3 or Cloudflare R2, with the provider's region matching data-residency needs); scanner (recommend ClamAV in a worker for start); retention periods per file kind (needs legal input); whether to stream sensitive files through the API instead of signed URLs; maximum sizes per kind.

Depends on: `jobs-filas` (scan, thumbnail, cleanup jobs), `api-design` (endpoints, errors, idempotency of completion), `seguranca-conformidade` and `brasil` (LGPD basis, retention, ANPD rules), `modelar-banco` (files table, RLS), infra departments (bucket provisioning, KMS, backups).
