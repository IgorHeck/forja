# forja department contract

Every forja skill is a **department**. The `diretor` skill can summon any department in one of three modes. This file defines those modes and the exact report formats, so the director can merge the answers of many departments into one plan.

A skill that follows this contract MUST implement all three modes, even when one of them is short.

## The three modes

| Mode | Who triggers it | What the department does | Output |
| --- | --- | --- | --- |
| `build` | The user, directly (`/forja:<skill> ...`) or the director after a plan is approved | Does the work: designs, writes code or config, creates files | The work itself + a short summary |
| `review` | The director (`/forja:diretor revisar`) or the user (`/forja:<skill> review`) | Audits an existing system **only for its own area** and says what is missing, wrong or risky | A **Review Report** (format below) |
| `plan` | The director (`/forja:diretor montar`) or the user (`/forja:<skill> plan`) | Acts as the head of its department on a new project or feature and says what its area must deliver | A **Department Plan** (format below) |

When the skill is invoked without a mode, infer it: an existing codebase + "check/audit/review" → `review`; a description of something to build + "plan/what do I need" → `plan`; otherwise `build`.

## Inputs the director passes

The director always passes a **Project Profile** (see `profile.md`). A department MUST read it before looking at the code, and MUST NOT ask the user questions the profile already answers. In `review` mode it also gets the repository path; in `plan` mode it gets the product brief.

## Applicability first

Every report starts by deciding whether the department applies. If it does not apply, the report is three lines: status `NOT APPLICABLE`, the reason, and the signal that would make it apply later (for example: "applies once the system stores files uploaded by users"). Never invent work to look useful.

## Review Report format

Write the report in the user's language (Portuguese for this user). Keep identifiers, paths and code in their original form.

```markdown
## <skill-name> — review

**Status:** OK | ATTENTION | CRITICAL | NOT APPLICABLE
**Scope checked:** <what was inspected: folders, files, configs, services>
**Summary:** <2–3 sentences: the state of this area and the single most important thing to do>

### Findings
1. **<short title>** — severity: critical | high | medium | low
   - **Evidence:** `path/to/file.ts:42` (or the config, command output or absence that proves it)
   - **Risk:** <what goes wrong, for whom, how likely>
   - **Action:** <the smallest change that fixes it>
   - **Effort:** S (< 1 day) | M (1–3 days) | L (> 3 days)
   - **Depends on:** <other forja skills, or "none">

### What is already good
- <keep it short; only things worth preserving>

### Not checked
- <anything that mattered but could not be verified, and why>
```

Severity scale (shared by all departments, so the director can sort them together):

- **critical** — data loss, legal exposure, security breach, or the system cannot run in production. Fix before anything else.
- **high** — will cause an incident or block growth soon; fix in the current cycle.
- **medium** — real cost or risk, but can be scheduled.
- **low** — improvement; do when touching the area.

Rules for findings: every finding has evidence; no evidence, no finding. A finding names one problem. Do not repeat findings that belong to another department; mention the handoff instead.

## Department Plan format

```markdown
## <skill-name> — plan

**Applies:** yes | no | later (<trigger>)
**Goal for this area:** <one sentence tied to the product brief>

### Decisions the user must make
1. <question> — options: A / B — recommendation: <A, because ...>

### Deliverables
- <concrete artifact: table, endpoint, workflow, document, config> — acceptance: <how we know it is done>

### Tasks
| # | Task | Depends on | Effort | Phase |
| --- | --- | --- | --- | --- |
| 1 | <task> | <task # or other skill> | S/M/L | foundation / mvp / growth |

### Risks
- <risk> — mitigation: <...>

### Interfaces with other departments
- needs from <skill>: <...>
- provides to <skill>: <...>
```

Phases are shared by all departments: **foundation** (must exist before the first real user), **mvp** (first release), **growth** (after launch). The director orders the master plan by these phases.

## Writing rules for every report

1. Lead with the answer. The first line after the status says what matters most.
2. Concrete over generic: file paths, table names, numbers, limits, dates.
3. No filler, no praise, no repetition of the profile back to the user.
4. Recommend one option when asking a decision, and say why in one line.
5. Stay inside the department. Cross-area issues go to "Depends on" or "Interfaces".
6. If the evidence is not available (no repository access, no config), say so under "Not checked" instead of guessing.

## Change mode: the Impact Note

When the director (or the `impacto` skill) is preparing a **change** (a feature or modification of an existing system, see the `mudanca` skill), it summons only the departments whose signals appear in the proposal. Each one runs its `plan` mode **scoped to the change** and returns an **Impact Note**, not a full Department Plan. The Impact Note is what lands in the "Contribuição por setor" section of `impact.md`.

```markdown
## <skill-name> — status: OK | ATENÇÃO | CRÍTICO | NÃO SE APLICA
- Pontos de contato: <arquivo/área — evidência (arquivo:linha ou comando)>
- Riscos: <risco — severidade (crítico/alto/médio/baixo) — mitigação>
- Decisões do usuário: <pergunta — recomendação>
- Tarefas: <tarefa pequena com verificação> (skill: <name>)
- Docs afetados: <destino — o que atualizar>
```

Rules for an Impact Note:

1. At most 40 lines. Only this change: do not review the whole area.
2. Read the proposal, the delta specs and the Project Profile first; read code only where the change will touch it.
3. Same severity scale as the Review Report. A point of contact without evidence is written as "a confirmar".
4. Every task names its owner skill with `(skill: <name>)` so that `aplicar` loads that department's rules before editing. Tasks that touch production, money, legal documents, personal data or deletion carry `⚠ confirmar`.
5. "Docs afetados" uses only the valid destinations: `forja/specs`, `docs/arquitetura`, `docs/decisoes`, `docs/api`, `docs/runbooks`, `docs/guias`, `docs/glossario`, README, notas-cliente.
6. A department that does not apply returns `NÃO SE APLICA` and one line saying what would make it apply.
7. Read-only: an Impact Note never changes files.
