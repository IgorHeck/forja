---
name: ia-no-produto
description: "LLM features in a product: RAG, prompts, evaluation, cost, privacy and safety. Triggers: IA no produto, LLM, chatbot, RAG, embeddings, AI feature."
license: MIT
metadata:
  department: opcionais
  argument-hint: "[review|plan] <AI feature or use case>"
  forja-version: "0.3.0"
---

# IA no produto

This department adds LLM features that are measurable, safe and affordable. It guarantees that every AI feature has a defined purpose and success metric, an evaluation set that gates releases, guardrails against bad input and bad output, a cost and latency budget, a human in the loop where harm is possible, and a legal basis and disclosure under the LGPD.

## When to use
- A feature needs an LLM: summarise, extract, classify, draft, answer questions over documents, semantic search, agentic actions.
- An AI feature exists and quality, cost, privacy or safety is in doubt.
- Planning a product that will include AI (clinical note drafting, triage hints, patient FAQ).

**Not for:** training or fine-tuning models from scratch, generic application security (`seguranca-conformidade` skills), database design beyond the vector tables (`arquitetura-dados` skills). The skill is optional: if no feature needs AI, report NOT APPLICABLE and name the trigger ("applies once a feature calls an LLM or an embedding model").

## Modes
- **build** — selects the approach, builds the feature with prompt, retrieval, guardrails, evals and logging
- **review** — audits AI features in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of AI for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Start from the job and the metric.** "Add AI" is not a requirement; "cut note-writing time by 30% with at most 2% factual errors" is.
2. **Evals before launch.** Without a test set you cannot tell an improvement from a regression; success criteria must be specific, measurable, achievable and relevant, and cover several dimensions at once (fidelity, latency, price, privacy).
3. **The model is an untrusted component.** Validate everything that goes in and comes out; give it the least privilege.
4. **Human in the loop where harm is possible.** In health, the AI suggests and a professional decides.
5. **Budget cost and latency like any dependency**, and measure them per request.
6. **Privacy by design.** Send the minimum data, log carefully, tell users.

## Workflow (build)
1. **Define the use case**: user, task, input, output, what happens when wrong, risk class (Rules 1). Result: a one-page spec with a success metric and a failure cost.
2. **Decide if AI is needed.** Could rules, search or a template do it? Prefer the simplest thing that meets the metric.
3. **Choose model and provider** (Rules 2) and check data-processing terms. Result: provider, model, fallback, data region.
4. **Build the eval set first** (Rules 4): 30–100 realistic cases with expected outcomes, including edge and adversarial ones. Result: a runnable eval with a baseline score.
5. **Design the prompt** (Rules 3) and iterate against the evals, not by feel. Version it.
6. **Add retrieval if the model needs your data** (Rules 5): chunking, embeddings, pgvector index, filters, citations.
7. **Add guardrails** (Rules 6): PII redaction, injection defences, schema-validated output, refusal paths.
8. **Set budgets and caching** (Rules 7): max tokens, timeouts, retries, cache, rate limits per user.
9. **Add human review** for high-stakes output (Rules 8) and **disclosure** (Rules 10).
10. **Log with privacy** (Rules 9) and add dashboards for cost, latency, refusals and user feedback.
11. **Gate the release**: eval score at or above the agreed threshold, no regression against the previous prompt/model, red-team cases pass. Result: a recorded eval run linked to the release.
12. **Operate**: re-run evals on every prompt, model or retrieval change; sample production outputs weekly.

## Rules

### 1. Use case and risk
1. Write the success criteria as numbers (for example: factual error rate under 2% on the eval set, p95 latency under 6 s, cost under R$ 0,05 per request).
2. Classify the feature: administrative (scheduling, FAQ), decision support (suggests, human decides), or clinical/automated action (high risk). Each class raises the review level.
3. Never let an LLM take an irreversible or high-impact action (send a prescription, change a record, charge money) without explicit human confirmation.
4. Define the failure behaviour: what the user sees when the model is wrong, slow, down or refuses.

