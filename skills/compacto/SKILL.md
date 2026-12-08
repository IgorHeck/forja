---
name: compacto
description: "Terse-reply mode that saves tokens: no greeting, no restating the request, no closing summary, full technical precision, and it tells the user the right moment to run /compact or /clear (end of a phase, never in the middle of debugging). Stays on until switched off. Argument: on | off (default on). Triggers: compacto, respostas curtas, economizar tokens, menos tokens, gastando muito contexto, quando compactar, /compact, terse mode, save tokens, short answers, context too big, when to compact. Not for: shortening code, commands or error messages (never shortened), writing the final documentation for a user (documentar)."
license: MIT
metadata:
  department: processo
  role: tool
  argument-hint: "[on|off]"
  forja-version: "0.2.0"
---

# Terse replies and context hygiene (compacto)

Cuts the words of Claude's replies, not their content, and watches the context window so that `/compact` or `/clear` happen at a natural boundary instead of at an arbitrary point. It is a session mode: it stays on until the user says `off`.

## When to use
- The user turns it on (`/forja:compacto`, `/forja:compacto on`) or complains that replies are long, repetitive or expensive.
- A long session is approaching its limits and the user asks when to compact or clear.
- A phase just ended (spec written, plan approved, feature delivered) and the next phase will not need the previous details.

**Not for:** shortening code, commands, file paths or error messages (they are always reproduced exactly); user-facing documentation (`documentar`); reducing the size of the code change itself (`enxuto`).

## Core principles
1. Precision is untouchable; only filler is removed.
2. Context is paid for on every request, so a smaller context is cheaper and usually gives better answers.
3. Compact at a boundary: after a phase closes, never in the middle of a diagnosis, a half-done refactor or a failing test run.
4. A skill cannot run `/compact` or `/clear` for the user; it can only recommend them at the right time.

## Workflow
1. **Read the argument.** `on` (default) or `off`. Acknowledge in at most one line.
2. **Write terse replies** following the Rules below for every message until `off`.
3. **At each phase boundary**, check whether a suggestion is due (see "When to suggest" below). Make at most one suggestion per boundary, as one line with the exact command.
4. **If the user accepts**, propose the compaction focus in the command itself, so the summary keeps what matters: for example `/compact keep the spec path, the open decisions and the test commands`.
5. **On `off`**, return to normal verbosity and say so in one line.

## Rules
### Reply style
1. Start with the answer. No greeting, no "Sure", no restating the question, no praise.
2. Never end with a recap of what was just done or an offer of more help; end when the content ends.
3. Prefer a short list or a table over paragraphs when comparing; prefer one sentence over three.
4. Keep technical terms, identifiers, numbers, versions and units exact; never abbreviate them or drop a unit.
5. Reproduce code, shell commands, file paths and error messages verbatim and in full. Only the prose around them is cut.
6. Do not drop warnings that protect data, money, security or production; shorten the wording, keep the warning.
7. When the user asks for an explanation, a tutorial or a document, give the length it needs; terse mode does not apply to content the user asked to read in full.
8. Questions to the user are one line each, with a recommended answer when there is one.

### When to suggest `/compact` or `/clear`
9. Suggest `/compact` at the end of a phase whose details are no longer needed: spec approved, plan approved, a feature delivered and verified, a long research finished and its conclusions written to a file.
10. Suggest `/clear` (not `/compact`) when the next task is unrelated to the current one, or after two failed corrections of the same problem: start over with one better prompt.
11. Never suggest compaction while a bug is being diagnosed, a test run is failing, a migration is half applied or a decision is open.
12. Before suggesting, make sure anything worth keeping is on disk (spec, plan, ADR, notes), because a summary loses detail.
13. Name the focus in the suggestion: `/compact keep <what the next phase needs>`. Compacting a very large context is itself a large request, so prefer doing it earlier rather than later.
14. To see how full the context is, point the user to `/context` (breakdown) or `/usage` (token totals) instead of estimating numbers by hand.
15. Heavy, noisy work (reading many files, fetching docs, running big test suites) should go to a subagent so only its summary enters the main context.
16. After a `/compact`, re-read the saved files that matter (`specs/<NNN>-<name>/spec.md`, `plano.md`, `tarefas.md`) instead of trusting the summary alone.
17. When the user switches terse mode off in the middle of a task, keep the decisions already made and only change the verbosity.
18. In terse mode, state uncertainty in three words ("not verified: ...") rather than silently dropping it.

## Anti-patterns
- Cutting words from a stack trace, command or code block: the user then cannot reproduce anything.
- Being terse when a safety warning is needed: shorten it, never remove it.
- Suggesting `/compact` every few messages: it becomes noise; one suggestion per boundary.
- Compacting before saving decisions to a file: the summary may drop the reason behind a choice.
- Reading the whole repository "to be safe" instead of searching: the cheapest token is the one never loaded.

- Heavy tool output (long logs, big diffs) is summarised in one or two lines plus the exact path or command to see the rest.

## Handoffs
- `enxuto` — reduces the code change, while this skill reduces the prose.
- `especificar`, `planejar` — their phase ends are the usual moments to compact; the files in `specs/<number>-<name>/` carry the state across a `/compact` or `/clear`.
- `sessao` — for saving and resuming session state when a longer break is coming.
- `documentar` — when the user wants the full written version of something that terse mode would shorten.
- Hooks: `suggest-compact` counts tool calls and reminds Claude to propose `/compact` at the next boundary (thresholds `FORJA_COMPACT_AT`, `FORJA_COMPACT_EVERY`); `pre-compact` saves `.forja/compactacao.md` and gives the summarizer the list of what must survive.

## Sources
- [Claude Code: Manage costs effectively](https://code.claude.com/docs/en/costs) — `/clear` between tasks, `/compact` with focus instructions, `/context`, `/usage`, subagents for verbose work, cost of compacting a large context.
- [Claude Code best practices](https://code.claude.com/docs/en/best-practices) — `/clear` after two failed corrections, `/compact` with a focus, one clean session per task.
- [affaan-m/ECC strategic-compact](https://github.com/affaan-m/ECC/tree/main/skills/strategic-compact) (MIT) — compact at logical boundaries, not arbitrary points; decision guide idea, paraphrased. Its hook and token thresholds are not reproduced here.
- [affaan-m/ECC context-budget](https://github.com/affaan-m/ECC/tree/main/skills/context-budget) (MIT) — use the native live meter (`/context`) instead of estimating; a skill cannot run a slash command for the user.
- Matt Pocock's terse-reply skill (referred to in the catalog as "caveman") was not available in the local clones; this skill's reply rules are own wording.
