---
name: modelos
description: "Which Claude model and effort for each task and agent (Haiku, Sonnet, Opus). Command-only. Triggers: /forja:modelos, qual modelo usar, haiku ou opus."
license: MIT
disable-model-invocation: true
metadata:
  role: tool
  department: processo
  argument-hint: "[configurar|recomendar <task>]"
  forja-version: "0.3.0"
---

# Models: which one, where it is set

Picking the model is a cost and quality decision made at four levels: the session, the plan phase, a delegated agent, and a mid-task second opinion. This tool explains each lever, recommends a model for a given task, and, with explicit confirmation, writes the recommended configuration.

## When to use
- "Which model for this task?" (`recomendar <tarefa>`).
- The user wants the Sonnet-writes, Opus-advises setup, or wants to cut cost, or asks how the plugin's agents choose models (`configurar`).
- Something runs on a different model than expected (a subagent, a resumed session, a skill).

**Not for:** choosing the model that powers a feature inside the user's own product (`ia-no-produto`), billing or plan questions (ask Anthropic's documentation or support), prompt writing.

## Core principles
1. **Match the model to the cost of being wrong**, not to the size of the task. Mechanical and reversible: small model. Ambiguous, architectural or expensive to undo: strongest model.
2. **Let the strong model advise, not type.** Most turns are routine; the value of Opus is at decisions (before an approach, on a repeating error, before "done").
3. **Settings the plugin cannot write belong to the user.** A plugin can pin a model on its agents but cannot set the session model or the advisor. Say so.
4. **Verify against the docs.** Aliases, versions and features move; read the current Claude Code documentation before stating a default.
5. **No silent config edits.** Show the snippet, ask, back up, merge.

## Workflow

### `recomendar <tarefa>`
1. **Classify the task** by the table in Rule 7: reversibility, ambiguity, blast radius (production, money, data, security).
2. **Answer in four lines:** recommended model, confidence (high/medium/low), why, fallback if the first attempt fails or stalls.
3. **Say how to apply it** (Rule 4): `/model <alias>` for the session, a subagent for one subtask, plan mode for planning, or the advisor.

### `configurar`
1. **Read the current settings** (`~/.claude/settings.json`; on Windows the `.claude` folder in the user profile) and note existing `model` and `advisorModel`. Result: current state in one line.
2. **Check eligibility** (Rule 11): provider is the Anthropic API or an eligible platform, no `availableModels` restriction excluding the models, no `CLAUDE_CODE_DISABLE_ADVISOR_TOOL`. Result: yes/no with the reason.
3. **Show the exact snippet** (Rule 9) as a merge into the existing file, with what changes and what stays.
4. **Ask for confirmation.** Only then back up the file (`settings.json.bak`) and write the merged JSON.
5. **Verify:** ask the user to restart or run `/model` and `/advisor` to see the values; check the notification "Advisor Tool (experimental) is on".
6. **Report** what was written and how to undo it (restore the backup or run `/advisor off`).

## Rules

