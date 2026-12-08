---
name: verificar
description: "Evidence before claims: before saying done, fixed or passing, runs build, type check, lint, tests, secret scan and a diff review, and returns a PASSOU/FALHOU report where a phase that could not run is NÃO VERIFICADO, never passed. No success claim without the command and its output. Ideally run by an agent that did not write the code. Triggers: verificar, verificar a mudança, está pronto?, terminou?, conferir, rodar tudo, antes de commitar, verify, is it done, check before commit, pre-commit check, prove it works. Change mode: with a change name it also checks Completeness, Correctness, Coherence, Impact and Docs coverage of forja/changes/<name>/ and reports CRITICAL, WARNING, SUGGESTION with a scorecard (advisory). Not for: finding the cause of a failure (diagnosticar), reviewing design quality (revisar), deploy readiness (lancar)."
license: MIT
metadata:
  role: tool
  department: qualidade
  argument-hint: "[change-name] (no argument: verifies the current working tree; a change name or \"mudança\" switches to change mode)"
  forja-version: "0.2.0"
---

# Verification Before Completion

The last gate before any claim of success. The outcome: a report that says exactly which checks ran, what they printed and which could not run.

## When to use
- Before saying "done", "fixed", "passing" or "works", and before committing, pushing or opening a PR.
- After an agent or subagent reports success (verify independently).
- At the end of a plan step, before starting the next.

**Not for:** discovering why something fails (`diagnosticar`); judging design (`revisar`); production readiness, migrations and rollback (`lancar`); deep security audit (`seguranca`).

## Modes of use
- **Default (completion verification):** the workflow below, on the current working tree.
- **Change mode:** when the user names a change or says "verificar a mudança", or when `aplicar` has finished all tasks. It runs the default phases and then the change checklist in `references/modo-mudanca.md`. It is advisory: it reports, it never edits artifacts, implements or archives.

## Core principles
1. Evidence before assertions: a claim is valid only with a command run in this turn and its output read.
2. Confidence is not evidence; "should work" means it was not run.
3. A check that could not run is reported as not verified, never silently skipped.
4. A different command proves a different claim: lint does not prove the build, a build does not prove behaviour.
5. The verifier trusts nothing it did not see: agent reports are checked against the actual diff.

## Workflow
1. Detect the commands from the project: `package.json` scripts, `Makefile`, CI workflow (`.github/workflows`), Maven/Gradle wrappers, `pyproject.toml`, `go.mod`, `*.csproj`. Use the project's own names; do not invent scripts. Shortcut: `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-check.mjs" --simular` lists what forja would run per module (monorepos included); without `--simular` it runs build, types, lint, tests, secret scan, debug-leftover scan and diff, and prints the report table below (`--cobertura` adds coverage, `--continuar` does not stop at the first red, `--json` for machines). Compare its plan with CI and add what CI runs that it missed.
2. Run the phases in this order, each fully and fresh, stopping to report at the first red when later phases depend on it: install state, build, type check, lint, unit tests, integration or e2e tests (if present and runnable), secret scan, diff review.
3. Read the whole output and the exit code, count failures, do not trust a summary line alone.
4. Check the claim itself: for a bug fix, run the original symptom; for a feature, walk the acceptance criteria line by line against the spec or plan.
5. Review the diff (`git status`, `git diff`): only intended files changed, no debug leftovers, no stray files, no secrets.
6. Emit the report.

## Workflow (change mode)
1. Select the change (name given, inferred, the only active one under `forja/changes/`, or ask) and announce `Usando a mudança: <name>`. Read all artifacts from disk.
2. Run the default workflow (steps 1-5) so the code-level phases have fresh evidence.
3. Walk `references/modo-mudanca.md` in order: **Completeness** (tasks done, spec coverage per delta section), **Correctness** (requirement to implementation evidence as `path:line`, scenario coverage with tests), **Coherence** (design adherence, code patterns), then **Impact coverage** (every row of impact.md has a task or an explicit decision) and **Docs coverage** (the docs table has an owner, promised docs changed).
4. Classify each finding CRITICAL (blocks archiving: open task, requirement not found, removed behavior still present, critical/high impact without task), WARNING (should fix: divergence, scenario without test, design not followed) or SUGGESTION (pattern deviation, small gaps). Every finding has a concrete recommendation with `path:line` when possible.
5. Respect intentional omissions (`skip_specs`, `leve`, no design): those checks are Não se aplica, not failures. A check with unusable evidence is Não verificado with the reason.
6. Emit the change report below. Suggest `aplicar` for CRITICAL tasks, `mudanca atualizar` for artifact defects, then `arquivar` when there is no CRITICAL.

Change report format, in the config language:

