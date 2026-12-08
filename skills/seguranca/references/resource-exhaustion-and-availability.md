# Resource exhaustion and availability

> Adapted in my own words from cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Not a copy.

Read when untrusted requests, messages, files, tenant state or agent work can consume CPU, memory, disk, connections, workers, paid APIs or queue capacity, or can crash or deadlock a shared service. This separates a reviewable availability vulnerability from a general performance problem. Never validate by stressing a live or shared service.

## Discipline
- Require an input-to-cost path, a missing effective bound and an impact on another user, a shared service, a safety function or operator-paid spend. Work that only slows the requester's own process is not a service vulnerability.
- A missing rate limit is not enough. Check body, message and file caps, concurrency, queues, deadlines, database constraints, upstream gateways and per-tenant quotas before calling a path unbounded.
- Do not run stress, saturation or production tests. Use complexity analysis, small boundary fixtures, mocked paid calls, strict local limits and deterministic cancellation tests.
- State attacker cost, service work, persistence, scope and recovery. One bounded input with superlinear or lasting shared effect is worse than sustained volume.
- Upstream caps, topology, autoscaling or paid quota outside the repo make it `needs_validation`.

## Computational amplification
- **Superlinear work:** catastrophic regex backtracking, nested parsing, recursive validation, graph traversal, template expansion, adversarial sort or hash behavior. Derive the accepted depth or size and the complexity; show a bounded growth curve locally.
- **Decompression and representation:** compressed, sparse, nested or encoded input that expands far beyond the checked size; verify limits after each expansion across parser stages (archives, images, fonts, documents).
- **Query amplification:** small requests causing wide scans, pathological joins, fan-out, unbounded sorts or many downstream calls because depth, filter cardinality, pagination or expansion fields are not bounded (GraphQL depth, `include` chains in ORMs).

## Resource accumulation
- **Buffering and cardinality:** bodies, streams, uploads, sessions, unique cache keys, metric labels, log fields, subscriptions or pending jobs growing without per-item and aggregate limits; check cleanup on disconnect, timeout, cancellation and partial parse.
- **Leaks:** sockets, files, cursors, timers, subprocesses, temp files or object references retained after malformed or cancelled work; confirm the leak repeats and affects a shared pool.
- **Work after cancellation:** a client timeout, disconnect or failed authorization that returns control while database, model, network or worker work keeps running; trace deadlines and cancellation through every layer.

## Quota and scheduling
- **Work before authentication:** expensive parsing, key lookup, cryptography, decompression or outbound requests before authentication and the earliest size or rate gate.
- **Accounting gaps:** quotas keyed by something the attacker controls (IP, route, key prefix, task id) or with overflow, distributed races, retry or reconnect and account-switch gaps.
- **Starvation:** low-priority or attacker-controlled jobs holding locks, workers, database pool slots, event-loop turns or scheduler priority needed by other users.

## Failure and recovery
- **Reachable fatal error:** untrusted input reaching a panic, abort, unhandled exception, process exit, lock cycle or infinite loop in a shared process; confirm supervisor scope (one worker or the whole service). In Node.js an unhandled rejection or uncaught exception can end the process.
- **Retry storms:** timeouts or partial processing that trigger synchronized or unbounded retries without jitter, ceilings, circuit breaking or deduplication.
- **Poison records:** one malformed message repeatedly failing at the head of a shared queue, partition, startup scan or migration; check skip and quarantine policy.
- **Unsafe recovery:** restart, restore or cleanup that rebuilds unbounded state, ignores current quotas or restores the input that fails again.

## Universal moves
- Build an input-to-resource table: earliest accepted size or cardinality, work before auth, downstream fan-out, persistence, shared pool, limit and cleanup owner, recovery.
- Compare aggregate limits with per-object limits; ten thousand valid one-byte items can evade a per-message cap while exhausting tenant-wide state.
- Validate only in an isolated fixture with strict CPU, memory and time limits; mock external and paid calls; stop when the missing bound or cancellation is observable.

## Validation rules
1. Name the untrusted input, requester work, service amplification or retained resource, shared blast radius and recovery. Missing limits without shared impact are hardening.
2. Confirm no visible upstream, parser, queue, tenant or framework bound prevents the path.
3. Superlinear: show the accepted complexity and bounded growth. Leaks: show repeatable retention. Fatal paths: identify process and supervisor isolation.
4. Prioritize low requester effort, unauthenticated reach, cross-tenant scope, persistence and poor recovery; never validate with real availability impact.
5. `confirmed` only with safe local proof and meaningful shared effect.
