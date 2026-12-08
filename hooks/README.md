# hooks/ — os fiscais automáticos

> 🇧🇷 Português · English below · [← README](../README.md)

Hooks são programas que o Claude Code roda **sozinho** em eventos (abrir sessão, antes/depois de usar uma ferramenta, antes de compactar, ao parar). Servem para o que não pode depender do modelo lembrar: não gravar uma chave no código, não apagar a raiz do disco, não despejar 5 mil linhas de log no contexto. Rodam fora do modelo, então **não gastam tokens**, a não ser quando escrevem um aviso curto.

```text
hooks/
  hooks.json            o que o Claude Code carrega: evento → comando
  hooks.metadata.json   id, evento, perfil mínimo e efeito de cada hook (conferido pelo validador)
  lib/runtime.mjs       leitura do evento, perfis, desligamento por id, respostas
  <id>.mjs              um arquivo por hook (Node puro, sem dependências)
```

| Hook | Evento | Perfil | Faz |
| --- | --- | --- | --- |
| `session-start` | SessionStart | minimal | anuncia nível de gasto, mudanças ativas, regras faltando |
| `forja-router` (`router`) | UserPromptSubmit | minimal | chama o diretor e repete o nível; lê "forja alto: ..." |
| `bash-guard` | PreToolUse (Bash) | minimal | pergunta antes de comandos destrutivos; nega commit com segredo |
| `edit-guard` | PreToolUse (Edit/Write) | minimal | nega segredos; pergunta antes de `.env` e configs de lint |
| `output-trim` | PreToolUse (Bash) | standard | testes/builds devolvem só as últimas 40/80/200 linhas, com o código de saída real |
| `git-guard` | PreToolUse (Bash) | strict | pergunta antes de reescrever histórico |
| `post-edit` | PostToolUse (Edit/Write) | standard | avisa depuração esquecida; formatador opcional |
| `suggest-compact` | PostToolUse | standard | lembra de compactar na fronteira certa |
| `pre-compact` | PreCompact | standard | salva `.forja/compactacao.md` e diz ao resumo o que manter |
| `stop-check` | Stop | standard | avisa depuração/segredo no diff |

Controle: `FORJA_HOOK_PROFILE=minimal|standard|strict`, `FORJA_DISABLED_HOOKS=<id>,<id>`, `FORJA_HOOKS=off`. Detalhes, variáveis e como escrever um hook: [docs/hooks.md](../docs/hooks.md). Testes: [`../tests/hooks.test.mjs`](../tests/hooks.test.mjs).

---

**English.** Hooks are programs Claude Code runs by itself on events; they enforce what must not depend on the model remembering and cost no tokens except for short notes. `hooks.json` is what Claude Code loads; `hooks.metadata.json` holds ids, profiles and effects; `lib/runtime.mjs` is shared. Ten hooks: session-start, router, bash-guard, edit-guard, output-trim, git-guard, post-edit, suggest-compact, pre-compact, stop-check. Details: [docs/hooks.en.md](../docs/hooks.en.md).
