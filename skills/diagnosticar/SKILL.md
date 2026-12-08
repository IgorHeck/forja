---
name: diagnosticar
description: "Hunts hard bugs with a fixed loop: build a fast pass/fail signal, reproduce, minimise, rank falsifiable hypotheses, instrument one variable at a time, fix the root cause, leave a regression test. Never fixes a symptom; after 3 failed fixes it stops and questions the design. The argument is the symptom (error text, failing test, slow page, wrong output). Triggers: diagnosticar, depurar, debugar, bug, erro, não funciona, quebrou, teste falhando, ficou lento, causa raiz, debug this, why is this failing, root cause, flaky, regression. Not for: reviewing a finished change (revisar), proving work is done (verificar), measuring and tuning speed (performance)."
license: MIT
metadata:
  role: tool
  department: qualidade
  argument-hint: "<symptom: error message, failing test, wrong behaviour or slow route>"
  forja-version: "0.2.0"
---

# Diagnose

A debugging discipline. The outcome it guarantees: the bug is explained by a proven root cause, fixed once, and locked by a test that fails without the fix.

## When to use
- A test, build or command fails and the cause is not obvious.
- Behaviour differs from the spec, "it worked yesterday", a flaky test, an intermittent production error.
- A page, endpoint or query became slow (use the perf branch, then hand off to `performance`).
- A previous fix did not work.

**Not for:** reviewing a diff (`revisar`); claiming work is complete (`verificar`); planned optimisation with no regression (`performance`); security vulnerabilities (`seguranca`). Do not touch Betha/BFC code: the separate `betha` plugin owns it.

## Core principles
1. The feedback loop is the skill. With a fast, deterministic signal that goes red on exactly this bug, every other step is mechanical; without it, staring at code is guessing.
2. No fix without a root cause. A fix that explains nothing hides the bug and moves it.
3. Hypotheses are predictions. "If X is the cause, changing Y will make it vanish" can be proven wrong; "maybe the cache" cannot.
4. One variable at a time, and undo whatever did not confirm the hypothesis.
5. Three failed fixes mean the design is wrong, not the hypothesis.

## Workflow
1. **Preserve evidence.** Stop adding features. Save the exact error text, stack trace, input, versions and what changed recently (`git log -5`, `git diff`, lockfile changes). Redact secrets (`<REDACTED>`) before showing anything.
2. **Build the loop** (the main work). One command you have already run and that: goes red on the user's exact symptom, gives the same verdict each run, finishes in seconds, and runs unattended. Options, in order of preference: failing test at the nearest seam; HTTP script (`curl`) against the dev server; CLI run with a fixture and diff against a known-good output; headless browser script (Playwright); replay of a captured request or payload; throwaway harness around one function; property or fuzz loop for "sometimes wrong"; `git bisect run` when it broke between two known states; old-vs-new differential run. A human clicking is the last resort.
3. **Reproduce and check it is the right bug.** The loop must show the failure the user described, not a neighbour. Capture the exact symptom for later comparison.
4. **Minimise.** Remove inputs, config, data and steps one at a time, re-running after each cut. Stop when every remaining element is load-bearing. The result becomes the regression test.
5. **Hypothesise.** Write 3–5 ranked, falsifiable hypotheses with their predictions. Show the list to the user before testing; they often know what changed or what is already ruled out. Do not block if they are away.
6. **Instrument.** One probe per prediction. Prefer a debugger or REPL; otherwise targeted logs at the boundaries that separate the hypotheses (what enters and leaves each layer: UI, API, service, database). Tag every temporary log (`[DEBUG-a4f2]`) so cleanup is one grep.
7. **Fix the root cause.** Write the failing test first when a correct seam exists, watch it fail, apply one change, watch it pass, re-run the original loop on the un-minimised scenario.
8. **Clean up.** Remove tagged logs and throwaway harnesses, then hand the result to `verificar`. State the confirmed hypothesis in the commit message so the next person learns from it.

## Rules

