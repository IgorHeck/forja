# Delta-to-main spec merge (read when assessing or executing the sync)

Main specs live in `forja/specs/<capability>/spec.md`. Deltas live in `forja/changes/<name>/specs/<capability>/spec.md`. `<capability>` may be a path such as `identity/user-auth`; keep the full path when resolving the main spec. Keywords stay in English exactly as OpenSpec uses them so the folder stays compatible.

## 1. Assess (per capability, before asking the user)
Parse the delta into four groups: ADDED, MODIFIED, REMOVED, RENAMED. Match requirements by the normalized heading: the text after `### Requirement:`, trimmed, compared case-sensitively. A similar-looking name is not a match; a rename belongs under RENAMED.

| Situation | Class | What to tell the user |
| --- | --- | --- |
| Main spec missing, delta has MODIFIED or RENAMED | blocked | only ADDED can create a new spec; there is no requirement to modify |
| Main spec missing, delta REMOVED-only, `retire_capabilities: true` | already synced | already retired, nothing to remove |
| Main spec missing, delta REMOVED-only, no marker | blocked | no main spec to remove from |
| Main spec missing, delta has no ADDED | blocked | nothing to create |
| Main spec missing, delta has ADDED (and maybe REMOVED) | needs sync | new main spec will be created; REMOVED entries are ignored with a warning |
| Main spec exists, a MODIFIED or REMOVED or FROM name is not found | blocked | name the missing requirement; likely typo or earlier sync |
| Main spec exists, every delta entry already present as stated | already synced | |
| Main spec exists, anything else | needs sync | list +added, ~modified, -removed, renamed |
| Delta empty or with no parseable requirement | blocked | unusable delta |
Already-synced check: ADDED present; MODIFIED text and scenarios equal to the delta; REMOVED absent; RENAMED present under the new name only.

## 2. Merge rules (execute only after confirmation)
Apply in this order per capability: RENAMED, REMOVED, MODIFIED, ADDED (so a renamed requirement can also be modified, and an added one never collides).
- **RENAMED** `FROM`/`TO`: retitle the heading, keep the body. If the same TO name appears under MODIFIED, apply the MODIFIED body after the retitle.
- **REMOVED**: delete the whole requirement block (heading to the line before the next `### Requirement:` or `##`). If it was the last requirement see rule 5 of SKILL.md (retire only with `retire_capabilities: true`).
- **MODIFIED**: replace the whole block with the delta block. Scenarios in the main spec that the delta omits are lost by design, so the delta must carry them all; if the delta has fewer scenarios than the main spec, show the list of dropped ones and ask.
- **ADDED**: append after the last requirement of `## Requirements`. If the name already exists, treat it as MODIFIED and say so.
- Everything the delta does not mention (other requirements, Purpose, title, order, comments) stays byte for byte.
- New capability: create `forja/specs/<capability>/spec.md` as `# <capability> Specification`, `## Purpose` (the delta's Purpose verbatim; if absent write `TBD` and warn, it is a 50+ character field), `## Requirements` with the ADDED blocks. Never write an empty `## Requirements`.

## 3. Verify (before moving anything)
1. New spec starts with `# <capability> Specification`; an existing title and Purpose are unchanged.
2. No line starts with `## ADDED Requirements`, `## MODIFIED Requirements`, `## REMOVED Requirements` or `## RENAMED Requirements`.
3. Every requirement is `### Requirement:` with SHALL/MUST text and at least one `#### Scenario:` (exactly four `#`) with WHEN/THEN.
4. Re-run the assessment against all capabilities that have a delta (not only the ones touched): each must read already synced.
5. Any failure: report the difference, do not archive; nothing has moved.

## 4. Worked examples
Main spec `forja/specs/agendamento/spec.md` before:
```markdown
# agendamento Specification
## Purpose
Marcação, cancelamento e consulta de horários de atendimento da clínica.
## Requirements
### Requirement: Cancelar consulta
O sistema SHALL permitir cancelar uma consulta até 2 horas antes do horário.
#### Scenario: Cancelamento dentro do prazo
- **WHEN** o paciente cancela 3 horas antes
- **THEN** a consulta fica cancelada e o horário volta a ficar livre
#### Scenario: Cancelamento fora do prazo
- **WHEN** o paciente cancela 1 hora antes
- **THEN** o sistema recusa e informa o prazo
### Requirement: Listar horários livres
O sistema SHALL listar os horários livres de um profissional por dia.
#### Scenario: Dia com horários livres
- **WHEN** a recepção consulta o dia 10
- **THEN** os horários livres aparecem em ordem
```
Delta `forja/changes/add-reagendamento/specs/agendamento/spec.md`:
```markdown
## ADDED Requirements
### Requirement: Reagendar consulta
O sistema SHALL permitir mover uma consulta para outro horário livre do mesmo profissional.
#### Scenario: Horário livre
- **WHEN** o paciente escolhe um horário livre
- **THEN** a consulta muda de horário e o antigo fica livre
## MODIFIED Requirements
### Requirement: Cancelar consulta
O sistema SHALL permitir cancelar uma consulta até 4 horas antes do horário.
#### Scenario: Cancelamento dentro do prazo
- **WHEN** o paciente cancela 5 horas antes
- **THEN** a consulta fica cancelada e o horário volta a ficar livre
#### Scenario: Cancelamento fora do prazo
- **WHEN** o paciente cancela 3 horas antes
- **THEN** o sistema recusa e informa o prazo
## RENAMED Requirements
- FROM: `### Requirement: Listar horários livres`
- TO: `### Requirement: Consultar disponibilidade`
```
Result: `Cancelar consulta` is replaced whole (both scenarios present in the delta, so nothing is lost); `Consultar disponibilidade` is the old block retitled with its body and scenario intact; `Reagendar consulta` is appended; title and Purpose untouched; no delta header remains. Order of application: rename, modify, add.

REMOVED example: delta `## REMOVED Requirements` with `### Requirement: Cancelar consulta`, `**Reason**: cancelamento passa a ser só pela recepção`, `**Migration**: usar o fluxo de reagendamento`. The whole `Cancelar consulta` block (statement and both scenarios) is deleted; other requirements stay. The Reason and Migration notes are not copied to the main spec (they live in the archived change). If this were the only requirement and `retire_capabilities` is not `true`, stop for this capability.

MODIFIED that looks partial (warn): the delta for `Cancelar consulta` carries one scenario while the main spec has two. Show "cenário `Cancelamento fora do prazo` seria perdido" and ask: complete the delta (via `mudanca atualizar`) or confirm the removal.

New capability: no `forja/specs/notificacao-whatsapp/`. Delta:
```markdown
## Purpose
Envio de lembretes de consulta ao paciente por WhatsApp e registro de entrega.
## ADDED Requirements
### Requirement: Lembrete de consulta
O sistema SHALL enviar um lembrete 24 horas antes da consulta.
#### Scenario: Lembrete enviado
- **WHEN** faltam 24 horas para a consulta
- **THEN** o paciente recebe a mensagem
```
Creates `# notificacao-whatsapp Specification` with the Purpose copied and `## Requirements` holding the block. If the same delta also had `## MODIFIED Requirements`, the capability is blocked instead.
