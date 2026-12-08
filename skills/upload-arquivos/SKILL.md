---
name: upload-arquivos
description: "Designs and audits user file uploads - direct-to-storage with presigned URLs (S3-compatible), server-side size and type limits checked by magic bytes, malware scanning, private-by-default storage with short-lived signed download URLs, image processing, metadata in the database, storage key design with tenant, retention and deletion, and handling of sensitive documents such as medical exams and lab results, following OWASP file upload guidance. Use when users upload documents, photos, exams, attachments, avatars or imports. Triggers: upload de arquivo, anexo, exame, laudo, S3, URL pré-assinada, presigned URL, antivírus, thumbnail, bucket privado, retenção de documentos, file upload, attachments, malware scan, signed download. Not for - API error format (api-design), background job mechanics (jobs-filas), LGPD legal basis (seguranca-conformidade)."
license: MIT
metadata:
  department: backend-integracoes
  argument-hint: "[review|plan] <upload feature, bucket or storage code>"
  forja-version: "0.2.0"
---

# File Uploads

This department owns everything between "the user picks a file" and "the file is stored, safe, retrievable by the right people and eventually deleted". The outcome it guarantees is that uploaded files cannot execute, cannot be fetched by the wrong person or tenant, are verified by content rather than by name, and have a defined lifetime.

## When to use
- Users upload documents, photos, PDFs, exams, avatars, attachments or import files.
- Choosing storage (S3, Cloudflare R2, MinIO, GCS, Supabase Storage) and the upload/download flow.
- Reviewing buckets, presigned URL code, upload endpoints or file-serving routes.
- Handling sensitive files (medical exams, identity documents, contracts).

**Not for:** the general HTTP error contract (`api-design`); queue mechanics for scan and thumbnail jobs (`jobs-filas`); the legal basis and retention law analysis (`seguranca-conformidade`, `brasil`); CDN and bucket provisioning (infra departments).

## Modes
- **build** — designs the upload and download flow, the metadata table, key scheme, validation, scan pipeline and lifecycle rules, and writes the code.
- **review** — audits upload endpoints, buckets, policies and serving routes in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of file handling for a new project; output follows the Department Plan in the same contract

If no mode is given: existing code plus "check/audit" means review; something to build plus "plan" means plan; otherwise build. Read the Project Profile first.

## Core principles
1. **Never trust the client's description of a file.** Name, extension and `Content-Type` are all forgeable; only the bytes count.
2. **Private by default.** Buckets are never public; access goes through your authorization and short-lived signed URLs.
3. **Bytes go to storage, not through the API.** Direct-to-storage uploads keep the API light, but they move validation to the storage policy and to a post-upload check.
4. **A file is untrusted until verified.** Uploaded objects live in a quarantine state until size, type and malware checks pass.
5. **Storage is not the source of truth for who owns what.** The database row decides who may read; the key is only a location.
6. **Everything has a lifetime.** Define retention and deletion before the first byte is stored.

## Workflow (build)
1. Classify the files: types, maximum sizes, sensitivity (public avatar vs medical exam), retention. Result: a table kind / allowed types / max size / sensitivity / retention.
2. Create the private bucket(s) with block-public-access, encryption at rest, versioning decision, CORS limited to the app origin, and lifecycle rules. Result: bucket config in infrastructure code.
3. Design the metadata table and key scheme (Rules: Keys and metadata). Result: migration with tenant column and status.
4. Implement `POST /uploads` that authorizes, validates declared type and size, creates the metadata row (status `pending`) and returns a presigned URL or POST policy. Result: the response contains URL, required headers and expiry.
5. Implement the completion step: client calls `POST /uploads/{id}/complete` (or the storage event fires); the server fetches the object head and bytes, verifies size and magic bytes, then enqueues the scan. Result: the row moves `pending` to `scanning` to `ready` or `rejected`.
6. Implement download: authorize, then return a short-lived signed GET URL (or stream through the API for the most sensitive files). Result: a user from another tenant gets 404.
7. Add the lifecycle: abort incomplete uploads, expire `pending` rows, retention job, deletion on request. Result: documented and tested.
8. Add audit logging for sensitive files. Result: who uploaded, viewed and deleted each file is recorded.

## Rules

