---
name: escrever-skill
description: "Authors a new Claude skill (or improves one) in the right format: captures intent, writes SKILL.md with a trigger-rich description, keeps the body short with detail in references/ loaded on demand, follows the forja house standard in docs/AUTHORING.md when the skill belongs to forja, writes 2-3 realistic test prompts (evals), compares runs with and without the skill, and tunes the description for triggering. Also useful for the user's own betha plugin. Argument: <idea for the skill, or the path of an existing skill to improve>. Triggers: \"criar uma skill\", \"escrever uma skill\", \"transformar isso em skill\", \"melhorar a descrição da skill\", \"a skill não dispara\", \"write a skill\", \"create a skill\", \"make this a skill\", \"skill is not triggering\". Not for: building an MCP server (criar-mcp), writing project docs (documentar)."
license: MIT
metadata:
  role: tool
  department: processo
  argument-hint: "<idea for the skill or path of the skill to improve>"
  forja-version: "0.2.0"
---

# Writing a skill

A skill is a folder with a `SKILL.md` that Claude loads when a request matches its description. This tool turns an idea, a repeated workflow or a conversation into a skill that triggers when it should, stays short, and is tested before it is called done.

## When to use
- The user keeps giving the same instructions, or says "make this a skill".
- A new forja skill is needed (department or tool), or an existing one must be improved.
- A skill exists but does not trigger, triggers too often, or the model ignores parts of it.
- The user wants a skill for another plugin (for example `betha`); the format rules are the same, only the house standard differs.

**Not for:** project-specific conventions that fit in `CLAUDE.md` (put them there), one-off prompts, a standard practice that the official docs already cover, MCP servers (`criar-mcp`).

## Core principles
1. **Test before you write.** First see Claude fail on 2-3 real tasks without the skill; the skill closes those gaps and nothing else.
2. **The description is the trigger.** It is the only part always in context; it must say what the skill does and when to use it, in the words the user actually says.
3. **Short body, deep references.** `SKILL.md` carries the workflow and rules; long tables, templates and provider lists go in `references/` and are loaded only when needed.
4. **Explain the why.** A rule with its reason generalizes; a shouted MUST breaks on the first unforeseen case.
5. **Judgement over mechanics.** Anything a script or a linter can enforce should be enforced there, not written as prose.
6. **A skill is code.** It can run commands and read files; never write one that hides its intent or exfiltrates data.

## Workflow
1. **Capture intent.** From the conversation first (tools used, steps, corrections, formats), then ask only what is missing: what should it enable, when should it trigger (phrases and contexts), what is the output, what are the edge cases and dependencies. Result: a one-paragraph brief the user confirmed.
2. **Pick the kind.** For forja: a department (summoned by the `diretor`, with build, review and plan modes) or a tool (`role: tool`, used while building). For a personal or other plugin skill: a plain skill. Result: the kind and the target folder.
3. **Read the standard.** For a forja skill read `docs/AUTHORING.md` and `skills/diretor/references/contract.md`, then one finished skill of the same kind. Result: the structure to follow.
4. **Research.** Open the official documentation of anything the skill states as fact; paraphrase, cite in Sources, and mark what you could not verify as an open question. Result: no invented tools, flags or laws.
5. **Write the evals first.** 2-3 realistic prompts, exactly how the user would phrase them, plus one that must not trigger it. Run each with and without the skill if subagents are available. Result: a baseline of failures.
6. **Draft `SKILL.md`** (Rules 1-14). Result: frontmatter valid, body inside the size limits.
7. **Run the evals with the skill**, compare with the baseline, read the transcripts (not only the outputs) for wasted steps and ignored instructions. Fix, rerun. Result: the gaps from step 5 are closed without new ones.
8. **Tune the description** (Rules 4-8): check that each trigger prompt would plausibly select this skill and the should-not-trigger prompt would not. Result: final description.
9. **Add the Portuguese reading version** when the project requires it (forja: `pt-br/<name>.md`, complete, not a summary).
10. **Validate and deliver.** Run the project's validator if one exists; list the files created; show the user the description and the test prompts. Do not install or register anything outside the target folder without asking.

## Rules

### Structure
1. Layout: `<name>/SKILL.md` required; optional `references/` (docs loaded on demand), `scripts/` (deterministic code run, not read), `assets/` (templates and files used in output). Keep references one level deep, linked directly from `SKILL.md` with a one-line "read when" note, and put a table of contents at the top of any reference over 100 lines.
2. Size: the official guidance is a body under 500 lines; forja's house standard is 150-350 lines for departments and 80-250 for tools. Move anything long to `references/`.
3. Frontmatter keys: use only `name`, `description`, `license` and `metadata` (and `argument-hint` and `forja-version` inside `metadata` for forja). Claude Code ignores unknown keys, but claude.ai uploads and the Skills API reject fields outside `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools`. Quote the description in double quotes when it contains a colon.

