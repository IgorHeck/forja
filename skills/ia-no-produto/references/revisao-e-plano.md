# IA no produto — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Each AI feature has a written purpose and success metric | read spec/README | medium |
| 2 | An eval set exists and runs in CI | find eval files and CI step | high |
| 3 | A baseline score is stored and regressions block merge | read CI config | high |
| 4 | Prompts live in versioned files, model id is pinned | grep for inline prompts and model aliases | medium |
| 5 | LLM output is parsed and validated against a schema | read the call site | high |
| 6 | Output is never executed or injected raw into SQL/HTML | grep sinks | critical |
| 7 | Untrusted content is delimited and treated as data | read prompt templates | high |
| 8 | Tools/agents have least privilege and per-user scopes | read tool definitions | critical |
| 9 | PII is redacted or minimised before the provider call | read the pre-processing | critical |
| 10 | Provider terms checked: no training, retention, region, transfer basis | find a doc or DPA | high |
| 11 | RAG queries filter by tenant and permission | read the SQL | critical |
| 12 | pgvector index exists and matches the distance operator used | `\d+ table`, compare operators | medium |
| 13 | Embedding model recorded; re-embed plan exists | schema column or docs | low |
| 14 | Per-user rate limits, token caps and a monthly budget alert exist | read middleware/config | high |
| 15 | Timeouts, retries with backoff and a fallback exist | read the client wrapper | medium |
| 16 | High-stakes output requires human approval and records it | read UI and audit log | critical |
| 17 | Logs exclude raw personal data or have short retention | read logger and retention job | high |
| 18 | Users are told when AI is used; report-bad-answer exists | inspect UI | medium |
| 19 | Legal basis and RIPD documented for sensitive data | find the document | high |
| 20 | Cost, latency, refusal and feedback metrics are visible | find dashboards | low |
| 21 | Secrets are not in prompts or logs | grep prompts | high |

## Plan: what this department delivers
- **foundation:** use-case spec with metric and risk class, provider decision with data terms, `prompts/` folder, provider wrapper with pinned model, timeouts and budget, empty eval harness in CI.
- **mvp:** eval set (30+ cases) with baseline, prompt v1, schema-validated output, PII redaction, injection tests, human approval for clinical outputs, disclosure text, privacy-aware logging, cost dashboard.
- **growth:** RAG with pgvector and retrieval evals, caching, smaller-model routing, production sampling, A/B of prompts, periodic red-teaming.
- **Decisions for the user:** provider and region (recommended: one provider behind an interface, evaluate a Brazilian or adequate-safeguard route for health data), build vs buy for RAG (recommended: pgvector in the existing PostgreSQL), what the AI may never do automatically (recommended: nothing clinical or financial without confirmation).
- **Dependencies:** `seguranca-conformidade` (LGPD basis, RIPD, access control), `arquitetura-dados` (vector tables, tenancy), `backend-integracoes` (queues, retries), `infra-operacao` (budgets, monitoring), `qualidade` (CI evals).
