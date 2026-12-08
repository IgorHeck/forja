---
name: virar-issues
description: "Turns the tasks.md of a change in forja/changes/<name>/ (or an approved plan or PRD) into GitHub issues, one per task group anyone can pick up alone, each with the checklist of its tasks, acceptance criteria from the spec scenarios, a link back to the change folder, dependencies and labels, using the issue forms of the github skill; falls back to Markdown files when the project does not use GitHub. Shows the full list first and creates issues only after explicit user confirmation, never in bulk silently. Argument: change name (or a plan path). Triggers: virar issues, issues da mudança, criar issues, transformar plano em issues, issues no GitHub, tickets, backlog no GitHub, tarefas para issues, create issues from plan, plan to issues, tasks to issues, break into tickets. Not for: writing the plan (planejar), triaging existing issues or PR workflow (github)."
license: MIT
metadata:
  department: processo
  role: tool
  argument-hint: "[change-name or plan path]"
  forja-version: "0.1.0"
---

# Plan to issues (virar-issues)

Converts the task groups of a change (`forja/changes/<name>/tasks.md`) into well-formed issues, so work can be assigned, tracked and parallelised. Creating an issue publishes it, so nothing is created before the user has seen and approved the list.

## When to use
- A change has `tasks.md` (planned, not necessarily applied) and the user wants it on GitHub.
- `tarefas.md` or a plan outside the change workflow is approved and the user wants it on GitHub.
- A PRD or spec must be split into tracker items.
- The project does not use GitHub: produce Markdown ticket files instead.

**Not for:** writing or changing the plan (`planejar`); repository setup, issue forms, labels, branch rules and PR flow (`github`); triaging incoming bugs (`github`); a one-off issue the user dictates (just create it after confirmation).

## Core principles
1. One issue per vertical slice that a person can pick up alone and demo.
2. An issue without acceptance criteria is not created.
3. Dependencies are explicit, so the order of work is visible.
4. Publishing is irreversible enough to deserve a confirmation: show first, create after.
5. Follow the repository's own conventions; report differences, do not impose.

## Workflow
1. **Detect the tracker.** Run `gh auth status` and `gh repo view --json nameWithOwner` (read-only). No GitHub remote or no auth: switch to Markdown files and say so.
2. **Read the conventions.** Existing issue forms under `.github/ISSUE_TEMPLATE/`, labels (`gh label list`), milestones, and the issue forms and labels defined by the `github` skill. Use the repository's own if it has them.
3. **Load the source.** Announce `Usando a mudança: <name>` and read `forja/changes/<name>/tasks.md` with `proposal.md`, the delta specs, `impact.md` and `design.md` (a plan or PRD path is accepted when there is no change folder). Check the artifacts are done and approved; if not, stop and ask. Tasks already ticked are skipped.
4. **Draft the slices.** Default: one issue per task group (`## 1. ...`) of `tasks.md`, carrying its checklist. A group that is too large for one focused session is split; a trivial group is merged into the one that needs it; a horizontal group (only database, only UI) is merged with the slice it serves, never published alone.
5. **Draft each issue** from the template below: title, summary, requirements covered (names of the spec requirements and scenarios the group implements), acceptance criteria (the `verificação:` of the tasks and the spec scenarios), tasks as a checklist with their ids, a link back to `forja/changes/<name>/`, dependencies (earlier groups), labels from the `github` skill (`tipo:`, `prio:`, `area:`; add `⚠ confirmar` tasks to the notes), size.
6. **Quiz the user.** Present the numbered list: title, blocked by, what it delivers, labels. Ask: granularity right? dependencies right? merge or split anything? Iterate until approved.
7. **Confirm the action.** State exactly what will happen: "create N issues in `owner/repo`, labels X, milestone Y". Wait for an explicit yes.
8. **Create in dependency order** (blockers first) so later issues can reference real numbers. Prefer one confirmed batch with the list visible, reporting each created URL; stop at the first error and report.
9. **Link.** Use native relations when the installed `gh` supports them (`gh issue create --blocked-by`, `--parent`; see `gh issue create --help`); otherwise write "Blocked by #N" in the body.
10. **Record.** Append the issue number to each group heading in `tasks.md` (`## 2. API (#45)`), without touching the tasks, and report the list. Commits and the PR of `aplicar` reference these numbers.

