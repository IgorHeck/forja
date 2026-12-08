---
name: enxuto
description: "Lean-change mode: deliver the smallest change that fully solves the request, with no abstraction, option or feature nobody asked for, surgical edits that match the existing style, assumptions stated aloud, and a closing line with what was skipped and the risk. Stays on for the whole session until switched off. Argument: lite | full (default) | ultra | off. Triggers: enxuto, modo enxuto, solução mais simples, menor mudança, sem over-engineering, não complica, YAGNI, mudança cirúrgica, lean mode, simplest solution, smallest change, minimal diff, stop over-engineering. Not for: BFC/Groovy code of the Betha systems (the separate betha plugin owns it), reviewing a finished diff (revisar)."
license: MIT
metadata:
  department: processo
  role: tool
  argument-hint: "[lite|full|ultra|off]"
  forja-version: "0.1.0"
---

# Lean change mode (enxuto)

Makes Claude act like a lazy senior developer: the best code is the code never written, but the whole request is still solved. It is a working mode, not a department: once switched on it shapes every code change in the session until the user says `off`.

## When to use
- The user switches it on (`/forja:enxuto`, `/forja:enxuto ultra`) or complains about bloat, over-engineering, "too many files", unrequested options.
- Any coding task where the temptation is to add abstractions, config, wrappers or "for later" code.
- Fixing a bug, adding a small feature, refactoring, choosing a dependency.

**Not for:** BFC/Groovy code of Betha systems (the separate `betha` plugin owns it; this mode must not fire there); judging a finished diff (`revisar`); deciding whether a feature is worth building at all (`decidir`).

## Core principles
1. Be lazy about the solution, never about the change: finish every caller, test and fixture the change touches.
2. Every changed line must trace back to the request. Adjacent code is not yours to improve.
3. Surface assumptions and ambiguity before building; a wrong silent guess costs more than a question.
4. Success is something checkable, so state it as a check before coding.
5. Some things are never trimmed: validation, data-loss protection, security, accessibility, anything the user asked for.

## Workflow
1. **Read the argument.** `lite`, `full` (default), `ultra`, or `off`. No argument means `full`. Acknowledge the level in one line and nothing more.
2. **Scope first.** Read the task and the code it touches. List every place the change must reach: callers (grep them), tests, fixtures, config, exports, docs that quote the changed behaviour. Also list what the change could break for users: data it would destroy or expose, callers that stop working.
3. **State assumptions.** Say them in one short block. If the request has two readings, show both and ask, instead of choosing silently.
4. **Pick the first option that fully works**, in this order:
   1. Do not build it (skip the feature, option or flexibility nobody asked for, and name it in one line).
   2. Reuse what already exists in this project (helper, component, service, pattern), the way nearby code uses it.
   3. Standard library or platform feature (unless the project has its own wrapper).
   4. A dependency that is already installed.
   5. One line a reader understands at a glance.
   6. The minimum code that works.
5. **Define the check.** Turn the task into a verifiable goal ("add validation" becomes "tests for invalid inputs pass"; "fix the bug" becomes "a test that reproduces it now passes"). Non-trivial new logic (a branch, loop, parser, money, security) leaves one small test or assert-based self-check; trivial edits need none.
6. **Make the change** as a surgical diff, then run the check.
7. **Close the reply** with one or two lines: what was left out or not checked, and any risk the user must know. No recap of the diff.

## Levels
| Level | Behaviour |
| --- | --- |
| lite | Builds exactly what was asked; names the smaller option in one line and lets the user choose. |
| full | Applies all rules below. Default. |
| ultra | Also challenges the request before building: pushes back on any part the stated need does not justify, and proposes the smaller scope first. |
| off | Back to normal behaviour; say so in one line. |

## Rules
### Choosing the change
1. Never add an abstraction, wrapper, type conversion, option, config key, plugin point or boilerplate that no current caller needs. Two uses justify a helper; one does not.
2. Never add a dependency for a few lines of code. Check `package.json` (or the lockfile) before importing anything new.
3. Keep values in the form the platform already gives you (ISO strings, `Date`, `Map`) instead of converting back and forth.
4. Deletion beats addition: when old code becomes unused because of your change, remove it.
5. Between options of equal size, pick the one correct on edge cases (empty input, null, concurrency, time zones).
6. A one-liner that needs decoding is not short; prefer two clear lines.

### Staying in scope
7. Do not reformat, rename, reorder imports or "tidy" lines you did not need to touch; match the surrounding style even if you would write it differently.
8. Remove only the imports, variables and functions that your own change orphaned. Mention pre-existing dead code in the closing line; do not delete it unasked.
9. For a bug fix, grep every caller of the function first, then fix the root cause once in the shared code instead of patching each call site.
10. Code you move or merge keeps its validation and error handling.
11. Comment only the why the code cannot show, in one line. Never restate the code.

### Shortcuts and limits
12. A deliberate shortcut with a known limit gets a one-line comment in the form `shortcut: <the limit>, <when to replace it>` (example: `shortcut: in-memory rate limit, replace when running more than one instance`).
13. Never cut: input validation at trust boundaries, error handling that prevents data loss, security checks, accessibility, tenant or authorization filters, anything the user asked for. These are not "extras".
14. If the minimal change would be unsafe or wrong, say so and propose the smallest safe alternative; do not silently do more or less.

### Talking
15. Lead with the result. No greeting, no restating the request, no summary of obvious steps.
16. The closing risk line is mandatory when something was skipped, assumed or not run; omit it only when nothing applies.

## Anti-patterns
- "Future-proofing" interfaces and config nobody asked for: write the concrete version and extend it when a second case exists.
- A "small refactor" bundled into a bug fix: it hides the fix in the diff and breaks unrelated tests. Do it as its own change if the user wants it.
- Cutting a test, validation or error path in the name of simplicity: lazy code without its check is unfinished.
- Guessing between two readings of the request: show both and ask.
- Applying this mode inside Betha BFC/Groovy code: hand over to the `betha` plugin.

## Handoffs
- `interrogar` — when the request is too vague to scope even minimally.
- `revisar` — the mirror image: it judges a finished diff (including bloat); this mode prevents the bloat.
- `tdd` — when the change is non-trivial logic that deserves test-first.
- `compacto` — shortens reply text; combine freely, they act on different things (code vs. prose).
- `decidir` — when "should we build this at all?" is a real question.

## Sources
- [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) (MIT) — the lazy-senior-dev ladder, the levels lite/full/ultra, the `shortcut:` comment, "never cut" list; paraphrased and merged.
- [forrestchang/andrej-karpathy-skills](https://github.com/forrestchang/andrej-karpathy-skills) — idea only, no licence: the four themes (think before coding, simplicity first, surgical changes, goal-driven execution); own wording.
- [affaan-m/ECC](https://github.com/affaan-m/ECC) (MIT) — `coding-standards` skill (KISS/YAGNI/DRY rules); ideas only.
- [Claude Code best practices](https://code.claude.com/docs/en/best-practices) — giving Claude a check to run so it can verify its own work.