### Where the model is chosen
1. Session model, highest priority first: `/model <alias|name>` in the session; `claude --model <alias|name>` at startup; the `ANTHROPIC_MODEL` environment variable; the `model` field in a settings file; for new sessions `ANTHROPIC_DEFAULT_MODEL`. `/model` with no argument opens the picker; choosing Enter saves it as your default (writes `model` to user settings), `s` switches for this session only.
2. Aliases: `sonnet` (latest Sonnet, daily coding), `opus` (latest Opus, complex reasoning), `haiku` (fast, simple tasks), `best` (same as `opus`), `default` (the account's default), `sonnet[1m]` and `opus[1m]` (1M context where not already native), `opusplan`. On the Anthropic API the aliases currently resolve to the newest family versions; other providers may resolve to older ones. `ANTHROPIC_DEFAULT_SONNET_MODEL`, `ANTHROPIC_DEFAULT_OPUS_MODEL` and `ANTHROPIC_DEFAULT_HAIKU_MODEL` change what each alias means. Pin a full model id in a team setting if reproducibility matters; an alias moves with releases.
3. Effort is separate from model: `low`, `medium`, `high`, `xhigh`, `max` (available levels depend on the model), set with `/effort`, `--effort`, `CLAUDE_CODE_EFFORT_LEVEL`, or `effort` in a skill or agent frontmatter. Raise effort on a cheaper model before moving up a model for a hard-but-clear task.
4. Four ways to involve a stronger model, from broad to narrow:
    - Switch the session model (`/model opus`): it runs the whole session from the next request.
    - `opusplan`: Opus during plan mode, Sonnet when executing (enter plan mode with Shift+Tab or `claude --permission-mode plan`).
    - A subagent with `model: opus`: Opus for one delegated subtask, such as the forja `mentor`.
    - The advisor: Sonnet works, and consults Opus at decision points (Rule 9).

### Per-agent and per-skill models
5. A subagent's model is the `model` field of its frontmatter: an alias (`sonnet`, `opus`, `haiku`), a full id, or `inherit`. Resolution order: the model Claude passes for that invocation, then the agent's `model` field, then `CLAUDE_CODE_SUBAGENT_MODEL`, then the main model. With `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` the environment variable overrides the agents' own `model` fields: do not set it if you want forja's agents to keep their models. `effort` in the agent frontmatter overrides the session effort.
6. In this plugin: each of the 26 agents fixes `model`, `effort` and `maxTurns` in its frontmatter (table in `skills/diretor/references/registry.md`): Haiku/low for reading, docs and running scripts (`explorador`, `pesquisador-docs`, `documentador`, `verificador`); Sonnet/medium for code, tests and reviews (the `revisor-*` agents, `testador`, `resolvedor-build`, `executor-e2e`, `planejador`...); Opus only for `mentor` (consolidation at rigor completo), `arquiteto` and `auditor-seguranca` (the safety floor). Department models in the registry: `haiku` for checklists, `sonnet` by default, `sonnet+` = Opus only at spending level `alto`. The spending level (skill `nivel`) caps how many agents run. The built-in Explore agent runs on the session model (Opus on subscriptions): `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-doctor.mjs" --instalar-explore` installs a Haiku Explore in `~/.claude/agents/`. Plugin agents ignore the `hooks`, `mcpServers` and `permissionMode` frontmatter fields. A skill's own `model` field applies only for the turn when the user types its slash command, so durable pinning belongs on agents.
7. Routing table:

| Task | Model | Why | Fallback |
| --- | --- | --- | --- |
| Rename, format, mechanical edit, simple lookup, listing files | haiku | deterministic, reversible | sonnet |
| Reading a repo, mapping modules, extracting facts, drafting docs or changelogs | haiku (agent) | cheap, facts only | sonnet |
| Implementing a planned feature, bug fix, tests, refactor with tests | sonnet | default for code | opus with higher effort |
| Writing a migration, query or API from a clear spec | sonnet | clear but needs care | opus review |
| Architecture, data model, tenant isolation, technology choice | opus | expensive to reverse | opus + `decidir` |
| Security, auth, payments, LGPD, legal-sensitive wording | opus | wrong call is costly | second opinion |
| Ambiguous requirement, conflicting reports, plan review | opus | judgement | ask the user |
| A bug that survived two fixes | opus (or advisor) | fresh reasoning | `diagnosticar` |
| Long routine session with a few hard decisions | sonnet + advisor | cost of Opus only at decisions | opusplan |

8. Cost heuristics: a cheaper main model with the advisor usually costs less than the stronger model throughout, but each advisor call also reads the whole conversation at the advisor's rates; the advisor adds little on short tasks. Use `/usage` to see totals.

### The recommended setup (Sonnet main + Opus advisor)
9. Snippet for the user's `~/.claude/settings.json` (merge, do not overwrite other keys):

```json
{
  "model": "sonnet",
  "advisorModel": "opus"
}
```

   `model` sets the session model for new sessions (a `/model` pick or `--model` still overrides it). `advisorModel` accepts `fable`, `opus`, `sonnet` or a full id; unset means the advisor is off. `/advisor opus` does the same from inside a session and saves it to user settings, `claude --advisor opus` is for one session, `/advisor off` turns it off, and `CLAUDE_CODE_DISABLE_ADVISOR_TOOL=1` disables it entirely. The docs list "Sonnet main + Opus advisor" as a common pairing.
10. The advisor is experimental: behaviour, pricing and availability may change. Claude decides when to consult it (typically before committing to an approach, when an error keeps recurring and before declaring completion); there is no setting to force or limit calls, but a prompt such as "consult the advisor before you continue" works. It receives the whole conversation, so its tokens are billed at the advisor model's rate (API) or count against plan limits (subscription). Keep it in user settings: it is a personal cost choice, not a project rule (the docs list the scope as any settings file and `/advisor` saves to the user file).
11. Eligibility: the Anthropic API, Claude Platform on AWS or Claude Models on Google Cloud (Anthropic managed); not Amazon Bedrock, Google Cloud's Agent Platform or Microsoft Foundry. The advisor must rank at or above the main model (for example Sonnet 5.5 accepts Opus 5 or later, Fable or Sonnet 5.5; Haiku 4.5 can call an advisor but cannot be one), otherwise it is not attached and nothing tells you loudly beyond a notice from `/advisor`. It needs a feature flag fetched from Anthropic, so a session started with something like `DISABLE_TELEMETRY` set may not have it. The `availableModels` allowlist can exclude it. In the Claude app (chat) the model is chosen in the selector; the docs say `/advisor` works in the desktop app of Claude Code, and whether the advisor and per-agent models apply on other app surfaces is not confirmed.
12. Subagents inherit the configured advisor and are checked against their own model.

### Safety
13. Before writing any settings file: show the full merged JSON, say which file, make a `.bak` copy, and wait for an explicit yes. Never edit managed or project settings from here, never set `ANTHROPIC_*` variables or API keys, and never use `CLAUDE_CODE_SUBAGENT_MODEL_FORCE`. Do not claim a price: tell the user to check current pricing.

## Anti-patterns
- Opus for everything "to be safe": cost without proportional quality.
- Haiku for security, migrations or ambiguous requirements.
- Believing a skill's `model` field pins the model when Claude loads the skill itself.
- Setting `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` and then wondering why the `mentor` agent is not on Opus.
- Putting `advisorModel` in a shared project file: it spends the whole team's usage.
- Assuming the advisor is active: check the on-start notification or `/advisor`.
- Hard-coding model ids in docs that outlive them.

## Handoffs
- `decidir`: runs the hard decision on the `mentor` agent (Opus).
- `diretor`: reads the registry's model column when it summons departments; `enxuto` and `compacto` reduce tokens regardless of model.
- `sessao`: `/compact` and `/clear` timing, which also controls cost.
- `custos-cloud`: the money side when the product itself calls models.
- `ia-no-produto`: choosing models for the user's product features.
- `escrever-skill`: when to set `model` and `effort` in a skill or agent.

## Sources
Listed in `references/fontes.md` (for maintainers).
