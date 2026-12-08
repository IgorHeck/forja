# Terse replies and context hygiene (compacto) — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Claude Code: Manage costs effectively](https://code.claude.com/docs/en/costs) — `/clear` between tasks, `/compact` with focus instructions, `/context`, `/usage`, subagents for verbose work, cost of compacting a large context.
- [Claude Code best practices](https://code.claude.com/docs/en/best-practices) — `/clear` after two failed corrections, `/compact` with a focus, one clean session per task.
- [affaan-m/ECC strategic-compact](https://github.com/affaan-m/ECC/tree/main/skills/strategic-compact) (MIT) — compact at logical boundaries, not arbitrary points; decision guide idea, paraphrased. Its hook and token thresholds are not reproduced here.
- [affaan-m/ECC context-budget](https://github.com/affaan-m/ECC/tree/main/skills/context-budget) (MIT) — use the native live meter (`/context`) instead of estimating; a skill cannot run a slash command for the user.
- Matt Pocock's terse-reply skill (referred to in the catalog as "caveman") was not available in the local clones; this skill's reply rules are own wording.