### Upload flow
1. Upload directly from the client to object storage using a presigned URL or a presigned POST policy; do not stream large files through the application server.
2. Always authenticate and authorize the request that issues the presigned URL (this user, this tenant, this resource, this file kind). The URL is a bearer token: anyone holding it can use it until it expires.
3. Make upload URLs expire quickly: 5 minutes is a good default, never more than 15 minutes. Download URLs: 1-5 minutes for sensitive files, up to 1 hour for low-risk. S3 allows up to 7 days with long-lived credentials, but temporary-credential roles cap the URL at the session length, so do not rely on long values.
4. Prefer a presigned POST policy over a presigned PUT when you need the storage to enforce size: the policy can carry `content-length-range`, a `starts-with` on the key and on `Content-Type`, and an expiration. A plain presigned PUT cannot cap the body size, so you must verify size afterwards and delete oversized objects.
5. Sign the `Content-Type` (and the checksum header, such as `x-amz-checksum-sha256`) into the URL, and tell the client to send exactly those headers; a mismatch yields `SignatureDoesNotMatch`.
6. The server generates the object key. The client never chooses the path or the final name. Presigned PUT overwrites an existing key, so generate a new unique key for every upload.
7. Use multipart upload with presigned part URLs for files over about 100 MB, and an abort-incomplete-multipart lifecycle rule (for example 1 day) so abandoned parts do not accrue cost.
8. For small files (under about 5 MB, such as avatars) in a simple app, streaming through the API with a strict body limit is acceptable; apply the same validations.

### Validation
9. Enforce limits twice: in the storage policy or gateway (size) and again on the server after upload. Define per-kind limits (for example avatar 2 MB, document 20 MB, exam image 50 MB) and a maximum files-per-request and per-user quota.
10. Validate the type with an allowlist of extension, declared MIME type and the actual content: read the first bytes (magic numbers) with a library (`file-type` in Node, `python-magic`, `libmagic`) and require all three to agree. Treat any disagreement as rejection.
11. Allowlist formats, never blocklist: for example `image/jpeg`, `image/png`, `image/webp`, `application/pdf`; add DICOM or others only when needed. Disallow HTML, SVG (script capable), executables, scripts and archives unless the product needs them.
12. Magic bytes are necessary, not sufficient: a PDF can still carry active content and an image can carry a payload. Combine with malware scanning and, for images and PDFs, re-encoding or content disarm and reconstruction (CDR).
13. Handle archives (zip) only when required: cap the uncompressed size, the file count and the nesting depth to defeat zip bombs, reject path traversal entries, and inspect each extracted file with the same rules.
14. Sanitize the original filename for display only: strip path separators and control characters, limit to about 100 characters, and store it as metadata, never in the key.
15. Never execute, include, or interpret an uploaded file; do not store uploads on the application filesystem or in a web-served directory.

### Malware scanning and processing
16. Scan every upload before it is available to anyone else: ClamAV (self-hosted, for example `clamd` fed from a worker), a scanning service, or a cloud-native scanner. Status stays `scanning` until the verdict; infected files are quarantined or deleted and the user is told.
17. Run scanning and image processing in a queue worker (`jobs-filas`), isolated from the API (separate container, no secrets, limited CPU/memory, time limit), because parsers are a common attack surface.
18. Re-encode images (for example with `sharp`/libvips) to strip metadata (EXIF location, camera data) and neutralize embedded payloads; generate fixed-size derivatives (thumbnails, web sizes) as separate keys. Limit pixel dimensions (for example 12,000 x 12,000) before decoding to avoid decompression bombs.
19. For PDFs from untrusted sources, consider a CDR step or render to images when the product only needs viewing.
20. Record the verdict, scanner and signature version on the metadata row.

### Serving files
21. Serve downloads through authorization plus a signed URL, or through an API route that streams after the check. Never expose the bucket or a permanent public URL for private content.
22. Set `Content-Disposition: attachment` for documents, the stored (verified) `Content-Type`, and `X-Content-Type-Options: nosniff`. Serve user content from a separate domain (for example `files.example-usercontent.com`) so scripts cannot reach the app's cookies.
23. Public assets (logos, public avatars) go to a separate public bucket, containing only content that is meant to be public, behind a CDN.
24. Do not put signed URLs in logs, analytics or error trackers; strip query strings from access logs and encrypt/restrict log buckets, since the request URI can include credentials.
25. Return `404`, not `403`, when a file exists in another tenant.