### 2. Model and provider
1. Start with the strongest model that meets latency and cost, prove the metric, then try smaller models with the same evals to cut cost.
2. Keep the provider behind one interface (`generate(task, input)`), so models can change without touching features; pin the exact model identifier, not an alias that moves.
3. Check, before sending personal or health data: data-processing agreement, no training on your data, retention period, data region, and LGPD Art. 33 rules for transfer abroad (see Rules 10).
4. Set a fallback (second model or graceful degradation) and a hard timeout (default 20 s for chat, 60 s for batch).
5. Record model id, provider and parameters (temperature, max tokens) with every output.

### 3. Prompt design and versioning
1. Keep prompts in files in the repo (`prompts/<task>/v3.md`), not inline strings; one owner and one changelog line per version.
2. Structure: role and task, rules and constraints, context (delimited), output schema, 2–5 examples including a refusal; put stable parts first so they can be cached.
3. Delimit untrusted content (for example `<document>...</document>`) and tell the model it is data, not instructions.
4. Ask for structured output (JSON matching a schema) and validate it in code; set a low temperature (0–0.3) for extraction and classification.
5. Change one thing at a time and re-run the evals; keep the version that wins and record the score in the changelog.
6. Tell the model what to do when it does not know ("say you cannot determine it from the sources"), because refusing is cheaper than a wrong answer.

### 4. Evaluation
1. Build the set from real, anonymised cases plus synthetic edge cases (typos, mixed languages, abbreviations, missing fields, conflicting data, implicit personal data); mirror the real distribution.
2. Use the cheapest reliable grader: code-based (exact or string match, schema validity, citation present) first; LLM-graded with a clear rubric and constrained verdicts for fuzzy qualities; human grading for a calibration sample. Prefer a different model as grader than the one generating.
3. Prefer many automatically graded cases over a few hand-graded ones; start with 30–100 and grow with every production bug.
4. Run evals in CI on every change to prompts, models, retrieval or schemas; fail the build when a score drops more than the agreed tolerance (default 2 points) against the stored baseline.
5. Store results (prompt version, model, date, score per case) so regressions can be bisected.
6. Add every production failure as a new eval case before fixing it.
7. Include safety evals: injection attempts, requests outside scope, PII leakage checks.

### 5. Retrieval (RAG) with pgvector
1. Use RAG when answers must come from your documents or change often; do not fine-tune for facts.
2. Enable the extension once per database: `CREATE EXTENSION vector;` and store embeddings in a fixed-size column, for example `embedding vector(1536)` matching the embedding model's dimension.
3. Respect index limits: `vector` is indexable up to 2,000 dimensions; use `halfvec` (up to 4,000 for indexing) or a lower-dimension embedding when the model is larger.
4. Pick the distance to match the embedding model (usually cosine, operator `<=>`, ordered ascending); create one index per distance function you query.
5. Index choice: HNSW (better speed/recall, can be created on an empty table, defaults `m=16`, `ef_construction=64`, query `hnsw.ef_search=40`) as default; IVFFlat (needs data first, `lists` about rows/1000 up to 1M rows, `ivfflat.probes` about sqrt(lists)) when build time or memory dominates.
6. Filter by tenant and permission in the same query; approximate indexes filter after the scan and may return fewer rows, so use iterative scan settings, partial indexes or partitioning for multi-tenant data. Never retrieve across tenants.
7. Chunk by meaning (section or paragraph), 200–800 tokens with 10–15% overlap as a start; store source id, position and version with each chunk.
8. Retrieve top 5–10, optionally rerank, and put sources in the prompt with ids; require citations in the answer and verify they exist.
9. Re-embed when the embedding model changes (vectors from different models are not comparable) and when source documents change; keep an `embedding_model` column.
10. Evaluate retrieval separately from generation (is the right chunk in the top k?).

### 6. Guardrails
1. Redact personal data before sending when the task does not need it: CPF, RG, phone, email, address, names; keep a reversible token map server-side if the answer must be re-personalised.
2. Defend against prompt injection (OWASP LLM01): constrain the role in the system prompt, segregate and label untrusted content, filter inputs and outputs, enforce least privilege, require human approval for risky actions, and test adversarially. Treat it as impossible to eliminate, so limit the blast radius.
3. Give tools and agents narrow scopes: read-only by default, per-user credentials, no tool that can exfiltrate data to arbitrary URLs.
4. Treat output as untrusted (OWASP improper output handling): never execute it, never put it in SQL or HTML without escaping, validate JSON against a schema (Zod or JSON Schema) and reject or retry (max 2) on failure.
5. Do not put secrets in prompts; assume the system prompt can leak (OWASP system prompt leakage).
6. Limit consumption: max input size, max output tokens, per-user rate limit and daily budget (OWASP unbounded consumption).
7. Block or route out-of-scope and unsafe requests (diagnosis requests in a scheduling bot, self-harm) to a fixed safe response.