### Loop and evidence
1. Never form a theory from reading code before a red-capable command exists. If you cannot build one, say so, list what you tried and ask for: access to the environment, a redacted artifact (HAR, log, dump) or permission for temporary production instrumentation.
2. For non-deterministic bugs aim at a higher reproduction rate, not a clean repro: loop the trigger 100 times, add concurrency or load, shrink timing windows, inject sleeps, pin time and seed random generators. A 50% flake is debuggable; 1% is not.
3. Read error messages and stack traces completely (file, line, code, "caused by"). The answer is often in the first error, not the last.
4. Check recent changes first: dependency bumps, config, environment variables, migrations, data differences between environments.
5. For regressions between known states use `git bisect start`, `git bisect bad`, `git bisect good <sha>` and `git bisect run <loop command>`.
6. When the failing path crosses layers (browser → API → service → database), log what enters and leaves each boundary once, find the first layer where data is already wrong, and investigate only that layer. Trace the bad value backwards to its origin and fix it there.
7. Compare with a similar code path that works; list every difference, however small, before assuming one cannot matter.

### Hypotheses and changes
8. Change one variable per run. If a change did not confirm its hypothesis, revert it before the next attempt; never stack speculative changes.
9. Say "I do not understand X" when true, and research or ask. Do not pretend.
10. Words such as "probably", "should", "let me just try" signal a missing hypothesis: go back to step 5.
11. After three failed fixes stop, list what each fix revealed (shared state, coupling, new symptoms elsewhere) and discuss the design with the user before a fourth attempt.

### Fix and regression test
12. The regression test must exercise the real bug pattern at the real call site. If the only seam is too shallow to reproduce it, record that as a finding (the architecture prevents locking this bug down) instead of adding a misleading test.
13. Prove the test is red for the right reason: if you forced the failure by editing code or a fixture, diff against the pristine copy. Then green after the fix.
14. No "while I am here" changes and no bundled refactors in the fix commit; list them separately.
15. Fix at the source, not with a null-check, retry, `try/catch` or `sleep` at the symptom, unless the source is outside your control (third-party service); then document why.

### Performance branch
16. For "it got slow", logs mislead. Take a baseline first (`performance.now()`, a profiler, a query plan with `EXPLAIN (ANALYZE, BUFFERS)`, the Network waterfall), bisect, then fix. Hand the optimisation itself to `performance`.

### Safety
17. Never debug against production data or services with write access without the user's explicit confirmation of the exact command; prefer a copy, a staging environment or read-only credentials.
18. Never paste secrets, tokens, cookies or personal data (patient data included) into logs, commits or chat; quote only the lines that carry the signal.

## Anti-patterns
- Reading code for an hour with no way to run it; build the loop first.
- "Fixing" by adding a retry, a delay or a try/catch that swallows the error; find why it fails.
- Changing three things and re-running; you cannot tell which one mattered.
- Declaring victory because the test passed once; a flaky bug needs the loop run many times.
- A regression test that passes before the fix; it proves nothing.
- Leaving `console.log` debris; tag and remove.

## Handoffs
- To `tdd`: the minimised repro as a failing test, and the cycle for the fix.
- To `verificar`: after the fix, run the full gates before saying it is fixed.
- To `revisar`: review the fix diff.
- To `performance`: when the root cause is a measured bottleneck needing optimisation.
- To `desembaracar`: when three fixes failed because the code is too tangled to reason about.
- From `testar-webapp`: browser failures that need diagnosis.

## Sources
- [Superpowers: systematic-debugging](https://github.com/obra/superpowers) (MIT; local clone novos/obra_superpowers) — root cause first, one hypothesis at a time, three-failures rule; paraphrased.
- [mattpocock/skills: diagnosing-bugs](https://github.com/mattpocock/skills) (MIT; local clone novos/mattpocock_skills) — feedback-loop-first, minimise, ranked falsifiable hypotheses, tagged debug logs; paraphrased.
- [addyosmani/agent-skills: debugging-and-error-recovery](https://github.com/addyosmani/agent-skills) (MIT; local clone) — stop-the-line, localise by layer, bisect.
- [git-bisect documentation](https://git-scm.com/docs/git-bisect) — `git bisect run` automation (standard Git feature; page not re-fetched in this session, open question: confirm flags against the page).
- [PostgreSQL docs: EXPLAIN](https://www.postgresql.org/docs/current/sql-explain.html) — ANALYZE and BUFFERS for the perf branch; ANALYZE executes the statement.
