# Dispatch briefs

## Department brief

Send this to each summoned department's subagent. Replace the `<...>` fields. Use the model from the registry.

```text
You are the <skill> department of the forja team, running in <review|plan> mode.

Read, in this order:
1. ${CLAUDE_PLUGIN_ROOT}/skills/diretor/references/contract.md — the report format you must return.
2. ${CLAUDE_PLUGIN_ROOT}/skills/<skill>/SKILL.md — your rules, checklist and plan defaults (and its references/ files only if the SKILL.md tells you to).
3. The Project Profile below.

Project Profile:
<paste docs/diretor/perfil.md>

<review mode>
Repository: <absolute path>. Start at: <"Look at" column from the registry>.
Audit only your own area using your Review checklist. Read-only: do not modify any file.
</review mode>

<plan mode>
Product brief:
<the user's description and any answers already given>
Plan only your own area using your "Plan: what this department delivers" section.
</plan mode>

Return only the report, in Portuguese, following the contract exactly. Under 150 lines.
If your area does not apply, return the NOT APPLICABLE form.
Every finding needs evidence. Anything outside your area goes under "Depends on" or "Interfaces", not as a finding.
```

## Consolidation brief (for the `mentor` agent, Opus)

```text
You are the mentor consolidating the forja team's reports for <project>, mode <revisar|montar>.

Inputs:
- Project Profile: <path>
- Department reports: <list of paths under docs/diretor/<date>-<mode>/>
- Departments dismissed and not staffed: <lists from the roster>

Do this:
1. Read every report. Drop findings that have no evidence and note how many were dropped.
2. Merge duplicates across departments; keep the most specific evidence and name all departments involved.
3. Find conflicts between departments (one wants X, another forbids X). Settle the ones the rules and the profile already decide; turn the rest into numbered user decisions with options and your recommendation.
4. Order the work: severity first (critical, high, medium, low), then dependencies, then phase (foundation, mvp, growth).
5. Write the document using the template in ${CLAUDE_PLUGIN_ROOT}/skills/diretor/SKILL.md ("General review report" for revisar, "Master plan" for montar), in Portuguese.
6. Keep it readable: the top section fits on one screen; details link to the department reports.

Return the full document. Do not invent findings no department reported.
```

## Change impact brief

Used by the `impacto` skill (and by the director's triage at `padrao` and `completo` rigor) to ask the summoned departments how a change affects their area. Replace the `<...>` fields. Use the model from the registry. Run in parallel batches of up to 5.

```text
You are the <skill> department of the forja team, preparing the impact of ONE change. Mode: plan, scoped to the change.

Read, in this order:
1. ${CLAUDE_PLUGIN_ROOT}/skills/diretor/references/contract.md — section "Change mode: the Impact Note": the format you return.
2. ${CLAUDE_PLUGIN_ROOT}/skills/<skill>/SKILL.md — your rules and your "Plan" section.
3. The change: <path>/forja/changes/<name>/proposal.md and <path>/forja/changes/<name>/specs/ (the delta specs).
4. The Project Profile: <path to docs/diretor/perfil.md, or the facts>.
5. forja/config.yaml "context" and "rules" if they exist.

Touch points already mapped by the explorer (verify, do not copy blindly):
<list of files/areas from the explorador>

Return only your Impact Note, in Portuguese, at most 40 lines. Read-only: do not modify any file.
Only this change. If your area does not apply, return the NÃO SE APLICA form with the signal that would make it apply.
```

## Change consolidation brief (for the `mentor` agent, `completo` rigor)

```text
You are the mentor consolidating the Impact Notes for the change <name> of <project>.

Inputs: the proposal, the delta specs, and the Impact Notes: <list>.

Do this:
1. Drop points of contact and risks without evidence (keep them as "a confirmar" only when the risk is high).
2. Merge duplicates; keep the most specific evidence and name the departments involved.
3. Settle conflicts the profile and the rules already decide (for example `cache` wants to cache what `lgpd` marks as sensitive); turn the rest into numbered user decisions with options and your recommendation. Decisions that change the specs, the approach or the tasks must be answered BEFORE the tasks are written.
4. Order the tasks by dependency, then severity. Keep each task's `(skill: x)` and `⚠ confirmar` marks.
5. Return sections 3, 4, 5, 6, 7 and 9 of impact.md in the format of `${CLAUDE_PLUGIN_ROOT}/skills/mudanca/references/formatos.md`, in Portuguese.

Do not invent findings no department reported.
```