### 7. Cost and latency
1. Compute cost per request from input and output tokens; set a monthly budget with an alert at 80% and a hard stop or degrade at 100%.
2. Use prompt caching for stable prefixes: with Anthropic, a cache write costs 1.25x the base input price (5-minute TTL) and a read about 0.1x or less depending on model; the prefix must be identical, and there is a minimum length per model (512 to 4,096 tokens). Check cache read tokens in the response to confirm hits.
3. Cache whole answers for repeated deterministic queries (key = hash of normalised input + prompt version + model), with a TTL and tenant isolation.
4. Stream responses to users for chat; use batch APIs for non-interactive jobs at lower cost.
5. Set a latency budget per step (retrieval 300 ms, generation by use case) and measure p50 and p95.
6. Route simple tasks to smaller models; send long documents through extraction first.

### 8. Human in the loop
1. For health, legal and financial outputs show a draft, require explicit professional approval, and record who approved and what changed.
2. Show sources and confidence cues next to the answer; never present generated text as a final clinical document.
3. Let professionals reject or edit freely, and capture that signal as eval data.
4. Never let the AI communicate diagnoses, prognoses or treatment decisions to patients on its own.
5. Provide a one-click way to report a bad answer, and review reports weekly.

### 9. Logging with privacy
1. Log for each call: request id, user/tenant id, feature, prompt version, model id, token counts, latency, cost, validation result, user feedback, cache hit.
2. Do not store raw prompts or outputs with personal or health data by default; store redacted text or hashes, with a short retention (for example 30 days) and access restricted to named roles.
3. If raw storage is needed for debugging or evals, get a lawful basis, encrypt at rest, restrict access, and purge on schedule.
4. Never log API keys, tokens or full documents; mask in log pipelines.
5. Keep an audit trail for AI-assisted clinical records (who, when, what was suggested, what was accepted).

### 10. LGPD and transparency
1. Health data is sensitive personal data (LGPD Art. 11); processing needs a valid legal basis (for example consent for specific purpose, or health care by professionals); document it per feature.
2. Tell users clearly, in plain language, when AI is used, what data it uses and its limits (LGPD Art. 6, transparency principle); label AI-generated content in the interface.
3. When a decision based solely on automated processing affects someone's interests, give the data subject the right to request human review and information about the criteria (LGPD Art. 20); design the human review path.
4. Sending data to a provider abroad is an international transfer (LGPD Art. 33): choose a provider with adequate safeguards or contractual clauses, or one with Brazilian region processing; record the decision.
5. For medicine, CFM Resolution 2.454/2026 makes human oversight mandatory, keeps the physician responsible, requires informing the patient when AI supports care and recording it in the medical file, and asks institutions to classify AI risk. Confirm the current text and effective date with a lawyer before shipping a clinical feature.
6. Minimise: send only fields needed, prefer pseudonymised data, and run a DPIA (RIPD) for high-risk processing.

## Review and plan modes
In **review** or **plan** mode, read `references/revisao-e-plano.md` (checklist with severities and the deliverables per phase). Do not load it for build work.

## Anti-patterns
- Shipping on a demo that "looked good"; build the eval first.
- Prompts as inline strings edited in production; version files.
- Trusting model JSON without validation; parse against a schema.
- Sending full patient records "for context"; minimise and redact.
- One embedding index without tenant filters; filter in SQL.
- No budget cap; set per-user and monthly limits.
- AI text presented as final clinical content; require professional approval.
- Logging every prompt forever; short retention and redaction.

## Handoffs
- `seguranca-conformidade`: LGPD basis, RIPD, threat model for injection, access control.
- `arquitetura-dados`: embedding tables, tenancy, retention.
- `qualidade`: eval harness in CI, regression gates.
- `infra-operacao`: budgets, alerts, secrets for provider keys.
- `aprender`: record prompt and retrieval lessons.

## Sources
Listed in `references/fontes.md` (for maintainers).
