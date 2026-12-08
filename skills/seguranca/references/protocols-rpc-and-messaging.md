# Protocols, RPC and messaging

> Adapted in my own words from cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Not a copy.

Read for gRPC, GraphQL transports, Protobuf and similar schemas, custom protocols, streaming, webhooks, brokers, queues, pub/sub and event buses. It covers peer identity, how messages are interpreted, routing, replay, ordering and delivery. Split by producer and consumer pair, external or internal role, synchronous, streaming and asynchronous paths.

## Discipline
- "Internal" is not authentication. Name the peer identity at every hop and how it becomes the application principal used for authorization.
- Schema validation proves shape, not provenance, resource authority, ordering or safe values. Follow decoded fields to policy and side effects.
- Broker guarantees differ from application guarantees. Write down retry, ordering, acknowledgement, deduplication and transaction behavior before judging state changes.
- Parser disagreement needs two concrete consumers, versions or wire forms and one security-relevant divergent value.
- Broker ACLs, mesh identity and topic attachment outside the repo are `needs_validation`.

## Framing, schema, interpretation
- **Boundary and canonicalization disagreement:** components disagree on length, compression, duplicate or unknown fields, encoding, numeric width or envelope-versus-body precedence; compare generated and custom parsers, gateways, language bindings and version converters.
- **Union, enum and default confusion:** unknown variants, missing discriminators, zero values, default privileges or compatibility mappings reaching code that assumes a validated case; check exhaustive dispatch and how old consumers read new fields.
- **Envelope and payload mismatch:** authorization using routing metadata while the handler acts on a different tenant, subject or sender in the body; decide which source is authoritative and make clients unable to override it.

## RPC identity and authorization
- **Interceptors and routes:** an auth interceptor that covers unary calls but not streams, reflection, health, gateway-transcoded paths, compatibility services or individual stream messages.
- **Channel versus claimed principal:** mTLS or workload identity authenticates a channel, but a caller-controlled field selects the user or tenant; bind them by deterministic policy.
- **Streams and batches:** authorized once, then later items name other resources or continue after role, membership or token revocation; re-check where scope can change and bind subscriptions to the original principal.
- **Correlation ids:** predictable, reused or cross-tenant ids that let a response, webhook, cancellation or acknowledgement satisfy another caller's pending operation.

## Brokers and queues
- **Topic and subscription scope:** publishers or subscribers that can pick another tenant's topic, wildcard, consumer group, partition, reply queue or dead-letter route; tenant text inside the payload is not isolation.
- **Dead letters and diagnostics:** failed messages, error topics, traces or operator views that expose secrets or cross-tenant payloads to a lower-trust consumer.
- **Untrusted producer as control plane:** a message body that declares itself an admin event, provider callback or migration instruction without an authenticated producer; verify signatures and source, account and audience (webhooks: verify the signature on the raw body and the timestamp).

## Replay, ordering, transactions
- **Duplicate delivery:** retries that repeat a side effect because deduplication is absent, runs after the change, or uses a key that collides across tenants; use idempotency keys scoped by tenant and operation.
- **Stale or out-of-order messages:** older state, revoked membership or cancelled work arriving after newer state and overwriting it; check sequence or version fields, tombstones and replay workflows.
- **Ack and commit order:** acknowledging before the durable commit loses work; committing before an unreliable ack duplicates it; prefer a transactional outbox and inbox.
- **Partial multi-consumer transitions:** several consumers implementing one authorization or business change where retries leave only part committed; find invariants that must be atomic or compensated with current authorization.

## Universal moves
- Draw producer, broker or transport, gateway, consumer, storage for each message family; at each hop note authenticated peer, authoritative tenant fields, validation and side effect.
- Feed the same small fixture to each schema version or binding; test duplicate, missing, unknown, boundary, replayed and reordered messages without generating load.
- Compare normal, retry, dead-letter, replay, migration, reflection, stream and gateway paths: policy must survive transport changes.

## Validation rules
1. Name the realistic producer or peer, the accepted message, the authenticated channel identity, the affected resource and the unauthorized change or disclosure.
2. Disagreement claims cite both parsers and the divergent decoded value; safe rejection by either side prevents confirmation.
3. Replay and order claims establish actual delivery guarantees and reproduce the invariant failure with a bounded local transport.
4. Authorization and isolation claims check all visible interceptor, ACL, gateway and consumer layers.
5. `confirmed` only with the full message lifecycle and an observed meaningful result.
