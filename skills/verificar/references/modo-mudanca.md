# Change mode checklist (read when `verificar` runs on a change)

Input: the change folder `forja/changes/<name>/` and the working tree. Output: the change report in `SKILL.md` (scorecard + CRITICAL / WARNING / SUGGESTION). Advisory only: it does not implement, archive or edit artifacts. Respect intentional omissions (`skip_specs: true`, `leve` rigor, no design): mark those checks **Não se aplica**, never invent the missing artifact to get a clean report. **Não verificado** is for applicable checks whose evidence is missing or unusable (artifact unreadable, no requirements parsed, no changed code identifiable); say the reason. Status of artifacts is computed from files: done = exists, not empty, no `<!-- TODO`.

## 0. Load
1. Select the change (name, or inferred, or the only active one, or ask) and announce `Usando a mudança: <name>`.
2. Read from disk: `.forja.yaml`, `proposal.md`, `specs/**/spec.md` (delta), `impact.md`, `design.md`, `tasks.md`, `forja/config.yaml`, and the main specs under `forja/specs/` for every capability named in a delta.
3. Identify the changed code: `git diff <base>...HEAD --stat` for the branch `mudanca/<name>` (base = default branch), plus `git status`. If none can be identified, mark Code-pattern and Design checks Não verificado.
4. Run the default workflow's commands (build, types, lint, tests) when the user asked for the full verification; otherwise cite the latest evidence shown by `aplicar` only if produced in this session, else mark Não verificado.

## 1. Completeness
| Check | How | Finding if it fails |
| --- | --- | --- |
| Task completion | Count `- [x]`/`- [X]` over all `- [ ]`/`- [x]` lines of `tasks.md`; other markers are not done. No checkbox at all: Não verificado | CRITICAL per open task: "Concluir a tarefa X" or "marcar como feita se já implementada" |
| Artifacts present | proposal and tasks always; specs, impact, design as rigor and `.forja.yaml` require | WARNING per missing required artifact |
| Spec coverage, ADDED/MODIFIED | for each requirement search the code for evidence (routes, functions, config, UI text) | CRITICAL "Requisito não encontrado: <name>" |
| Spec coverage, REMOVED | read the baseline requirement in `forja/specs/<capability>/spec.md` (or the archive/git history if already synced); search for the behavior that must be gone | CRITICAL "Requisito removido ainda implementado: <name>" with file:lines; no usable baseline: Não verificado, never counted as passed |
| Spec coverage, RENAMED | check the TO requirement keeps the baseline behavior; do not require code identifiers to be renamed; skip if the TO name is also MODIFIED | CRITICAL "Requisito renomeado sem o comportamento: <TO>" |

## 2. Correctness
| Check | How | Finding |
| --- | --- | --- |
| Requirement to implementation | for each ADDED/MODIFIED requirement record the evidence as `path:line`; compare the code with the requirement's intent and with the MODIFIED wording, not the old one | WARNING "Implementação pode divergir da spec: <detalhe>" |
| Scenario coverage | for each `#### Scenario:` under ADDED/MODIFIED: is the condition handled in code and is there a test that cites or exercises it | WARNING "Cenário sem cobertura: <name>"; no test and no code: CRITICAL when the requirement is security, money or data related |
| Removal-only or rename-only deltas | Requirement mapping and Scenario coverage are Não se aplica; the Completeness REMOVED/RENAMED checks are the evidence | |
| Verification evidence | the tasks' `verificação:` commands that can be re-run cheaply are re-run now | WARNING when a tick has no reproducible evidence |

## 3. Coherence
| Check | How | Finding |
| --- | --- | --- |
| Design adherence | extract each decision of `design.md` ("Decisões") and check the code follows it (library, boundary, data shape, pattern). No design: Não se aplica. Empty design: Não verificado | WARNING "Decisão de design não seguida: <decisão>" with the fix options: change the code or update design.md through `mudanca atualizar` |
| Code pattern consistency | new code against the project's patterns: file naming, folder layout, style, error handling, the `config.yaml` rules | SUGGESTION "Desvio de padrão: <detalhe>" |
| Scope | the diff touches only the files in impact.md section 1 plus tests and docs named in tasks | WARNING for unexplained files |

## 4. Impact coverage (forja addition)
| Check | How | Finding |
| --- | --- | --- |
| Every row of impact.md sections 1 and 2 has a task or an explicit decision (design, "fora do escopo", user answer) | cross-read impact rows with tasks.md | CRITICAL for severity crítico/alto; WARNING for médio; SUGGESTION for baixo |
| Department tasks included | each "Tarefas a incluir" item of section 3 exists in tasks.md | WARNING per missing item |
| Data and migration (section 4) and security (section 5) items implemented | evidence per item; migrations reversible per `migracoes-banco` | CRITICAL when absent for data or security |
| Tests required (section 6) exist | tests for the named scenarios | WARNING |
| Rows marked "a confirmar" | list them as open | SUGGESTION |
| Deploy and rollback (section 8) | exists as a task or a note for `lancar` | WARNING |

## 5. Docs coverage (forja addition)
| Check | How | Finding |
| --- | --- | --- |
| Docs table (section 7) has an owner | each row maps to a task or to the archive step (`arquivar` will do it) | SUGGESTION when left for archive; WARNING if a row targets docs that tasks claim as done but the file is unchanged |
| Docs promised in tasks changed in the diff | `git diff --stat -- docs README.md` | WARNING per missing doc |
| New environment variables, commands, endpoints, runbooks mentioned somewhere in docs or tasks | grep the diff for new env vars, routes, scripts | WARNING if undocumented anywhere |
| Release note source | proposal has Por quê / O que muda | SUGGESTION if empty |

## 6. Report and archive readiness
Count findings per dimension. Final assessment: any CRITICAL: "N problema(s) crítico(s): corrigir antes de arquivar"; only WARNING: "sem críticos, N avisos: pode arquivar com ressalvas"; none: "tudo certo, pronto para arquivar". Not verified checks are listed with their reason and do not block, they only limit the report. Hand CRITICAL items to `aplicar` (tasks) or `mudanca atualizar` (artifacts), failures with unknown cause to `diagnosticar`.
