# Apply a change (aplicar) — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [OpenSpec: openspec-apply-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-apply-change/SKILL.md) (MIT, Fission AI; read) — select change, read context files, loop with minimal edits, pause conditions, never narrow specified behavior, tick only when fully done; the CLI parts are replaced by file reads.
- [OpenSpec: openspec-verify-change](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-verify-change/SKILL.md) (MIT, Fission AI; read) — what verify expects, so apply leaves evidence it can check.
- [OpenSpec: docs/opsx.md](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) (MIT, Fission AI; read) — the fluid "actions on a change" model: apply may update artifacts.
- [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) — commit message format used per task group.
- Kept from the removed `implementar-plano` (own earlier skill, from github/spec-kit, obra/superpowers and addyosmani/agent-skills, MIT): proof before ticking, stop conditions, disjoint-file delegation with review, report of blockers as they happen.
