---
name: decidir
description: "Decides hard or risky choices (technology, architecture, build-or-not) with a four-voice council (pragmatist, skeptic, user, maintainer), at least two real options with cost, risk and what each rules out, a one-line verdict (go / clarify first / stop) and, when accepted, a record: inside a forja change it goes to design.md \"Decisões\" (and becomes a MADR record at archive); outside a change, a MADR ADR at docs/adr/NNNN-title.md. Runs through the mentor agent (Opus). Argument: the question. Triggers: decidir, qual escolher, vale a pena, devo usar X ou Y, decisão de arquitetura, registrar decisão, ADR, should we, trade-off, which database, build or buy, architecture decision record. Not for: routine choices with an obvious answer (just do it), code review (revisar), picking a package (pesquisar-antes)."
license: MIT
metadata:
  department: processo
  role: tool
  argument-hint: "<question>"
  forja-version: "0.2.0"
---

# Decide and record (decidir)

For decisions that are expensive to reverse or genuinely contested. It frames the question, compares real options through four voices, gives a verdict, and records an accepted decision as an ADR so that the reason survives. It is meant to run in the `mentor` agent (Opus); in a normal session, delegate it to that agent instead of deciding inline. Inside a forja change (`forja/changes/<name>/`) the accepted decision is written into that change's `design.md`; archive later turns it into a MADR record.

## When to use
- Technology or architecture choices (database, queue, auth provider, monolith vs services, ORM).
- "Is this worth building?" go / no-go calls; ship now vs polish; build vs buy.
- A decision the team will ask about in six months ("why did we do it this way?").
- The same problem has resisted three fixes and the architecture itself is in doubt.

**Not for:** choices with an obvious answer or low cost of reversal (decide and move on); choosing a library for a small need (`pesquisar-antes`); reviewing code (`revisar`); interviewing a vague idea (`interrogar`).

## Core principles
1. Decide only what must be decided now; defer the rest and say so.
2. A decision without at least two real options is a justification, not a decision.
3. Disagreement is the point: separate voices stop the first idea from winning by anchoring.
4. Record the why, not just the what: context and trade-offs are what a future reader lacks.
5. The user decides; the council recommends.

## Workflow
1. **Frame the question** in one sentence: what is being decided, constraints, success criterion, deadline, who is affected. If vague, ask one clarifying question (`interrogar` style).
2. **Gather evidence**: read the code, configs, existing ADRs in `docs/adr/` and, where facts are stale or unknown, the official documentation. Cite paths and URLs; mark anything unverified.
3. **List 2-4 real options** (including "do nothing / keep current" when it is real). For each: cost (time, money, complexity), risk, what it rules out later, and what would make it the wrong choice.
4. **Run the council**: four voices with a strict lens each. Give each voice only the question and the compact context, not the whole conversation, to avoid anchoring.
   - Pragmatist: shipping speed, user impact, operational reality.
   - Skeptic: challenges the premise, looks for the simpler option, breaks assumptions.
   - User voice: what the people using the product (clinic staff, patients, the developer on call) experience.
   - Maintainer: long-term cost, testability, onboarding, lock-in, who is paged at night.
5. **Synthesise**: one table of options x criteria, the points where voices disagree, the strongest argument against the leading option.
6. **Verdict in one line**: `Go: <option>` / `Clarify first: <what>` / `Stop: <reason>`. Add what would change the verdict.
7. **Offer the ADR** if the decision is hard to reverse, surprising without context and a real trade-off. Show the draft and wait for the user's confirmation before writing the file.
8. **After acceptance, record it where it belongs** (see Rules, Where the result is written): inside a change, a Decisão in `forja/changes/<name>/design.md`; outside a change, `docs/adr/NNNN-title.md` (next number, lowercase dashes) with status `accepted`, linked from the spec or plan that depends on it.

