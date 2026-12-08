---
name: interrogar
description: "Interviews the user about a vague idea or a draft plan until nothing is left assumed, asking ONE question at a time, always with the answer Claude would recommend, walking the decision tree branch by branch. Reads the code instead of asking when the code can answer, records agreed terms in CONTEXT.md, and writes no code during the interview. Argument: the idea or plan (optional). Triggers: interrogar, ainda não sei bem o que quero, dentro de uma mudança, me entrevista, me questiona, tenho uma ideia, ainda está solto, quero pensar melhor, testar meu plano, grill me, interview me, stress-test my plan, brainstorm, refine this idea. Not for: writing the proposal or specs (especificar, propor), open-ended investigation (explorar), choosing between two technologies (decidir), market research (pesquisar-mercado)."
license: MIT
metadata:
  department: processo
  role: tool
  argument-hint: "[idea or plan]"
  forja-version: "0.1.0"
---

# Interview the idea (interrogar)

Turns a loose idea or a rough plan into shared understanding by asking, one question at a time, each with a recommended answer. It is the step before `propor` and `especificar`: it finds the gaps while changing them is still free. No code is written here. Inside a forja change its answers are written into the change's files (see Rules, Inside a change).

## When to use
- The user has an idea but not yet who it is for, why now, what "done" looks like, or the binding constraint.
- The user wants a plan stress-tested ("grill me", "me questiona").
- The director needs to fill the gaps of a Project Profile (`diretor montar` uses this style).
- A request is conventional ("a dashboard", "make it faster") and cannot be unpacked without guessing.

**Not for:** writing the spec (`especificar`); comparing technologies or architectures with trade-offs (`decidir`); a request that is already specific and complete (just do it); market or competitor research (`pesquisar-mercado`).

## Core principles
1. People often have not finished deciding what they want; good questions help them finish.
2. One question at a time keeps the answer quality high and the user in control.
3. A recommended answer makes each question cheap: the user can accept it with "yes".
4. Facts are Claude's job (read the code, the docs, the repo); decisions are the user's.
5. The interview ends when every branch of the decision tree is visited and nothing is silently assumed.

## Workflow
1. **Look before asking.** Read what the user pointed at (files, spec, earlier conversation) and, in an existing project, the relevant code, `CONTEXT.md` and `docs/adr/`. Result: a list of what is already known.
2. **Echo the idea back** in 2-4 sentences (what, for whom, why, as far as stated) and name anything found that may change it (a constraint, a conflict with existing code, a cheaper path). End with one line inviting correction.
3. **Build the decision tree in your head**: the open decisions and which depend on which. The frontier is every decision whose prerequisites are settled.
4. **Ask one question from the frontier**, most impactful first, in the format below.
5. **Record the answer.** Update the running list of decisions; add each new domain term to `CONTEXT.md` the moment it is agreed.
6. **Recompute the frontier** and repeat from step 4. A decision that depends on an open one waits.
7. **Check understanding**: when the frontier is empty, summarise decisions, assumptions and open items in one short block and ask the user to confirm.
8. **Hand off** (see Rules, Hand-offs): `explorar` when the thinking is still open, `propor` once the idea is concrete, `especificar` for requirements only, `definir-mvp` (product scope) or `decidir` (an open technology choice), naming the artifact to feed it.

Question format (one per message):

```text
Q3 - <short title>
<question, with the 2-4 concrete options if it is a choice, and why the answer matters>
Recommended: <option> - <one-line reason>
```