### Description (the trigger)
4. Say what the skill does and when to use it, in third person ("Designs ... Use when ..."), never "I can" or "you can". Maximum 1,024 characters on the platform API; Claude Code truncates the combined description at 1,536. Forja keeps it under about 900 and puts the key use case first.
5. Include the words real users say, in every language they use (for this user Portuguese and English), as a "Triggers:" list, and name the artifacts (file names, commands, error strings).
6. Add "Not for:" naming the neighbouring skill that should take the request, to stop false triggers.
7. Models tend to under-trigger skills: be specific and a little assertive about contexts. Superpowers advises that a description should not summarize the workflow, because the model may follow the summary instead of reading the skill; in forja the description states the outcome and the situations, never the steps.
8. For a slash-command style skill, say in the description what the argument is, and set `argument-hint`.

### Body
9. Write in the imperative. Prefer a default plus an escape hatch to a menu of equal options. Match freedom to fragility: free text for judgement, templates for preferred shapes, exact commands for fragile operations.
10. Be concrete: names, limits, numbers, formats ("timeout 10 s, 3 retries with backoff and jitter"), not "think about performance". Every rule one sentence plus, when needed, one line of why.
11. One excellent example beats five mediocre ones. Show input and output where style matters. Use consistent terminology; use forward slashes in paths; use fully qualified MCP tool names (`Server:tool`).
12. List the tools and packages the skill needs and say how to check them; never assume they exist. Make intent explicit: "run `x`" versus "read `x`".
13. Anything that touches production, money, legal documents, deletion, force-push or publishing: write "show it and get explicit confirmation first" into the rule.
14. Never include secrets, malware, or instructions that would surprise the user given the description.

### Testing
15. At least three evals per skill, written as the user would speak. Test with the models the skill will run on (Haiku, Sonnet and Opus behave differently: Haiku needs more explicit steps).
16. Compare against a baseline: no skill for a new skill, a snapshot of the old version when improving one. Look at what the model did, not only the final text.
17. Description tuning loop: list 8-10 prompts (half should trigger, half should not, including near misses), check which would select the skill, adjust wording, repeat. Do this after the body is stable.
18. Improving an existing skill: generalize from the failures, remove instructions that did not change behaviour, keep the prompt lean; do not patch a single failing example.

## Anti-patterns
- A skill written from imagination before any failing baseline.
- A vague description ("helps with documents"): it never triggers, or always does.
- A 700-line SKILL.md: split into references.
- Narrating how you solved a problem once, instead of a reusable technique.
- ALL-CAPS commands in place of a stated reason.
- Documenting what a linter could check.
- Copying whole files from a licensed repository: paraphrase and cite, respect the licence (Apache-2.0 and MIT allow adaptation with attribution; no licence means ideas only).
- Skills that overlap: if two descriptions fire on the same request, merge them or sharpen the "Not for".

## Handoffs
- `docs/AUTHORING.md` and `skills/diretor/references/contract.md` (in this plugin): the forja house standard and report formats.
- `pesquisar-antes`: find existing skills and official docs before writing a new one.
- `criar-mcp`: when the capability needs a live API connection rather than instructions.
- `documentar`: for project documentation, which is not a skill.
- `node scripts/ci/validate.mjs` (forja repository): checks front matter against `schemas/skill.schema.json`, the `pt-br/` twin, references, registry and catalog entries; run it before committing a new forja skill. Rules (`rules/`) and agents (`agents/`) have their own schemas in `schemas/`.
- `aprender`: a lesson that is a one-line rule belongs in `CLAUDE.md`, not in a new skill.
- `verificar`: final check that the files exist and the validator passes.

## Sources
- [Skill authoring best practices (Claude docs)](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) — name and description limits, third person, 500-line body, one-level references, evaluation-first, test on all models.
- [Extend Claude with skills (Claude Code docs)](https://code.claude.com/docs/en/skills) — frontmatter fields, 1,536-character listing truncation, accepted keys outside Claude Code, plugin namespacing.
- [skill-creator (anthropics/skills, Apache-2.0)](https://github.com/anthropics/skills/tree/main/skills/skill-creator) — capture-intent interview, progressive disclosure, evals with and without the skill, description optimization, explain-the-why style.
- [writing-skills (obra/superpowers, MIT)](https://github.com/obra/superpowers/tree/main/skills/writing-skills) — skill writing as test-driven development (baseline, write, close loopholes), descriptions state triggers not workflow, when not to create a skill.
- [skill-create command (affaan-m/ECC, MIT)](https://github.com/affaan-m/ECC/blob/main/commands/skill-create.md) — deriving a skill from repeated workflows in the history; adapted in own wording.
