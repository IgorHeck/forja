# IA no produto — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Anthropic: define success criteria and build evals](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests) — success criteria, eval design principles, grading methods, LLM-grader tips, PHI example.
- [Anthropic: prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching) — breakpoints, minimum lengths, TTL, price multipliers (check the page for current numbers).
- [OpenAI: evals guide](https://developers.openai.com/api/docs/guides/evals) — migration guide; datasets from representative inputs, compare against saved results before using scores in CI.
- [OWASP Top 10 for LLM Applications 2025](https://genai.owasp.org/llm-top-10/) — the ten risks cited (prompt injection, improper output handling, system prompt leakage, unbounded consumption, vector and embedding weaknesses).
- [OWASP LLM01 Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) — mitigation list.
- [pgvector README](https://github.com/pgvector/pgvector) — extension setup, operators, HNSW/IVFFlat parameters, filtering, dimension limits.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — Arts. 6, 11, 20, 33 (only the first 100k characters of the page were read; Art. 20 and 33 were within them).
- [CFM Resolução 2.454/2026 (notícia do portal CFM)](https://portal.cfm.org.br/noticias/cfm-normatiza-uso-da-ia-na-medicina) and [Mayer Brown summary](https://www.mayerbrown.com/pt/insights/publications/2026/03/brazilian-cfm-issues-resolution-on-the-use-of-artificial-intelligence-in-medicine) — oversight, responsibility, disclosure, risk classes, in force 180 days after the 27 Feb 2026 publication.
- [Senado: PL 2338/2023](https://www25.senado.leg.br/web/atividade/materias/-/materia/157233) — passed the Senate and sent to the Câmara on 17 Mar 2025; the Câmara status was not confirmed.