## Rules
1. Ask exactly one question per message; never send a list of questions. (Exception: yes/no confirmations that are inseparable.)
2. Every question carries a recommended answer and a one-line reason; word it so that "yes" accepts the recommendation.
3. Never ask what the code, the docs or the profile already answer; read them. Say what you found: "the schema has `clinic_id` on every table, so I assume multi-tenant; confirm?".
4. Prefer concrete options with trade-offs over open questions; use an open question only for the "why" the user has not given.
5. Order questions by impact: who and why first, then success measure, scope boundaries, constraints, edge cases, last details.
6. Challenge fuzzy terms ("account" = user or customer?) and propose one canonical word; write agreed terms to `CONTEXT.md` as `Term: definition` plus "avoid: synonym". The glossary holds language, never implementation details.
7. Test the user's statements against concrete scenarios and edge cases ("what happens when a patient cancels twice in one day?").
8. Surface contradictions with the code or with earlier answers as soon as seen.
9. Do not write code, files other than `CONTEXT.md` (and, inside a change, the lines allowed by rule 17), or plans during the interview. Offer to switch to `especificar` when done.
10. Stop asking when the answer would not change what gets built, or the user says "enough"; state the remaining assumptions instead.
11. If the user says "just do it", stop interviewing, list the assumptions in one block and proceed.
12. Offer an ADR through `decidir` only when a decision is hard to reverse, surprising without context and a real trade-off.
13. Keep each question short; match the user's vocabulary (Portuguese for Igor) and avoid process jargon.

### Hand-offs
14. If the user is still thinking out loud and cannot yet answer concrete questions (no problem statement, many unknowns, wants to compare approaches or investigate the code), stop asking and offer `explorar` for open investigation; interrogation needs a question that has an answer.
15. Once the idea is concrete (who, why, what done looks like, main constraint), offer `propor` to turn it into a change folder with proposal, specs, impact, design and tasks; offer `especificar` instead when only proposal and specs are wanted.
16. If the interview surfaces a hard choice between options, offer `decidir` for it and continue after the verdict.

### Inside a change
17. When a change is active (`forja/changes/<name>/` exists and the conversation is about it), announce "Usando a mudança: <name>" and write nothing else than the places below. Answers that settle a default or an unknown go into `proposal.md` "Suposições" (one line each, who can overturn it); answers that settle observable behavior go into the delta spec (a requirement or scenario) or, if the specs do not exist yet, into "Suposições" for `especificar` to turn into requirements; technical answers go to `design.md` "Decisões" or are passed to `planejar`.
18. Writing those lines is the only file change allowed during an interview inside a change (besides `CONTEXT.md` terms); never create the artifacts, `aplicar` or edit project code. Show each edit in one line.

## Anti-patterns
- A questionnaire of ten questions in one message: the user answers the easy ones and skips the rest.
- Questions without a recommendation: they push all the thinking onto the user.
- Asking "what stack?" when `package.json` is in the repo.
- Starting to build after three answers: the tree is not finished.
- Leading questions that hide the real options.
- Interviewing about a request that was already specific: wasted time.

## Handoffs
- `explorar` — when the thinking is still open and no concrete question can be asked yet.
- `propor` — once the idea is concrete: creates the change folder with all planning artifacts.
- `especificar` — receives the confirmed decisions and `CONTEXT.md` terms to write `proposal.md` and the delta specs; answers given inside a change land in its "Suposições" or specs.
- `decidir` — takes any decision that needs options, a council and an ADR.
- `definir-mvp`, `jornadas-usuario` — product-level follow-ups when the idea is a whole product.
- `diretor` — uses this style to ask for missing profile fields.
- `pesquisar-antes` — when a question is really "does a library already do this?".

## Sources
- [mattpocock/skills: grilling and grill-with-docs, domain-modeling](https://github.com/mattpocock/skills) (MIT) — design tree, frontier, recommended answers, glossary-as-you-go; adapted to one question at a time.
- [obra/superpowers: brainstorming](https://github.com/obra/superpowers) (MIT) — look before you ask, echo the request back, ask only what changes what gets built.
- [addyosmani/agent-skills: interview-me and idea-refine](https://github.com/addyosmani/agent-skills) (MIT) — one question at a time until confident about the underlying intent.
- [Claude Code best practices: let Claude interview you](https://code.claude.com/docs/en/best-practices) — interview, then write the spec, then build in a fresh session.
