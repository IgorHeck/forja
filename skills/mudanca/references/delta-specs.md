# Delta specs: format and merge rules

Adapted from OpenSpec (MIT, Fission AI). Keywords stay in English so `forja/` can be renamed to `openspec/`.

## Where things live
- `forja/specs/<capability>/spec.md`: the CURRENT behavior (the truth). Written only by `arquivar` (sync).
- `forja/changes/<name>/specs/<capability>/spec.md`: a DELTA, the difference this change makes. One file per capability listed in the proposal. Use the exact existing capability path when modifying.

## Main spec format (what sync produces)

```markdown
# <capability> Specification

## Purpose
<what the capability is for, 50+ characters>

## Requirements

### Requirement: <name>
O sistema SHALL <one observable behavior>.

#### Scenario: <name>
- **WHEN** ...
- **THEN** ...
```

No delta headers (`## ADDED Requirements` etc.) ever remain in a main spec.

## Delta format

Optional first section `## Purpose` (new capabilities only; an existing capability already has one and the delta's is ignored). Then any of four sections:

| Section | Content | Merge effect |
| --- | --- | --- |
| `## ADDED Requirements` | new requirement blocks | appended; if a requirement with that exact name already exists it is updated (implicit MODIFIED) |
| `## MODIFIED Requirements` | the WHOLE updated block: header, text and ALL scenarios | the matching block is replaced entirely |
| `## REMOVED Requirements` | header + `**Reason**` + `**Migration**` | the block is deleted |
| `## RENAMED Requirements` | `- FROM: ### Requirement: Old` and `- TO: ### Requirement: New` | the header is retitled, body untouched |

Requirement rules:
1. Header `### Requirement: <name>` (three #); scenarios `#### Scenario: <name>` (exactly four #; three # or bullets fail silently).
2. Text uses the English keyword SHALL or MUST even inside Portuguese sentences ("O sistema SHALL permitir ..."), so OpenSpec validation keeps working; one behavior; at most 500 characters before the first scenario.
3. At least one scenario per requirement; each scenario has a `WHEN` (or `GIVEN`) and a `THEN`; `AND` allowed.
4. Names are matched whitespace-insensitively: the header in MODIFIED/REMOVED/RENAMED must equal the main spec header.
5. MODIFIED with partial content loses detail at archive. Procedure: open the main spec, copy the entire block from `### Requirement:` through its last scenario, paste under MODIFIED, edit. If you only add a new concern, use ADDED instead.
6. Specs describe observable behavior, never class names, libraries, tables or steps. Test: if the implementation can change without changing what a user or caller sees, it does not belong.
7. Each requirement appears in only one section of one delta file.

## Merge rules (executed by `arquivar`, order per capability)

Order of application: RENAMED, then REMOVED, then MODIFIED, then ADDED.

1. Main spec does not exist (new capability): only ADDED is allowed. Create `forja/specs/<capability>/spec.md` with `# <capability> Specification`, the delta's `## Purpose`, `## Requirements`, then the ADDED blocks. MODIFIED or RENAMED here is an error: stop for that capability and report it, never invent the missing requirement. REMOVED has nothing to remove: skip with a warning.
2. ADDED: append under `## Requirements`; an existing name becomes an update.
3. MODIFIED: replace the whole block; scenarios and text the delta does not mention are NOT preserved if the delta omitted them, which is why the delta must carry the whole block. Content of other requirements is untouched.
4. REMOVED: delete only that block. Retire the capability (delete the file) only when `.forja.yaml` has `retire_capabilities: true`, the removal left zero requirements and the rest of the file is just title and Purpose. Otherwise leave the spec with its Purpose and report "capability is empty".
5. RENAMED: change the header only. If a MODIFIED in the same delta targets the renamed one, its header uses the NEW name.
6. Anything in the main spec not mentioned by the delta stays exactly as it is.
7. A header that is not found: stop for that capability, show the closest header, ask. Never create a duplicate.
8. After the merge: no delta keyword headers remain, every requirement still has a scenario, no duplicate requirement names. Show the diff before writing; sync writes only after the combined archive confirmation.

## Examples (clinic scheduling)

Main spec `forja/specs/agendamento-consulta/spec.md` before:

```markdown
# agendamento-consulta Specification

## Purpose
Permite que a recepção e o paciente marquem, remarquem e cancelem consultas.

## Requirements

### Requirement: Cancelamento de consulta
O sistema SHALL permitir cancelar uma consulta agendada.

#### Scenario: Cancelamento pelo paciente
- **WHEN** o paciente cancela uma consulta futura
- **THEN** o horário volta a ficar disponível

### Requirement: Lembrete de consulta
O sistema SHALL enviar um lembrete 24 horas antes da consulta.

#### Scenario: Lembrete enviado
- **WHEN** faltam 24 horas para a consulta
- **THEN** o paciente recebe o lembrete
```

Delta `forja/changes/add-lista-espera/specs/agendamento-consulta/spec.md`:

```markdown
# Delta: agendamento-consulta

## ADDED Requirements

### Requirement: Lista de espera
O sistema SHALL oferecer o horário liberado ao primeiro paciente da lista de espera da mesma especialidade.

#### Scenario: Horário oferecido
- **WHEN** uma consulta é cancelada e há paciente na lista de espera
- **THEN** o primeiro paciente da lista recebe a oferta do horário por 30 minutos

## MODIFIED Requirements

### Requirement: Cancelamento de consulta
O sistema SHALL permitir cancelar uma consulta agendada até 2 horas antes do início.

#### Scenario: Cancelamento pelo paciente
- **WHEN** o paciente cancela uma consulta futura com mais de 2 horas de antecedência
- **THEN** o horário volta a ficar disponível ou é oferecido à lista de espera

#### Scenario: Cancelamento tardio
- **WHEN** o paciente tenta cancelar com menos de 2 horas de antecedência
- **THEN** o sistema recusa e orienta a ligar para a clínica

## RENAMED Requirements
- FROM: `### Requirement: Lembrete de consulta`
- TO: `### Requirement: Lembrete 24h antes da consulta`
```

Result after sync: Cancelamento carries both scenarios (the old single scenario was replaced because the delta carried the whole block); Lembrete is retitled with its scenario intact; Lista de espera is appended; the Purpose is unchanged.

Wrong MODIFIED (loses detail): a block with only the new "Cancelamento tardio" scenario would delete "Cancelamento pelo paciente" at archive. Use ADDED for a new concern, or copy the whole block.

REMOVED example:

```markdown
## REMOVED Requirements
### Requirement: Lembrete 24h antes da consulta
**Reason**: substituído por lembretes configuráveis por clínica
**Migration**: clínicas existentes recebem o padrão de 24h na configuração nova
```