Issue body template:

```markdown
## Summary
<what this slice delivers, from the user's point of view>

## Requirements covered
Requirement: Reagendar consulta; scenarios: Horário livre, Horário ocupado (forja/changes/<name>/specs/agendamento/spec.md)

## Acceptance criteria
- [ ] <observable, testable criterion>
- [ ] <criterion>

## Tasks
- [ ] 2.1 <task> — verification: <as in tasks.md>
- [ ] 2.2 <task> — verification: <...>

## Change
`forja/changes/<name>/` (proposal, impact, design, tasks); branch `mudanca/<name>`

## Blocked by
#<n> or "none - can start now"

## Notes
<risks, links to plano.md sections, ADRs>
```

## Rules
1. Never create, edit, label, close or comment on issues before showing the exact list and receiving the user's explicit confirmation in this conversation; a general "go ahead with the plan" is not enough, and bulk creation is never silent.
2. Never create an issue without acceptance criteria, a requirement reference and a blocking statement (even "none").
3. One issue per vertical slice; never one issue per layer (database, API, UI) of the same behaviour.
4. Use the repository's issue forms when they exist; otherwise use the forms defined by the `github` skill. Map form fields to body sections when `gh` cannot render a form.
5. Use `--body-file` with a temporary file or standard input for bodies, never inline user text in a shell command string; and never put secrets, credentials or real patient data in issues.
6. Apply only labels that exist (`gh label list`); propose new labels instead of creating them silently.
7. Create issues in dependency order and stop at the first failure; do not retry blindly, which could duplicate issues.
8. Before creating, search for duplicates (`gh issue list --search`) and report matches instead of creating copies.
9. Do not close, modify or reorder pre-existing issues, and do not touch a parent issue other than linking.
10. Without GitHub, write one file per issue to `docs/issues/<NN>-<slug>.md` (blockers first, `Blocked by` listing numbers) and say where they are; do not invent another tracker.
11. Do not assign people, set milestones or add to projects unless the user asked; propose them in the list.
12. Keep titles under about 70 characters, imperative and in the user's language.

## Anti-patterns
- Creating dozens of issues in one silent loop.
- Horizontal issues ("create tables", "build all endpoints") that deliver nothing alone.
- Copying the whole `tarefas.md` into a single giant issue.
- Issues with titles but no acceptance criteria.
- Creating labels or milestones on the fly.
- Forgetting to link blockers, so work starts in the wrong order.

## Handoffs
- `planejar` — owner of `tasks.md`, the source of the groups and their order; send back plan defects.
- `mudanca` — status and location of the change.
- `github` — issue forms, labels, milestones, branch and PR conventions this skill uses.
- `priorizar`, `estimar` — ordering and sizing the issues.
- `aplicar` — executes the task groups; issue numbers can be referenced in commits and PRs.
- `git-seguro` — protects the local repository operations around the work.

## Sources
- [OpenSpec: opsx.md and concepts.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) (MIT, Fission AI; read) — tasks.md as the tracked work list of a change; the group-to-issue step is forja's own.
- [mattpocock/skills: to-tickets, triage](https://github.com/mattpocock/skills) (MIT) — tracer-bullet slices with blocking edges, quiz the user on granularity before publishing, dependency-order creation, local-files fallback.
- [github/spec-kit](https://github.com/github/spec-kit) (MIT) — the taskstoissues idea (tasks to issues on GitHub); the command text itself was not read, only the idea is used.
- [GitHub CLI manual: gh issue create](https://cli.github.com/manual/gh_issue_create) — flags `--title`, `--body-file`, `--label`, `--milestone`, `--template`, `--parent`, `--blocked-by`, `--blocking` (fetched and read).
- [GitHub Docs: adding sub-issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/adding-sub-issues) — up to 100 sub-issues per parent and 8 levels of nesting.