## Rules
1. Never present a single option as a decision; if only one exists, say it is a constraint, not a choice.
2. Every option states cost, risk, what it forecloses, and the condition under which it is wrong.
3. The verdict is exactly one of `Go`, `Clarify first`, `Stop`, in the first lines of the answer, with a recommendation and a one-line reason.
4. Give the recommendation and say what evidence would change it.
5. Facts need sources: cite files, benchmarks or official pages; label opinions as opinions; unknown facts become open questions.
6. For Brazilian regulatory facts (LGPD, medical records, retention) use official sources only, and mark unconfirmed items as open questions.
7. Check existing ADRs first: do not contradict an accepted one without proposing to supersede it.
8. ADR format is MADR 4.0.0: front matter `status`, `date` (YYYY-MM-DD), `decision-makers`; sections Context and Problem Statement, Decision Drivers, Considered Options, Decision Outcome (with Consequences and Confirmation), Pros and Cons of the Options, More Information. File `docs/adr/NNNN-title-with-dashes.md`. If the project already has an ADR convention, match it instead.
9. Never delete or rewrite an accepted ADR; write a new one that supersedes it and update the old status to `superseded by ADR-NNNN`.
10. Writing the ADR file is a project change: show the draft and get confirmation first. Decisions touching production, money, legal documents or data deletion also need explicit confirmation before anything is executed.
11. Write the council answer in Portuguese for Igor, short sentences, no filler; keep identifiers and code unchanged.
12. Keep the council to one round; if it exposes missing facts, return `Clarify first` rather than iterating endlessly.
13. Do not use the council for code correctness or review: it is for decisions under ambiguity.
14. Date every ADR and name its decision-makers; add a `More Information` line saying when the decision should be revisited.

### Where the result is written
15. Inside a forja change, announce "Usando a mudança: <name>" and append the decision to `forja/changes/<name>/design.md` under `## Decisões` as: choice, why, alternatives considered (the rejected options of the council), date, and what would make it be revisited. If `design.md` does not exist yet, create it only if the rigor rules require a design; otherwise add one line to `impact.md` "Decisões em aberto" resolved as decided, and tell `planejar`. Writing happens after the user accepts.
16. At archive, `arquivar` turns each Decisão of `design.md` into a MADR 4.0.0 record `docs/decisoes/NNNN-title.md` (using this skill's ADR rules); do not write the MADR yourself during the change unless the user asks, to avoid two copies.
17. Outside any change (no `forja/changes/<name>/` in play), write the ADR directly in the project's ADR folder (`docs/decisoes/` if it exists, else `docs/adr/`), matching the existing convention.
18. If the decision changes a requirement, tell `especificar` (a MODIFIED delta) and if it changes tasks, tell `planejar`; never edit the specs from here.

## Anti-patterns
- Fake options: one real choice plus two straw men.
- Letting the first voice (your own) set the frame for the others.
- Deciding by listing pros and cons without a verdict.
- An ADR that records the decision but not the rejected alternatives or consequences.
- Writing an ADR for every small choice: only hard-to-reverse, surprising, real trade-offs.
- Editing an old ADR to match what was later done instead of superseding it.

## Handoffs
- `interrogar` — when the question itself is unclear.
- `pesquisar-antes` — evidence about existing packages and documentation.
- `especificar`, `planejar` — consume accepted decisions; `planejar` may require a `decidir` run first, and the result lands in `design.md` "Decisões".
- `arquivar` — converts the Decisões of a finished change into MADR records in `docs/decisoes/`.
- `mudanca` — names the active change when the decision is made inside one.
- `modelar-banco`, `api-design`, `multi-tenant` — typical domains whose big choices end up as ADRs.
- `diretor` — the mentor consolidates departments through the same agent.

## Sources
- [MADR 4.0.0](https://adr.github.io/madr/) and [its template](https://github.com/adr/madr/blob/main/template/adr-template.md) — front matter, sections, file naming; template fetched and read.
- [affaan-m/ECC council](https://github.com/affaan-m/ECC/tree/main/skills/council) (MIT) — voices with separate lenses, anti-anchoring by giving each only the question and compact context; adapted to Pragmatist / Skeptic / User / Maintainer.
- [addyosmani/agent-skills documentation-and-adrs](https://github.com/addyosmani/agent-skills) (MIT) — when to write an ADR, lifecycle (proposed, accepted, superseded), never delete old ADRs, match existing convention.
- [mattpocock/skills domain-modeling](https://github.com/mattpocock/skills) (MIT) — offer an ADR only if hard to reverse, surprising and a real trade-off.
- [github/spec-kit](https://github.com/github/spec-kit) (MIT) — the bundled `assess` extension (idea assessment ending in a go / kill verdict, listed in `extensions/catalog.json`): the go-or-stop verdict idea, own wording.
