# Evaluate sub-commands: critique and audit

Adapted from Impeccable's `critique` and `audit` playbooks (Apache-2.0) with the ten usability heuristics of Nielsen Norman Group. Evaluation never edits code; it produces findings that other sub-commands fix.

## critique: UX design review with scores
Use for "is this good?" on a screen or flow. Resolve the target to a concrete file or URL (prefer the source path over a dev-server URL).
1. Look at the rendered result (screenshot at 1280 and 390 px). If you cannot render, say so in the report.
2. Run two independent passes when you can delegate (a subagent for the design review and one for automated evidence such as an accessibility scan); otherwise do them in sequence and state "single-context review". Write the design review before reading tool output so tools do not anchor your judgment.
3. Score each of the ten heuristics from 0 to 4 with one line of evidence:
   1 visibility of system status; 2 match with the real world (language the user uses, pt-BR); 3 user control and freedom (undo, cancel, exit); 4 consistency and standards; 5 error prevention (confirm risky actions); 6 recognition over recall; 7 flexibility and efficiency (shortcuts, bulk actions); 8 aesthetic and minimalist design; 9 helping users recognise, diagnose and recover from errors; 10 help and documentation.
   Scale: 0 absent or harmful, 1 major gaps, 2 partial, 3 good with minor gaps, 4 excellent.
4. Add a hierarchy check (squint test: what do you see first, second, third), an emotional-fit check against the mode and audience, and a "generated look" check using `floor.md` section B.
5. Report: overall score, the top three issues by priority (P0 blocks the task, P1 hurts it, P2 polish), what works, and for each issue the smallest fix and which sub-command applies (`clarify`, `layout`, `polish`, `distill`, ...).
6. End by asking which issues to fix; the question comes last.
For a clinic flow add: patient-identification safety, error cost (wrong patient, wrong date), interruption and resume (reception is interrupted constantly), and keyboard speed for repeated tasks.

## audit: technical quality across five dimensions
Code-level and measurable. Do not fix; document. Score each dimension 0 to 4.
1. **Accessibility** (details in `accessibility-wcag22.md`): contrast, keyboard operation and focus, semantic HTML and landmarks, labels and ARIA, alt text, forms and error messaging, reduced motion, target size, WCAG 2.2 additions.
2. **Performance (UI side):** layout thrashing, expensive animations (large blur, shadow, filter), images without dimensions or lazy loading, bundle weight, unnecessary re-renders; code-level fixes go to `react-boas-praticas`, measurement to `performance`.
3. **Theming:** hard-coded colours, tokens used inconsistently, dark mode broken or missing, values that do not change with the theme.
4. **Responsive:** fixed widths, targets under 24 px (44 px preferred on touch), horizontal scroll, text-scaling breakage, missing breakpoints, drag-only interactions without a pointer alternative.
5. **Anti-patterns:** the `floor.md` list (generated-look tells, nested cards, gradient text, glyph icons, side-stripe borders).
Report format: a table of dimension, score and evidence; findings grouped P0 to P3 each with file and line, WCAG criterion where it applies, the impact on a real user, and the fix command. Say what could not be verified (no browser, no screen reader run).
Automated tools (axe-core, Lighthouse) find roughly a subset of issues; say so, and list the manual checks still required.

## Evidence rules
- No evidence, no finding: cite file, line, selector or screenshot region.
- Distinguish emulated checks (viewport resize) from real ones (physical device, real screen reader).
- Never claim a pass for a check that was not run.