```markdown
## verificar — mudança <name>
| Dimensão | Estado |
| --- | --- |
| Completude | 8/9 tarefas · 5/6 requisitos com evidência |
| Correção | 5/6 requisitos mapeados · 9/11 cenários cobertos |
| Coerência | design seguido · 1 desvio de padrão |
| Impacto | 7/8 linhas com tarefa |
| Documentação | 2/3 linhas com dono |
**Resultado:** N crítico(s), N aviso(s), N sugestão(ões)
### CRÍTICO
1. Tarefa 3.2 aberta — concluir ou marcar se já implementada (tasks.md:14)
### AVISO
1. Cenário "horário ocupado" sem teste — adicionar teste em tests/reagendar.test.ts
### SUGESTÃO
1. Nome de arquivo foge do padrão: src/Reagendar.ts → src/reagendar.ts
**Avaliação:** corrigir os críticos antes de arquivar | pode arquivar com ressalvas | pronto para arquivar
```

## Rules
1. Never write "works", "done", "fixed" or "all tests pass" without the command and result in the same message. Words like "should", "probably", "seems" are forbidden in the final status.
2. Run the full command, not a partial one: a single test file does not prove the suite.
3. A phase that cannot run (no script, missing database, no network, no credentials) is `NÃO VERIFICADO` with the reason. The overall status can then be at most `PASSOU PARCIAL`.
4. Never mark a phase as passed from a previous run or from CI of an older commit; the code may have changed.
5. A regression test is verified red-green: with the fix reverted it must fail, with the fix restored it must pass.
6. Secret scan: search the diff and new files for private keys, tokens and `.env` content (for example `git diff` filtered for `BEGIN PRIVATE KEY`, `AKIA`, `sk_live`, `password=`), and use `gitleaks` or `git-secrets` when installed. Any hit is FALHOU and the value is never printed in full.
7. Do not fix failures inside this skill beyond trivial formatting; report them and hand to `diagnosticar`. If you do fix, re-run every phase.
8. When a subagent says it finished, check `git diff` and re-run the commands yourself.
9. Never "verify" production or a paid external service with live calls; use staging, a test mode or report NÃO VERIFICADO and ask the user.
10. Never skip hooks or checks (`--no-verify`) to get a green result.
11. Report format, in the user's language:

```markdown
## verificar — relatório
**Resultado:** PASSOU | FALHOU | PASSOU PARCIAL
| Fase | Comando | Resultado | Evidência |
| --- | --- | --- | --- |
| Build | `npm run build` | PASSOU | exit 0 |
| Tipos | `npx tsc --noEmit` | FALHOU | 3 erros, src/a.ts:12 |
| Testes | `npm test` | NÃO VERIFICADO | banco de teste indisponível |
**Requisitos:** <critério> — atendido | não atendido | não verificado
**Próximo passo:** <uma linha>
```

12. In change mode the report is advisory: never edit artifacts, tick tasks, implement fixes or archive from here; a missing optional artifact is not a finding.
13. In change mode every CRITICAL or WARNING cites the artifact line (requirement, scenario, task, impact row) and the code evidence or its absence; "not found" means the search was done and the terms searched are named.

## Anti-patterns
- "Linter passed, so it builds."
- Reporting the last green CI run of the previous commit.
- Running only the tests you wrote for this change and calling the suite green.
- Trusting "the agent said it passed".
- Expressing satisfaction ("Perfect!") before the output is read.
- Committing first and verifying after.
- In change mode: inventing a design or spec artifact the rigor skipped, or treating a keyword hit in `forja/` or docs as implementation evidence.

## Handoffs
- To `diagnosticar`: any FALHOU whose cause is not obvious.
- To `revisar`: step 8 is a light diff check; a real review is that skill.
- To `lancar`: after PASSOU, the deploy checklist.
- To `git-seguro`: committing and pushing after a green report.
- To `arquivar`: after change mode with no CRITICAL; to `aplicar` and `mudanca atualizar`: CRITICAL tasks and artifact defects.
- From `tdd`, `aplicar`, `desembaracar`: each step ends here.
- To `corrigir-build` (agent `resolvedor-build`): a red build or typecheck; to `cobertura-testes`: coverage below the agreed gate.
- The `verificador` agent runs this skill in a fresh context; `scripts/forja-check.mjs` is its deterministic engine and shares secret and debug patterns with the `bash-guard`, `edit-guard` and `stop-check` hooks (`scripts/lib/patterns.mjs`).

## Sources
- [Superpowers: verification-before-completion](https://github.com/obra/superpowers) (MIT; local clone novos/obra_superpowers) — iron law, gate function, common-failures table; paraphrased.
- [ECC: verification-loop](https://github.com/affaan-m/ECC) (MIT; local clone repos/affaan-m_ECC) — phase list and PASS/FAIL report idea.
- [Git: git-diff documentation](https://git-scm.com/docs/git-diff) — reviewing the working tree diff.
- [OpenSpec: openspec-verify-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-verify-change/SKILL.md) (MIT, Fission AI; read) — the three dimensions (completeness, correctness, coherence), CRITICAL/WARNING/SUGGESTION severities, REMOVED/RENAMED handling, advisory stance; the Impact and Docs coverage checks are forja additions.
- [GitHub Actions: workflow syntax](https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions) — where the project's CI commands live (page not fetched this session; open question).
