# Models: which one, where it is set — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Model configuration (Claude Code docs)](https://code.claude.com/docs/en/model-config) — aliases, priority order for setting the model, environment variables, effort, `opusplan`, `availableModels`.
- [Advisor tool (Claude Code docs)](https://code.claude.com/docs/en/advisor) — `/advisor`, `advisorModel`, `--advisor`, accepted pairings, requirements, cost, experimental status.
- [Settings reference (Claude Code docs)](https://code.claude.com/docs/en/settings-reference) — `model`, `advisorModel` and `modelSettings` entries.
- [Subagents (Claude Code docs)](https://code.claude.com/docs/en/sub-agents) — `model` and `effort` frontmatter, resolution order, `CLAUDE_CODE_SUBAGENT_MODEL(_FORCE)`, fields ignored for plugin agents.
- [Skills (Claude Code docs)](https://code.claude.com/docs/en/skills) — the skill `model` field applies for one turn when invoked by command.
- [model-route command (affaan-m/ECC, MIT)](https://github.com/affaan-m/ECC/blob/main/commands/model-route.md) — haiku/sonnet/opus heuristic and the required output (model, confidence, reason, fallback).
- Plugin files: `agents/*.md` (10 agents), `skills/diretor/references/registry.md`.
- Open question: on other surfaces of the Claude app, whether the advisor and agent models apply.
