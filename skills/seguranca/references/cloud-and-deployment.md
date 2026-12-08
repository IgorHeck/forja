# Cloud and deployment

> Adapted in my own words from cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Not a copy.

Read when the repository defines cloud identity, infrastructure as code, containers, Kubernetes, serverless or edge workers, ingress, object storage, managed services or per-environment configuration. Source often shows intent, not live fact, so separate source-confirmed defects from deployment questions. Build and promotion trust is in `supply-chain-and-release.md`; data-store tenant scope in `data-isolation-and-lifecycle.md`.

## Discipline
- Do not infer a live exposure from a manifest alone. Establish which environment uses it, which defaults or overlays change it, and whether the path is active.
- Map each workload identity to the operations and resources it can reach. Broad policy is a finding only when lower-trust input can steer it to an unauthorized action.
- Ingress, proxies, meshes, metadata services and admission policy are real boundaries, but count a control only when its configuration and attachment are visible.
- A secret reference is not secret disclosure; require a lower-trust reader, output, log, artifact or unsafe fallback.
- Active in-repo configuration plus local rendering or policy evaluation can be `confirmed`; account policy, network attachment, runtime admission and drift are `needs_validation`.

## Workload identity and IAM
- **Overreach:** a workload, function, pod or node identity that can act on other tenants, accounts or resources, with a target chosen by untrusted request or job input. Review policy conditions, resource patterns, service-account attachment, namespace mapping, fallback credentials.
- **Cross-account role confusion:** role assumption, external IDs, token exchange or federation that accept claims not bound to the intended account, audience, repository, namespace or workload.
- **Metadata as authorization:** an app that trusts caller-supplied identity headers, tags, labels or account ids. Cloud IAM and application authorization are separate checks.

## Ingress, network, control plane
- **Unexpected reachability:** an ingress, service, listener, security group, port mapping or bind that exposes admin, debug, metrics, node or internal APIs. Missing network controls alone are `needs_validation`; a repository-defined public route to a sensitive handler can be `confirmed`.
- **Trusted-proxy bypass:** backends that accept forwarded identity or mTLS subjects from peers outside the intended ingress, or alternate ports and health or legacy paths that skip the mesh; check header stripping and fail-open behavior.
- **Metadata and internal services:** untrusted URLs reaching instance metadata, runtime sockets or internal APIs with workload credentials (URL handling is in `attack-classes.md`; here check network, metadata version and identity).

## Containers and orchestration
- **Host or control-plane capability:** a lower-trust workload able to choose privileged mode, capabilities, host namespaces, host paths, device mounts, runtime sockets or service-account tokens. Absence of seccomp or read-only filesystem is hardening unless a reachable operation crosses the boundary.
- **Policy path inconsistency:** one deploy path enforces image, namespace, resource, secret or privilege policy while another controller, job, upgrade or restore path does not.
- **Label and namespace trust:** network, admission or identity policy keyed on labels or names a less-trusted principal can set.

## Configuration and secret lifecycle
- **Control precedence drift:** dev values, chart defaults, env vars, flags, feature gates, sidecar injection or regional overlays that disable authentication, transport security, tenant scoping or audit in a deployed environment; render the final config per maintained environment.
- **Secret exposure across boundaries:** secrets in logs, crash reports, process arguments, shared environment or broad mounts.
- **Renewal and outage fallback:** failure to mount, refresh or revoke credentials that leaves stale credentials active or makes the app accept a weaker identity mode.

## Managed storage, events, edge
- **Object and signed-URL policy:** bucket or CDN policy, keys and signed URLs that do not bind principal, operation, namespace, audience or expiry; list, version and write paths as well as reads.
- **Event identity:** functions that trust event body fields as the source instead of validating the provider-signed envelope, topic, account, region and replay state; compare push, pull, retry and dead-letter.
- **Edge versus origin mismatch:** an edge or serverless runtime assuming secrets, APIs, isolation or tenant policy that differ from the origin, or fallback to origin changing authority or caching.

## Universal moves
- Render every maintained environment and build a matrix: exposed ports, workload identity, network peers, mounted secrets, cloud resources. Differences need an owner's explanation.
- Follow a lower-trust request, object, label or event into cloud policy; show which credential performs the final operation and which condition should scope it.
- Diff normal deploy, migration, restore, node maintenance, failover and local or emulator paths; check behavior when the mesh, admission, identity or secret service is down.

## Validation rules
1. Establish the active source path and the effective deployed object, or use `needs_validation` naming the missing rendered manifest or attachment.
2. Name the caller or workload, the identity, the controllable selector, the affected resource and the unauthorized operation.
3. Verify provider and orchestrator defaults for the pinned version; do not assume a public IP, reachable metadata service, open firewall or missing admission.
4. Local checks may render templates, evaluate policy or run an emulator with dummy identities; never probe live endpoints or change shared cloud resources.
5. `confirmed` only with a complete active trace and a concrete boundary result.
