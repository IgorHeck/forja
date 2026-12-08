# Writing a skill — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Skill authoring best practices (Claude docs)](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) — name and description limits, third person, 500-line body, one-level references, evaluation-first, test on all models.
- [Extend Claude with skills (Claude Code docs)](https://code.claude.com/docs/en/skills) — frontmatter fields, 1,536-character listing truncation, accepted keys outside Claude Code, plugin namespacing.
- [skill-creator (anthropics/skills, Apache-2.0)](https://github.com/anthropics/skills/tree/main/skills/skill-creator) — capture-intent interview, progressive disclosure, evals with and without the skill, description optimization, explain-the-why style.
- [writing-skills (obra/superpowers, MIT)](https://github.com/obra/superpowers/tree/main/skills/writing-skills) — skill writing as test-driven development (baseline, write, close loopholes), descriptions state triggers not workflow, when not to create a skill.
- [skill-create command (affaan-m/ECC, MIT)](https://github.com/affaan-m/ECC/blob/main/commands/skill-create.md) — deriving a skill from repeated workflows in the history; adapted in own wording.
