# schemas/ — o formato obrigatório de cada arquivo

> 🇧🇷 Português · English below · [← README](../README.md)

JSON Schemas que dizem **quais campos cada arquivo precisa ter, quais valores são aceitos e quais limites valem**. São usados pelo validador ([`../scripts/ci/validate.mjs`](../scripts/ci/validate.mjs), no CI) e pelo seu editor (autocompletar e erro sublinhado).

| Schema | Valida | Destaques |
| --- | --- | --- |
| `skill.schema.json` | front matter de `skills/*/SKILL.md` | descrição de 60 a 320 caracteres, departamento de uma lista fixa, `disable-model-invocation` |
| `agent.schema.json` | front matter de `agents/*.md` | `model` (haiku/sonnet/opus), `effort` e `maxTurns` obrigatórios, descrição ≤ 260 |
| `rule.schema.json` | front matter `paths:` das regras de linguagem | ao menos um glob |
| `hooks-metadata.schema.json` | `hooks/hooks.metadata.json` | id, script, evento, perfil, efeito |
| `forja-config.schema.json` | `forja/config.yaml` do seu projeto | `nivel` (baixo/medio/alto), `language`, `context`, `rules`, `rigor`, `departments` |
| `regras-manifest.schema.json` | `.claude/rules/forja/.forja-regras.json` | versão, conjuntos e hash de cada arquivo |

Para o editor validar o `forja/config.yaml`, coloque na primeira linha:

```yaml
# yaml-language-server: $schema=https://raw.githubusercontent.com/IgorHeck/forja/main/schemas/forja-config.schema.json
```

---

**English.** JSON Schemas defining the required fields, accepted values and limits of each file (skills, agents, rules, hook metadata, the project's `forja/config.yaml` and the rules manifest). The validator uses them in CI and editors use them for completion. The description limits are part of forja's token budget.