### Keys and metadata
26. Key scheme: `{env}/{tenantId}/{kind}/{yyyy}/{mm}/{uuid}` with a generated UUID/ULID and no user-supplied text, for example `prod/2f1c.../exams/2026/03/0b9e...`. A tenant prefix enables per-tenant listing, policy, export and deletion; never rely on the prefix for authorization.
27. Metadata table `files`: `id`, `tenant_id`, `owner_user_id`, `kind`, `storage_key`, `bucket`, `original_name`, `declared_mime`, `detected_mime`, `size_bytes`, `sha256`, `status` (`pending`, `scanning`, `ready`, `rejected`, `deleted`), `scan_verdict`, `related_type`, `related_id`, `created_at`, `deleted_at`, `retention_until`. Index `(tenant_id, related_type, related_id)`.
28. Authorization always goes through the table (row with `tenant_id`, linked resource and the user's permission on it), not through the key.
29. Store the SHA-256 for integrity and deduplication; compute it server-side after upload or verify against the signed checksum.

### Sensitive documents (medical exams)
30. Treat health files as sensitive personal data (LGPD Art. 5, II; Art. 11): encrypted at rest with a managed key (SSE-KMS, ideally a key per environment or per tenant for large customers), TLS in transit, private bucket, signed URLs of 1-5 minutes, and no thumbnails or previews cached on shared CDNs.
31. Record an audit event for upload, view, download, share and delete of sensitive files: actor, tenant, file id, action, time, IP. Keep audit logs separate from the file store.
32. Limit who may see them by role and by relationship (for example only the treating professional and the patient), enforced in the API, not in the client.
33. Do not put patient names, document numbers or diagnoses in keys, filenames shown in URLs, or logs.
34. Retention for clinical records is a legal question: Brazilian Lei 13.787/2018, Art. 6 sets a minimum of 20 years from the last record for paper and digitized prontuários, unless a regulation sets otherwise, and requires digitization processes that preserve integrity, authenticity and confidentiality (Arts. 2-3). Confirm with the user's legal counsel and the applicable CFM rules which exam files count as part of the prontuário before setting lifecycle rules. Open question: exact retention for exams stored outside the prontuário.
35. Deleting sensitive files or running a bulk deletion or retention purge requires showing the count and the criteria and getting explicit user confirmation first; deletions of clinical records are never automatic without a documented legal review. Prefer soft delete (`deleted_at`) with a delayed hard delete, and remember bucket versioning and backups also hold copies.

### Lifecycle and cleanup
36. Run a job that deletes `pending` rows and their objects older than 24 hours, and configure the bucket lifecycle to abort incomplete multipart uploads.
37. When a user or tenant is deleted, delete or anonymize their files under the retention policy (LGPD Art. 16 requires deletion after processing ends, except for legal obligations); keep a record of what was deleted and when.
38. Set storage quotas per tenant and alert on growth; transition cold files to cheaper storage classes only for non-sensitive or archival data with documented retrieval time.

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

## Anti-patterns
- Trusting `Content-Type` or the extension — check magic bytes and allowlist.
- Public bucket with unguessable names — private bucket plus signed URLs.
- A presigned URL valid for days — minutes.
- Keeping the original filename as the key — generated UUID key, name as metadata.
- Streaming 200 MB through the API process — direct-to-storage.
- Serving user HTML/SVG on the main domain — attachment disposition, nosniff, separate domain.
- Scanning "later" while the file is already downloadable — status gating.
- Patient name in the object path — opaque ids only.
- Deleting by script with no review — show counts, confirm, soft delete first.
- No retention policy — decide retention per kind before launch.

## Handoffs
- `jobs-filas`: receives scan, derivative and cleanup jobs; provides job payload (file id, tenant).
- `api-design`: shares endpoint shapes, problem types for rejected uploads (for example `file-too-large`, `file-type-not-allowed`).
- `seguranca-conformidade` / `brasil`: receive the sensitive-file inventory, retention and deletion rules for legal review.
- `modelar-banco`: provides the `files` table, tenant policies.
- Infra departments: provide buckets, KMS keys, lifecycle and backup configuration.

## Sources
- [OWASP File Upload Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) — allowlists, content-type and signature checks, renaming, size limits, storage separation, malware scanning, CDR, authorization.
- [OWASP: Unrestricted File Upload](https://community.owasp.org/vulnerabilities/Unrestricted_File_Upload) — risks (web shells, XSS, parser exploits, overwrite, DoS) and mitigations including attachment disposition and nosniff.
- [AWS S3: Sharing objects with presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html) — bearer-token nature, expiry limits by credential type, checksums, signature-age policy, audit and log caution.
- [AWS S3: Uploading objects with presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/PresignedUrlUploadObject.html) — PUT upload, signed content type, overwrite behaviour.
- [AWS S3 API: Browser-based POST (SigV4) policy conditions](https://docs.aws.amazon.com/AmazonS3/latest/API/sigv4-HTTPPOST.html) — `content-length-range`, `starts-with`, expiration; the fetched page was a landing page, so the exact condition syntax should be confirmed against the current POST policy page.
- [Lei 13.787/2018](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm) — digitization of prontuários (Arts. 2-3), 20-year minimum retention (Art. 6), evidentiary value (Art. 5).
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — health data as sensitive data (Art. 5 II), Art. 11, security measures (Art. 46), deletion (Art. 16).
