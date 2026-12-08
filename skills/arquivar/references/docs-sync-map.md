# Docs sync map (read when building the docs plan)

Rule: archive pushes each artifact to the destination below, editing only the named section and showing a diff. The row of `impact.md` section 7 ("Documentação afetada") is the primary source; this map completes it with what the artifacts imply. Anything the manual does not have yet is created from `documentar` templates (`../../documentar/references/templates.md`) only after the user confirms that exact file. Facts always carry their source (`path:line` or the archived change path). Detail in own words, in the language of `forja/config.yaml`.

| Source in the change | Destination | Exact target | Edit style |
| --- | --- | --- | --- |
| `specs/<cap>/spec.md` deltas | `forja/specs/<cap>/spec.md` | Requirements | intelligent merge, see `sync-merge.md` |
| `design.md` "Decisões" (costly, cross-cutting, contested) | `docs/decisoes/NNNN-<titulo>.md` and the table in `docs/09-decisoes.md` | new MADR file; one row in the index | create, never edit an accepted record; supersede the old one when replaced (old gets `superseded by NNNN`) |
| `impact.md` 1 and `design.md` Contexto: new module, container, integration, folder | `docs/05-estrutura.md` and `docs/03-contexto.md` | folder map line, C4 container diagram, external-systems table | add or edit one row or one diagram element; keep the diagram under about 12 elements |
| `impact.md` 4 data and migration, `design.md` data model | `docs/05-estrutura.md` (data) plus `docs/referencia/formatos.md` | entities, fields with format and validation | add rows; link to the schema file rather than copying it |
| `impact.md` 5 security, privacy, compliance | `docs/02-restricoes.md`, `docs/08-conceitos.md`, `docs/11-riscos.md` | constraint, cross-cutting rule with right/wrong example, risk with owner and trigger | add one entry per item |
| new or changed runtime flow in `design.md` | `docs/06-execucao.md` | one `sequenceDiagram` per scenario | add or replace that scenario only |
| endpoints, payloads, errors in `design.md` or tasks | `docs/api/` (or `docs/referencia/api.md`), OpenAPI file when it exists | the operation and its schema | update the operation; regenerate or edit the OpenAPI file with `api-design` |
| `impact.md` 8 deployment and rollback, alerts, jobs, backups | `docs/runbooks/<situacao>.md` and `docs/07-implantacao.md` | runbook steps and undo, environment table | new runbook from template or edit its steps; mark production commands |
| user-visible behavior in proposal "O que muda" and specs | `docs/guias/<objetivo>.md` (how-to) and `docs/referencia/` | steps with expected result; reference rows | one goal per guide; never mix explanation into steps |
| business rule in a spec scenario or design | `docs/regras/RN-NNN-<titulo>.md` | rule, why, examples, where implemented and tested | next free RN number; revoke the old rule, keep its file |
| new terms in proposal, specs | `docs/12-glossario.md` (or `docs/glossario.md` if that is the project's name) | term, definition, words to avoid, code identifier | one row per term |
| quality targets in `impact.md` 6, `design.md` | `docs/10-qualidade.md` | measurable scenario | add one scenario |
| proposal Por quê / O que muda | draft for `notas-cliente`; the technical changelog only if the project does not use release-please | draft text, never published here | benefit-first, no internals |
| project-level facts (install, commands, env vars) | `README.md`, `docs/referencia/variaveis-ambiente.md`, `docs/referencia/comandos.md` | the affected paragraph or table | edit that block only |
| state of the world | `docs/status.md` | one dated line: change archived, what is now true, removals made on purpose | append a line, keep it short |

## Edit style (applies to every row)
1. Find the section by its heading, edit inside it, leave the rest byte for byte. Hand-written paragraphs are changed only where the change makes them false; say which sentence and why.
2. Show a unified diff per file in the combined summary (short form) and the final summary (full on request).
3. Update `Revisado em` and the paths covered in the page header. Keep one fact in one place: link to it from other pages.
4. Unknown facts: `[A CONFIRMAR]` with the question; never guess. Do not copy arc42 template text, use the structure only.
5. A page that does not exist: list it in the plan as "(novo, a confirmar)" with its template; create only after a yes on that file.
6. Conflicts (the page says X, the change says Y): the change wins only when the code proves it (`verificar` evidence); otherwise ask.
7. The mechanical edits go to the `documentador` agent with the exact destination, section, source artifact and expected text; `documentar` reviews the result and the diff.

## Impact table to plan (example)
| impact.md row | Resulting action |
| --- | --- |
| `docs/arquitetura` / 05 Containers / adicionar job de lembretes / design.md Decisão 2 | edit the container diagram and the folder map line |
| `docs/decisoes` / nova / fila para lembretes / design.md Decisão 1 | create `0007-usar-fila-para-lembretes.md` and the index row |
| `docs/runbooks` / fila parada / procedimento / impact.md 8 | new runbook after confirmation |
| `changelog/notas-cliente` / reagendamento / proposal | draft only |
