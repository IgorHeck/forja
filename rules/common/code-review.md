# Code review (all languages)

Forja rule, always loaded. Skill: `revisar`. Agents: `revisor` (general) and the language reviewers below.

## When
- After writing or changing non-trivial code and before merging, including code written by Claude or a subagent.
- Always, with the security lens first, when the change touches authentication, authorization, input handling, queries, files, external calls, crypto, money or personal/health data.

## Order of attention
1. Correct (unhappy paths, concurrency, transactions, idempotency).
2. Secure (authz per record and tenant, injection, secrets, data exposure).
3. Survives real load (N+1, unbounded lists, missing indexes, timeouts).
4. Tested (behaviour assertions, regression test for fixes).
5. Fast, then lean (no slop, reuse existing helpers).

## Severity (same scale as the diretor contract)
| Level | Meaning | Action |
| --- | --- | --- |
| critical | security hole, data loss, wrong money, system cannot run | blocks merge |
| high | bug or risk that will cause an incident soon | fix before merge |
| medium | real maintainability or performance cost | schedule |
| low | style or small improvement ("Nit:") | optional |

Every finding needs evidence (`file:line`) and a concrete case (this input → this wrong result). No case, no finding.

## Who reviews what (agents)
| Code | Agent |
| --- | --- |
| Java / Kotlin, Spring Boot, Quarkus, JPA | `revisor-java` |
| TypeScript / JavaScript / Node | `revisor-typescript` |
| Angular | `revisor-angular` |
| React / Next.js | `revisor-react` |
| Vue / Nuxt | `revisor-vue` |
| Python (Django, FastAPI) | `revisor-python` |
| Go | `revisor-go` |
| C# / .NET | `revisor-csharp` |
| SQL, migrations, schema | `revisor-banco` |
| Tests of a PR | `analista-testes` |
| Errors swallowed, bad fallbacks | `cacador-falhas-silenciosas` |
| Security-sensitive change | `auditor-seguranca` |
| Anything else / overall | `revisor` |

Run independent reviewers in parallel; the main session merges their findings and never edits code inside a review.
