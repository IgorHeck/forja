# Data isolation and lifecycle

> Adapted in my own words from cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Not a copy.

Read for multi-tenant or access-controlled data, derived copies (search, cache, analytics), object links, exports, restores, migrations, deletion and retention. Follow one data item through every copy and state change. Split large targets: primary storage, cache and search, blob storage, analytics and logs, export and backup, deletion and revocation, migration.

## Discipline
- A tenant or owner column is not isolation. Find the query, key, path, policy or row-level control that enforces it on each read and write path.
- Trace derived copies: data that is safe in the primary table can be unsafe in search, cache, analytics, exports, previews, logs, replicas and backups, each with other access and retention rules.
- Deletion and revocation are promises: check current, historical, cached, indexed, exported, restored and queued copies within the product's stated boundary.
- A privacy or retention preference is not automatically a vulnerability; require an explicit access boundary or deletion guarantee plus an unauthorized reader or later operation.
- Prove with two dummy tenants locally. If external storage policy, CDN, replica lag or backup access decides it, use `needs_validation`.

## Tenant and object isolation
- **Missing enforcement:** read, update, delete, list, count or bulk query that does not bind the object to the authenticated tenant, or takes the tenant from the body. Compare direct lookup, nested relation, background job, admin, import and legacy paths.
- **Key collisions:** cache keys, object paths, unique constraints, search document ids, temp files or dedup keys that omit the tenant, so two tenants can overwrite or read the same logical key.
- **Policy versus query disagreement:** row-level policy, ORM default scopes and raw clients apply different predicates; check joins, aggregates, views, transactions, `unscoped` or service clients, and error paths when context is missing.
- **Signed links and blob keys:** must bind operation, exact object or version, audience, expiry and tenant, and stop working after the underlying permission changes.

## Derived data and disclosure
- **Search, cache and index drift:** ACL or lifecycle change in the primary record that does not invalidate searchable, cached, embedded, thumbnail, feed or preview copies; filter at retrieval time as well as at ingestion.
- **Logs, traces, analytics as alternate readers:** private content or credentials sent to systems with broader access, longer retention or mixed tenants.
- **Enumeration and oracles:** counts, filters, ordering, errors, unique-constraint messages, timings or existence checks that reveal protected state; require a concrete confidential predicate and an observable difference.

## Export, backup, restore, migration
- **Export scope:** exports, snapshots, portability packages and reports that include other tenants, hidden fields, soft-deleted rows, secrets or history above the requester's access; authorize per item and authorize the download of the final file.
- **Import and restore authority:** restore that bypasses owner, schema, ACL, uniqueness or validation, overwrites resources, or recreates records in a tenant the requester cannot write; treat archive content as untrusted.
- **Migration defaults:** old rows without tenant, ACL or lifecycle fields; id collisions; mixed old and new readers during rollout; backfill, dual-write and rollback paths.
- **Backup boundaries:** keys, accounts, replicas, restore environments and support snapshots with broader scope than primary data (usually `needs_validation`).

## Deletion, revocation, lifecycle
- **Soft delete and tombstones:** lookup, search, relation traversal, links, jobs or restore that ignore the lifecycle predicate; deleted identifiers re-registered before all references are gone.
- **Stale authorization:** membership removal, ACL change, consent withdrawal, secret revocation or role downgrade that fails to invalidate sessions, caches, subscriptions, jobs or materialized data.
- **Retention overrun:** deletion done in the primary store while queued jobs, retries, exports or analytics recreate or keep the data; look for idempotent deletion and tombstone propagation.
- **Restore reintroducing invalid state:** undo, undelete or replica recovery bringing back data, credentials, memberships or permissions current policy forbids; re-authorize and re-apply later changes.

## Universal moves
- Pick one protected record and draw write, query, cache, index, event, export, backup, delete and restore paths; mark principal and tenant on every edge.
- Run the same service methods for two dummy tenants, then repeat after an ACL change, deletion, account switch and restore.
- Start from bypass clients, background jobs, migrations, global uniqueness and cache keys; they usually omit the request-scoped identity interactive endpoints carry.

## Validation rules
1. Name the lower-trust principal, protected data, affected owner, alternate copy or operation, and the unauthorized disclosure or change.
2. Cite both the intended policy and the path that omits or contradicts it; confirm no other layer enforces the same condition.
3. Use local dummy tenants; stop at the minimum observable record.
4. If external storage, CDN, replica, backup or retention policy decides, classify `needs_validation` with the owner-observed check.
5. `confirmed` only with complete lineage and concrete boundary impact.
