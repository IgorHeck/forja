# Forja help — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- `skills/diretor/references/registry.md` — roles, applicability, models, status and the routing table (read it every time).
- `skills/diretor/SKILL.md` and `skills/diretor/references/contract.md` — director subcommands and the report contract.
- `hooks/hooks.json`, `hooks/hooks.metadata.json` and the header comment of each `hooks/*.mjs` — triage, guards, profiles and switches.
- `docs/catalogo.md`, `docs/hooks.md`, `docs/regras.md`, `docs/guia.md` — the human documentation (Portuguese, with English twins `*.en.md`).
- `docs/AUTHORING.md` — the house standard that every skill follows.
- [Extend Claude with skills (Claude Code docs)](https://code.claude.com/docs/en/skills) — plugin skills are namespaced `/plugin-name:skill-name`.
- [Subagents (Claude Code docs)](https://code.claude.com/docs/en/sub-agents) — agents bundled with a plugin and their model field.
- [Claude Code plugins documentation](https://code.claude.com/docs/en/plugins) — how plugins and their skills are installed and discovered.
