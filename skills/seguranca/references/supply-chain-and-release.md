# Supply chain and release

> Adapted in my own words from cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Not a copy.

Read when the target resolves dependencies, builds from outside contributions, runs CI, creates and signs release artifacts, loads plugins or updates deployed software. The domain is the chain of trust from source and dependency to the artifact a user or server runs. Split: dependency resolution, CI isolation, artifact provenance, release authorization, updater and plugin trust.

## Discipline
- A mutable or known-vulnerable dependency is not a finding by itself. Show who can influence resolution, which build consumes it and what execution or release boundary follows.
- Follow integrity across every handoff: source identity, resolved inputs, build worker, artifact identity, test result, signature or attestation, promotion, update consumer.
- CI configuration is authorization code: which event triggered the workflow, whose code runs, which secrets and tokens exist, what it may publish or change.
- A checksum fetched from the same untrusted place as the artifact proves nothing independent. Name the trusted root and the failure behavior.
- Hosted facts (branch protection, runners, registry settings, signing service) are `needs_validation` unless visible.

## Dependencies and build inputs
- **Namespace confusion:** resolver settings that can pick the wrong public or private namespace, fallback registry, mirror or source URL; check package names, source priority, lockfile and checksum use, platform-specific resolution.
- **Mutable inputs:** builds that consume branches, tags, submodules, downloaded tools, remote includes, floating CI actions or container tags that can change without review. Require a lower-trust writer and a path into trusted output.
- **Generated code provenance:** schemas, vendored archives, generated clients or blobs shipped without the same review as source; compare regeneration with the committed output.
- **Build context:** secrets, local config, repository metadata or fixtures entering a package or image because ignore rules are too loose; confirm the artifact really exposes a credential or private data.

## CI and automation
- **Untrusted code in a privileged workflow:** pull requests from forks, issue comments, dependency updates or external events that run contributor-controlled code with secrets, write tokens or deployment rights (for GitHub Actions the classic case is `pull_request_target` or `workflow_run` plus checking out the PR head). Compare trigger, checkout ref, approval gate, environment protection and permission narrowing.
- **Command and expression injection:** branch names, commit messages, issue titles, artifact names or matrix values placed into shell commands or expressions without validation; pass them through environment variables instead.
- **Cache and artifact mixing:** a lower-trust job writing a cache, artifact or workspace that a higher-trust job restores and runs or releases; check cache keys, producer identity, digest binding.
- **Automation identity overreach:** tokens with more permissions, scope or lifetime than the job needs, when untrusted input can choose the target. Least privilege alone is hardening; require a reachable privileged action.

## Release and update
- **Build-to-promotion substitution:** tests, review, signature and publication referring to tags, filenames or channels instead of the same immutable digest; check every copy and repack.
- **Release authorization:** signatures accepted from the wrong workflow, branch, environment or key role; the consumer must verify identity claims inside the attestation, not only that a signature exists; rotation, expiry and revocation must fail closed.
- **Update metadata and rollback:** updaters that authenticate bytes but not version, product, platform, channel, expiry or rollback state, or mix metadata and payload from different transactions.
- **Plugin trust expansion:** extensions gaining host authority beyond their declared scope, publisher identity replacement, or install hooks running before authenticity checks. Intentionally installing a same-user plugin is not a privilege boundary.

## Universal moves
- Walk backward from a released digest or installed update to every source, generated input, credential, worker, cache, test result and authorization decision.
- Compare untrusted and protected workflow events side by side; mark every persisted channel that crosses between them and require an immutable identity and producer trust.
- Review failure paths: revoked key, failed download, missing attestation, partial platform release, rollback, registry outage. The failure policy is part of release integrity.

## Validation rules
1. Name the lower-trust actor, the controllable source, cache, artifact or metadata, the trusted consumer and the resulting unauthorized publication, code inclusion, secret disclosure or execution.
2. Prove artifact identity across the broken handoff: a different mutable name or unbound digest must reach a real consumer.
3. Verify package-manager, host, registry and signing defaults for the pinned version; unknown hosted controls are `needs_validation`.
4. Validate locally with a harmless fixture repository, dummy credential marker and local registry; never publish or alter a real release.
5. `confirmed` only with a complete source-visible handoff and meaningful result.
