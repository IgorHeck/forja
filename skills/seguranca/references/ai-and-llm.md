# AI, LLM and agents

> Adapted in my own words from cloudflare/security-audit-skill (MIT, Copyright (c) 2025-2026 Cloudflare, Inc.). Not a copy.

Read when a language model takes part in a trust-sensitive decision: chat assistants, RAG, persistent memory, tool-calling agents, MCP servers and clients, prompts built from untrusted input, or code that acts on model output. The key flow is untrusted content, to model or memory, to capability or sink. Ordinary boundaries (transport, access control, queries, files, rendering) still apply; this file covers the delegation layer. Product design of AI features is in `ia-no-produto`.

## Discipline
- Prompt injection alone is not a finding. Require a code-level boundary failure: content reaching another principal's context, invoking authority the requester lacks, disclosing data they cannot read, or driving a sink they could not reach directly.
- Model output, memory, tool descriptions and MCP responses are untrusted input. Point to the code that grants authority, trusts output, writes durable state or feeds a sink.
- A guardrail prompt is not a boundary. Count only deterministic checks, per-resource authorization, isolation, binding and constrained credentials.
- State the attacker, affected principal, effective identity, resource, exact action and impact. A user asking the agent to use their own authority is not a defect merely because a model executes it.
- Authorization and action binding are separate: attacker content that makes an action happen under a victim's valid authority is an action-binding failure if the victim did not intend or approve that exact action.
- If a provider, model, renderer or identity behavior cannot be observed locally, use `needs_validation`.

## Context, retrieval, memory
- **Indirect injection:** an attacker writes a RAG document, page, file, e-mail, issue or tool response that enters another principal's context. Trace who writes each source, how retrieval is scoped, whose session reads it and what capability is on. The defect is the missing deterministic control, not persuasive text.
- **Context bleed:** history, embeddings, retrieval results or prompt caches keyed too broadly; check the tenant and ACL filter inside the query and in every cache key.
- **Memory poisoning:** attacker content or model summaries written to memory that later shapes another task, user or privileged session; review who can create, update, merge and delete memory, its provenance and tenant scope, and whether low-trust observations become durable instructions.
- **Role and provenance confusion:** prompt assembly that lets untrusted text impersonate a system message, prior turn, tool result or memory record (string concatenation, untyped history, caller-set role fields).

## Tools and actions
- **Tool-argument injection:** model-produced arguments reaching SQL, shell, files, URL fetch or privileged APIs without validation in the handler. Treat the tool schema as input parsing; structured output narrows shape but does not prove authorization, safe paths or safe URLs.
- **Excessive agency and confused deputy:** the agent runs under a service identity or broad credential and the handler does not recheck the requesting user's permission on the named resource. A shared credential with enforced per-user query scope is fine.
- **Approval binding:** a user approves one described action but execution can use changed arguments, resource, principal or a later turn; bind confirmation to the normalized tool call.
- **Schema versus dispatcher:** aliases, extra fields, duplicate keys, coercions or free-form objects that the dispatcher reads differently from the schema validator; validate again where values become selectors or options.
- **Runaway loops:** one bounded request enqueueing repeated spend, sends, mutations or external calls without a per-request budget, per-action authorization, cancellation or idempotency; reason from code accounting, do not exhaust a service.

## MCP and sub-agents
- **Trust inheritance:** a delegated task receiving the whole session, credentials, memory or capabilities instead of the least authority; check principal, tenant and credential audience on each call and treat returned results as untrusted.
- **Identity confusion:** routing by attacker-influenceable server names, tool names, request ids, resource URIs or model-chosen aliases rather than the authenticated connection and outstanding request; two servers claiming the same tool name; reconnects changing bindings.
- **Metadata as policy:** descriptions, resource metadata, prompts or schemas from an MCP peer treated as authorization. They can guide the model but cannot grant capability; find the deterministic allow-list and handler authorization.

## Output and disclosure
- **Insecure rendering:** model output reaching HTML, Markdown, template, URL or command sinks without the sink's encoding (see `client-side.md`).
- **Sensitive context extraction:** the assembled context holding credentials, other users' data or policy values that grant access, and user-influenced output exposing them. Revealing generic instructions that cross no data boundary is not a finding.

## Universal moves
- Draw four maps: execution identities, capabilities, writable context or memory sources, output destinations; then connect the starting principal to the final authority.
- Start at side-effecting tools and walk back through dispatcher, schema, confirmation, context, retrieval and ingestion; start at durable memory reads and trace every writer.
- Compare direct, queued, retry, resume, batch and delegated paths for the same action: the strongest gate must apply after arguments are final and before every side effect.

## Validation rules
1. Name the crossed boundary and the observable result.
2. Confused deputy: prove the tool lacks requester-and-resource authorization and that the attacker could not do it normally. Action binding: prove attacker content caused an action under the victim's authority that the victim did not request or approve.
3. Memory or retrieval: cite both the attacker-controlled write and the later cross-principal read or privileged decision.
4. Compare the approved or validated object with the one the handler uses; confirm a locally observable unrequested action without extending into harmful execution.
5. MCP identity: verify the authenticated connection, request correlation, tool namespace and effective credential; external server identity or routing is `needs_validation`.
