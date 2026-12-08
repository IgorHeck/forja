---
name: retrospectiva
description: Runs blameless retrospectives at the end of a milestone, sprint or after an incident. Data first (planned vs delivered, estimate vs actual, incidents, cycle time), then a format (start/stop/continue, 4Ls, sailboat), at most 3 action items with owner and date, and follow-up on the previous actions. Works for a solo developer. Use when a milestone closes, a release ships, an incident is resolved, or the user wants to look back. Triggers - "retrospectiva", "retro", "o que aprendemos nesse marco", "post-mortem sem culpa", "fechar sprint", "start stop continue", "4Ls", "sailboat", "lessons learned", "blameless postmortem". Not for - recording a technical fix (aprender), tracking status (progresso-marcos).
license: MIT
metadata:
  department: processo
  argument-hint: "[review|plan] <milestone, sprint or incident>"
  forja-version: "0.2.0"
---

# Retrospectiva

This department turns a finished period of work into a few concrete changes. It guarantees that the retrospective starts from data, stays blameless, ends with at most three actions that have an owner and a date, and checks last time's actions before creating new ones.

## When to use
- A milestone, sprint or release just closed.
- An incident or near miss was resolved (run within ~5 working days, while memory is fresh).
- A project is slipping and the user wants to understand why.
- A solo developer wants a short monthly look-back.

**Not for:** documenting a technical root cause and fix (`aprender`; link it from the retro), live status tracking and replanning (`progresso-marcos`), incident response during the incident (`infra-operacao` skills).

## Modes
- **build** — prepares the data pack, facilitates the chosen format, and writes the retro document with actions
- **review** — audits how an existing project does retrospectives (cadence, data, action follow-through); output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of process learning for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Data before opinions.** Facts (dates, counts, durations) anchor the talk and lower the heat; feelings come second.
2. **Blameless.** Ask what in the system, process or information made the outcome likely; never who erred. People did what made sense at the time.
3. **Few actions, really done.** Three or fewer, each with an owner and a date, tracked in the planning tool; ten actions is zero actions.
4. **Close the loop.** Start by reviewing last retro's actions; a retro that ignores them teaches the team that retros are theater.
5. **Fit the size.** A solo developer needs 20 minutes and a file, not a ceremony.

The structure (set the tone, gather data, generate insights, decide actions, close) follows Atlassian's retrospective play and the five-phase model of Derby and Larsen, *Agile Retrospectives*.

