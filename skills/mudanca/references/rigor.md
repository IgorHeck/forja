# Rigor levels and design-required rules

Rigor is proposed by the triage (`diretor`) or by `propor`; the user may override in one word ("leve", "padrao", "completo"). Stored in `.forja.yaml`.

| Rigor | When | Artifacts | Departments |
| --- | --- | --- | --- |
| `leve` | small, local, no behavior contract change: copy fix, small bug, config tweak, up to ~3 files | `proposal.md` (5-10 lines) + `tasks.md`. No specs, impact or design files | none |
| `padrao` | a feature or behavior change in one area | proposal, specs (delta), impact, design only when required (below), tasks | only those whose signals appear, max 6 |
| `completo` | touches auth, money, personal or health data, tenants, public API, production data migrations, or more than 3 areas | everything; design required; decisions go to the user before tasks | plan mode, max 15; `mentor` consolidates |

## Choosing the level

1. Start from the triage result; otherwise from the size: one sentence of "what changes" and up to 3 files is `leve`.
2. Any `rigor.always_completo` signal in the config, or any trigger in the `completo` row, forces `completo`. Say which signal did it.
3. When two levels fit, take the higher if the change is hard to undo (data, money, legal), the lower otherwise.
4. Rigor may be raised during the work (a `leve` change that turns out to touch migrations becomes `padrao` or `completo`): update `.forja.yaml`, create the missing artifacts, tell the user. Lowering needs the user's yes and keeps already written artifacts.

## Skipped artifacts in status

- `leve`: impact and design are `skipped`; specs `skipped` too unless the proposal lists capabilities.
- `skip_specs: true`: specs `skipped`. Allowed only when no observable behavior changes (pure refactor, tooling, docs). Never to avoid writing a hard spec.

## When design.md is required

Required at `completo`. At `padrao`, required when ANY holds:
1. cross-cutting change (touches 3 or more modules/layers, or a shared library used by many);
2. a new external dependency (library, service, provider, queue);
3. a data model change (new table or column, index on a large table, constraint change);
4. security, performance or migration complexity (auth flow, tenant isolation, locking, backfill, rollout in steps);
5. ambiguity where choosing the approach before coding avoids rework.

Otherwise skip it and write one line in impact.md section 8 or 9: "design dispensado: <reason>". Never leave a silent gap.

## Cost of each level (guide the user)

| Level | Typical planning cost | Typical files |
| --- | --- | --- |
| leve | 1 short message | 2 |
| padrao | 5-6 artifacts, up to 6 department notes | 4-7 |
| completo | up to 15 department notes + mentor + user decisions | 5-10+ |

Say the cost before dispatching departments; the user can cut the list.
