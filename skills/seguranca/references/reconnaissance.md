# Reconnaissance (audit phase 1)

> Adapted in my own words from cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Simplified for a single-agent run in Claude Code: the upstream project uses a JSON coverage ledger and validator scripts; here a Markdown table does the same job.

Goal: before hunting, understand the target well enough to know where the trust boundaries are and to say honestly what was and was not covered. Read-only. Do not contact deployed endpoints, identity providers, registries, brokers, cloud APIs or any shared service.

## Questions to answer (use parallel readers or subagents when available)
1. **Product and stack.** Product type, users, operators, normal trust-sensitive actions; languages, frameworks, build system, runtimes; entry points and subsystem boundaries; the exact build and test commands that run offline (do not run them yet); missing toolchains.
2. **Principals and controls.** Each lower-trust principal and what it may do by design; authentication or peer identity at each entry; per-resource authorization and tenant scope; privilege changes, confirmation, revocation, recovery and fallback paths; which controls are visible in source and which depend on deployment facts.
3. **Entry surfaces, copies and sinks.** Every place external input enters (HTTP, webhooks, queues, files and archives, CLI and env, plugins and dependencies, CI, cloud events, model context and tool arguments, deep links, local IPC); the main transformations; stored or derived copies (cache, search, export, logs, backups); security-relevant sinks; parallel paths to the same effect.
4. **Local execution and deployment visibility.** Small offline tests or fixtures that could validate a boundary with dummy data; commands that would fetch dependencies, publish, contact paid APIs or touch shared state (mark them prohibited); deployed controls source cannot establish (these become `needs_validation` if decisive); whether the machine can run target code in a sandbox with no network, an empty environment, read-only source and strict CPU, memory and time limits. If it cannot, do not run target code.

Return facts with repository-relative `path:line` references.

## Prior runs
If earlier audit output exists for this repository, read it first. Compare the relevant source to each prior record; a same commit hash alone is not proof that a path is unchanged. Carry forward an unchanged confirmed finding only after re-checking it. Prior needs-validation, deferred, blocked and out-of-scope items are current work, never suppression. A prior quick or scoped run contributes only its recorded evidence and gaps, never "the rest is fine". If no earlier output exists, say so in the final coverage statement.

## Architecture summary (about 1,000 words at most)
1. Product, principals, normal authority, protected resources.
2. Comparable software baseline, only if source-grounded; use it to calibrate effort, never to dismiss a demonstrated finding.
3. Stack, deployment paths visible in source, offline build and test limits.
4. Entry surfaces and the important source-to-sink or lifecycle paths.
5. Trust boundaries and the strongest visible control on each.
6. Starting paths per area.
7. Prior gaps and revalidation targets.
8. Which reference files apply, and why (select a file because a trust-sensitive boundary exists, not because a language or package name appears; do not exclude a visible boundary because another reviewer might cover it).

## Coverage table
Make a table with one row per material combination of entry surface, trust boundary, subsystem and attack class. Columns: id, surface, boundary, subsystem, attack class, starting paths, status, evidence (paths read and checks done), unresolved reason.

Statuses and their required content:
- `planned`: nothing recorded yet.
- `not_applicable`, `out_of_scope`, `deferred`: a written reason.
- `in_progress`: an owner.
- `blocked`: partial evidence and the exact blocker.
- `covered`: reviewed paths and checks listed, nothing unresolved.
- `candidate`: reviewed paths, checks and at least one candidate id.

The table is the coverage claim. A summary sentence such as "auth reviewed" is not evidence. Choose the granularity by profile: quick (one row per surface, boundary and class), standard, deep (split per subsystem and lifecycle mode: create, update, delete, restore, migrate).

## Profiles and scope
- **quick:** one pass for small targets or a first look; the report must say it is partial.
- **standard:** the workflow as written.
- **deep:** high-stakes targets; separate validators; second pass on previously covered areas.
- **scoped:** a named path, subsystem, domain or the diff between two commits; everything else is `out_of_scope`, never `covered`.
Profiles change breadth and redundancy, never the evidence bar.

## Cost and budget
Count work in agent runs or reading passes. If the user sets a budget, reserve first for the final coverage check and for validation of candidates (about one or two checks per expected candidate), and only then assign hunting. If the budget cannot cover reconnaissance plus reserves, do not start: ask for a bigger budget, a narrower scope or a smaller profile.
