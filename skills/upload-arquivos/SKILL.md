---
name: upload-arquivos
description: "File upload and download: validation, size limits, storage, signed URLs, scanning, retention. Triggers: upload, anexo, arquivo, storage, S3, download."
license: MIT
metadata:
  department: backend-integracoes
  argument-hint: "[review|plan] <upload feature, bucket or storage code>"
  forja-version: "0.3.0"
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

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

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
Listed in `references/fontes.md` (for maintainers).
