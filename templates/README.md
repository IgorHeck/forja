# templates/ — arquivos para instalar fora do plugin

> 🇧🇷 Português · English below · [← README](../README.md)

Coisas que o plugin não consegue carregar sozinho e que você instala por um script, com o seu "sim".

| Arquivo | Para quê | Como instalar |
| --- | --- | --- |
| `agents/Explore.md` | agente **Explore em Haiku**. O Explore embutido do Claude Code roda no modelo da sessão (Opus na assinatura); um agente de usuário com o mesmo nome o substitui e deixa a exploração de código muito mais barata | `node scripts/forja-doctor.mjs --instalar-explore` (copia para `~/.claude/agents/Explore.md`, nunca sobrescreve) |

Para desfazer, apague `~/.claude/agents/Explore.md`. Mais em [docs/custos.md](../docs/custos.md).

---

**English.** Files the plugin cannot load by itself and that you install through a script: `agents/Explore.md`, a Haiku Explore that replaces the built-in one (which runs on the session model, Opus on subscriptions). Install with `forja-doctor --instalar-explore`; delete `~/.claude/agents/Explore.md` to undo.