## Workflow (build)
1. **Fix scope and type.** Milestone/sprint retro, incident retro, or solo look-back; participants (4–8 for a team, from Atlassian's guidance). Result: one line stating period and type.
2. **Build the data pack** (see Rules 1) from the tracker, git and CI. Result: a table of numbers, filled before the session.
3. **Review previous actions.** For each: done, partly, dropped (with reason). Result: status per action.
4. **Set the tone (~5 min).** State blameless rules and where notes will go.
5. **Gather (~15 min).** Pick a format from Rules 3 and collect items silently first, then group.
6. **Generate insights (~20 min).** Look for patterns across items and link them to the data; name the 2–3 themes with the most energy or impact. Ask "why" up to 3 times; stop at a cause the team can change.
7. **Decide (~15 min).** Turn at most 3 themes into actions: owner, date, definition of done, where tracked.
8. **Close (~5 min).** Recap actions; rate the retro (1–5) to improve the next one.
9. **Write it up** with the template in Rules 6, save to `docs/retros/AAAA-MM-DD-<slug>.md`, and create the action items in the tracker. Result: file and tracker entries exist.
10. **Hand off** repeated technical causes to `aprender` and slipped scope to `progresso-marcos`.

For a solo developer: do steps 2, 3, 5 (use 4Ls alone), 7 in ~20 minutes, write 5–10 lines, and set a calendar date to review the action.

## Rules

### 1. Data first
1. Always collect, before the session: planned vs delivered scope (items or points), estimate vs actual per item or in total, number and duration of incidents, cycle time (start to done) median and worst case, lead time if tracked, reopened items, deploy count.
2. Pull it from sources, not memory: `git log --since=<start> --oneline | wc -l`, the tracker export, `gh pr list --state merged --search "merged:>=<date>" --json number,createdAt,mergedAt` for PR cycle time, CI history for failures.
3. Present numbers as a trend against the previous period; one data point proves nothing.
4. Never use the data to rank individuals; use it at team or system level.
5. For an incident retro add: timeline (detection, response, mitigation, resolution), customer impact, detection time, and the contributing factors.

### 2. Blameless language
1. Write "the deploy script did not check X", never "Maria forgot X".
2. Treat human error as a signal that the system allowed it; ask what would have made the right action the easy one.
3. Attribute only decisions and actions to roles when needed for the timeline, never intent.
4. Do not publish a retro with names attached to failures; owners are only for actions.
5. In healthcare or public-sector context, remove patient and citizen data from the notes.

### 3. Formats (pick one per retro)
1. **Start / Stop / Continue** — default for a first retro or a short one: what to begin, end, keep.
2. **4Ls** — Liked, Learned, Lacked, Longed for (Atlassian lists loved, loathed, learned, longed for as its variant); good for a milestone with learning.
3. **Sailboat** — wind (what pushes us), anchor (what slows us), rocks (risks ahead), island (the goal); best when the team is stuck or planning the next milestone.
4. **Incident** — timeline, what went well in response, what went badly, where we were lucky, actions.
5. For a sailboat session draw four zones, give each person 5 minutes of silent writing, then group notes by zone and vote (3 votes each) to pick themes.
6. For a solo developer, answer five questions in writing: what did I plan, what did I deliver, what surprised me, what cost me the most time, what one change do I make next period.
7. Rotate formats every 2–3 retros to avoid fatigue, and ask for silent writing first so quiet people contribute.

### 4. Action items
1. Maximum 3 actions; if more appear, vote and park the rest in a "later" list.
2. Each action has: verb-first description, one owner, a date within the next period, a definition of done, and a link to the tracker item.
3. Prefer actions that change the system (a check in CI, a template, a rule in CLAUDE.md) over actions that depend on remembering.
4. Put them in the tracker (issue, board, `docs/progresso.md`), not only in the retro document.
5. Next retro opens with the action review; an action dropped twice is removed or redesigned.

### 5. Cadence and timing
1. Retro at every milestone close and after every severity high or critical incident; for sprints, per sprint (or every second one if sprints are a week).
2. Time-box: 45–60 min for a team, ~20 min solo, 60–90 min for an incident retro.
3. Schedule it before the milestone ends so it does not get skipped.

### 6. Template
```markdown
# Retro <milestone/incident> — AAAA-MM-DD
Period: <from–to> | Type: milestone | sprint | incident | solo | Participants: <...>
## Data
| Metric | Planned | Actual | Previous period |
## Previous actions
| Action | Owner | Status | Note |
## What we observed (format used: <...>)
- ...
## Themes and causes
1. <theme> — evidence: <data/link> — cause: <system/process>
## Actions (max 3)
| # | Action | Owner | Date | Done when | Tracker link |
## Parked for later
```

### 7. Facilitation
1. Keep one facilitator who does not also defend decisions; for a solo retro, write before you judge.
2. Time-box each phase with a visible timer; park tangents on a "later" list instead of discussing them.
3. Ask for silent writing before discussion so seniority does not steer the room.
4. End by saying out loud who owns which action and by when.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Retros are held at milestone/incident close | list `docs/retros/` or calendar | medium |
| 2 | Each retro has a data section with numbers | open the last two retros | medium |
| 3 | Planned vs delivered is recorded | search the data table | low |
| 4 | Estimates vs actuals are compared | search the data table | low |
| 5 | Previous actions are reviewed in the next retro | compare consecutive retros | high |
| 6 | At most 3 actions per retro | count rows | low |
| 7 | Every action has owner and date | check table | medium |
| 8 | Actions exist in the tracker, not only in the doc | search issues by link | medium |
| 9 | Language is blameless (no names on failures) | read the text | medium |
| 10 | Severity high/critical incidents have an incident retro | match incident list with retros | high |
| 11 | Incident retros include a timeline and detection time | open the docs | medium |
| 12 | Actions dropped repeatedly without redesign | compare 3 retros | medium |
| 13 | A format is named and varied over time | read headers | low |
| 14 | Technical fixes were forwarded to `docs/solucoes/` | check links | low |
| 15 | No personal data (patients, citizens) in notes | grep names, CPF patterns | high |
| 16 | Cycle time is measured from a source, not guessed | look for a command or export | low |

## Plan: what this department delivers
- **foundation:** `docs/retros/` folder with the template; agree on cadence (per milestone plus after incidents) and on the three metrics to track (planned vs delivered, cycle time, incident count).
- **mvp:** first retro at the first milestone close; actions enter the tracker; first incident retro template tested on a simulated incident.
- **growth:** trend table across retros, rotate formats, retro on the retro every 4 cycles.
- **Decisions for the user:** team vs solo format (solo: monthly, 20 min), where actions live (recommended: the same tracker as work items), who facilitates (recommended: rotate).
- **Dependencies:** `progresso-marcos` (planned vs delivered data), `aprender` (technical causes), `infra-operacao` skills (incident timeline), `diretor`.

## Anti-patterns
- Skipping data and debating impressions; collect numbers first.
- A list of 12 actions; cut to 3.
- Naming people in failures; rewrite in system terms.
- Actions without date or owner; add them or drop the action.
- Same format forever; rotate.
- Retro without action follow-up; open the next one with it.

## Handoffs
- `progresso-marcos`: provides planned vs delivered and slippage; receives re-plan actions.
- `aprender`: receives root causes to record as solutions and rule candidates.
- `resolver-feedback-pr`: recurring review friction is a retro topic.
- `diretor`: consumes the Review Report and Plan.

## Sources
- [Sprint retrospective play (Atlassian Team Playbook)](https://www.atlassian.com/team-playbook/plays/retrospective) — steps and timings, 4–8 attendees, formats (4Ls, Sad/Mad/Glad), owner and deadline on every action, actions into the planning tool.
- [Agile Retrospectives (Derby and Larsen, Pragmatic Bookshelf)](https://pragprog.com/titles/dlret/agile-retrospectives/) — book page fetched; it did not list the five phases, which are cited from the authors' well-known model and should be verified in chapter 3.
- [Google SRE Book, Postmortem Culture](https://sre.google/sre-book/postmortem-culture/) — blameless postmortem principles (not re-fetched in this pass; verify before quoting).
