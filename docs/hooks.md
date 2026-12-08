# Hooks

> 🇧🇷 Português · [🇺🇸 English](hooks.en.md) · [← README](../README.md)

Hooks são comandos que o Claude Code roda sozinho em eventos (início de sessão, antes/depois de usar uma ferramenta, antes de compactar, ao parar). Eles existem para o que **não pode depender do modelo lembrar**: não gravar uma chave da AWS no código, não apagar a raiz do disco, não esquecer um `console.log`.

Todos os hooks da forja são Node puro (rodam em Windows, macOS e Linux sem instalar nada), leem o JSON do evento pela entrada padrão e respondem no formato oficial do Claude Code. Eles **nunca reescrevem** o seu pedido nem os comandos: só acrescentam uma nota, pedem confirmação ou negam.

## Perfis

```mermaid
flowchart LR
    M[minimal<br/>segurança essencial] --> S[standard<br/>padrão: segurança + qualidade] --> X[strict<br/>avisos viram confirmações]
```

| Hook | minimal | standard | strict |
| --- | --- | --- | --- |
| `session-start` | ✔ | ✔ | ✔ |
| `router` | ✔ | ✔ | ✔ |
| `bash-guard` — destrutivos e segredo no commit | ✔ | ✔ | ✔ |
| `bash-guard` — depuração e mensagem de commit | — | avisa | pergunta |
| `edit-guard` — segredo e `.env` | ✔ | ✔ | ✔ |
| `edit-guard` — config de lint, lockfile, specs, regras | — | pergunta/avisa | pergunta |
| `git-guard` | — | — | ✔ |
| `output-trim` | — | ✔ (linhas pelo nível de gasto) | ✔ |
| `post-edit` — depuração | — | avisa | avisa |
| `post-edit` — formatador | — | com `FORJA_FORMAT=on` | ✔ |
| `suggest-compact` | — | ✔ | ✔ |
| `pre-compact` | — | ✔ | ✔ |
| `stop-check` | — | mensagem para você | faz o Claude limpar (uma vez) |

Escolha com `FORJA_HOOK_PROFILE` no bloco `env` do `settings.json`. Desligue um hook com `FORJA_DISABLED_HOOKS=<id>,<id>` e todos com `FORJA_HOOKS=off`.

## Cada hook

### `session-start` — SessionStart (`startup`, `resume`, `clear`, `compact`)
Dentro de um projeto, acrescenta uma nota curta (até ~1000 caracteres): o **nível de gasto** em vigor e o que ele permite (sempre — é assim que o nível sobrevive a conversas novas), mudanças forja ativas com progresso (`3/7 tarefas`), se existe `.forja/sessao.md` para retomar e, só quando faltam, os conjuntos de regras da stack. Numa conversa nova (`startup`, `clear`) apaga o nível só-de-sessão (`.forja/nivel-sessao`). Fica calado fora de projetos.

### `router` (`forja-router.mjs`) — UserPromptSubmit
- Mensagem começando com `forja` → manda rodar o `diretor` em modo triagem.
- `/forja:<skill>` → "checagem de rota": a skill serve? faltam outras?
- Qualquer outro pedido dentro de um projeto → nota de triagem automática (desligue com `FORJA_AUTO=off`).
- Toda nota leva o nível de gasto. `forja alto: ...`, `forja baixo ...`, "capricha" ou "faz no barato" mudam o nível **só naquela tarefa**.
- As notas são curtas (~25 palavras) porque este hook roda em todo pedido.

### `bash-guard` — PreToolUse (Bash, PowerShell)
| Situação | Resposta |
| --- | --- |
| `rm -rf /`, `~` ou `.`; `Remove-Item -Recurse` na raiz | pergunta |
| `DROP DATABASE/SCHEMA`, `TRUNCATE TABLE`, `DELETE` sem `WHERE` | pergunta |
| `terraform destroy`, `kubectl delete ns`, `docker system prune -a` | pergunta |
| `curl ... \| sh`, `chmod -R 777`, `mkfs`, `dd of=/dev/...` | pergunta |
| `npm publish`, `mvn deploy`, `gradle publish`, `twine upload` | pergunta |
| `git commit` com chave privada, token AWS/GitHub/Stripe/Anthropic/OpenAI no diff preparado | **nega** |
| `git commit` com credencial genérica, `console.log`/`System.out.println` no diff, assunto fora do Conventional Commits | nota (standard) · pergunta (strict) |

### `edit-guard` — PreToolUse (Write, Edit, MultiEdit)
| Situação | Resposta |
| --- | --- |
| conteúdo com segredo de alta confiança | **nega** |
| gravar num `.env` real (não `.env.example`) | pergunta |
| editar config **existente** de lint/formatação/análise (ESLint, Prettier, Biome, Checkstyle, PMD, SpotBugs, Ruff, golangci, detekt, PHPStan, `.editorconfig`...) | pergunta (standard) |
| credencial genérica, lockfile à mão, `forja/specs/` à mão, regra da forja instalada | nota (standard) · pergunta (strict) |

Por que proteger configs de lint? Porque o jeito mais comum de "fazer o lint passar" é enfraquecer a regra em vez de corrigir o código. Criar uma config nova é livre; mexer numa existente pede o seu "sim".

### `git-guard` — PreToolUse (Bash, PowerShell)
Pergunta antes de `push --force`, push direto na `main`, `reset --hard`, `clean -f`, `checkout .`, `branch -D`, `rebase`, `commit --amend`, `filter-repo`, `stash drop`, `--no-verify`, `reflog expire`. Desligado por padrão; ligue com `FORJA_GIT_GUARD=on` ou o perfil `strict`.

### `output-trim` — PreToolUse (Bash)
Comandos de teste, build, lint e checagem de tipos (`mvn`, `gradle`, `npm test/build/lint`, `ng test/build`, `npx vitest/jest/tsc`, `pytest`, `go test/build/vet`, `dotnet test/build`, `phpunit`...) imprimem milhares de linhas, e tudo entraria no contexto. Este hook reescreve o comando para devolver só as **últimas N linhas** — onde ficam as falhas e o resumo — mantendo o **código de saída real** (`set -o pipefail`). N segue o nível: `baixo` 40, `medio` 80, `alto` 200 (ou `FORJA_TRIM_LINES`). Não mexe em comandos que já têm `|` ou `>`, em modos watch/dev/serve nem em nada que não seja um executor de teste/build. Precisa do log inteiro? Peça para redirecionar a um arquivo e usar `grep`, ou `FORJA_DISABLED_HOOKS=output-trim`.

### `post-edit` — PostToolUse (Write, Edit, MultiEdit)
- Procura restos de depuração **no texto que acabou de ser escrito** (não no arquivo inteiro): `console.log`, `debugger`, `System.out.println`, `printStackTrace()`, `breakpoint()`, `var_dump`... Ignora testes, `scripts/`, `bin/`, `cli/`.
- `FORJA_FORMAT=on` (ou strict): roda o formatador **que o projeto já tem configurado** (Biome, Prettier, ruff/black, gofmt, google-java-format). Nunca instala nada.
- `FORJA_TYPECHECK=on`: roda `tsc --noEmit` e mostra só os erros do arquivo editado.

### `suggest-compact` — PostToolUse (todas)
Conta chamadas de ferramenta por sessão. Na 80ª e depois a cada 40 (ajuste com `FORJA_COMPACT_AT` e `FORJA_COMPACT_EVERY`) lembra o Claude de sugerir `/compact` **na próxima fronteira natural** — nunca no meio de uma depuração. Os contadores ficam em `${CLAUDE_PLUGIN_DATA}`.

### `pre-compact` — PreCompact
Antes de compactar, grava `.forja/compactacao.md` (branch, últimos commits, `git status`, mudanças ativas) e entrega ao resumidor a lista do que precisa sobreviver: objetivo, mudança ativa, comandos que falharam com o erro exato, decisões, próximo passo.

### `stop-check` — Stop
Quando o Claude termina uma resposta, olha as linhas **adicionadas** no diff (`git diff HEAD`) procurando depuração e segredos. No standard avisa você uma vez por conjunto de achados; no strict bloqueia a parada uma vez para o Claude limpar. Respeita `stop_hook_active` (nunca entra em laço).

## Variáveis

| Variável | Padrão | Efeito |
| --- | --- | --- |
| `FORJA_HOOKS` | `on` | `off` desliga todos |
| `FORJA_HOOK_PROFILE` | `standard` | `minimal` · `standard` · `strict` |
| `FORJA_DISABLED_HOOKS` | vazio | ids separados por vírgula |
| `FORJA_ROUTER` | `on` | `off` desliga o roteador |
| `FORJA_AUTO` | `on` | `off`/`prefix`: só o prefixo `forja` e `/forja:` |
| `FORJA_GIT_GUARD` | `off` | `on` liga em qualquer perfil; `off` desliga até no strict |
| `FORJA_FORMAT` | `off` | `on` liga o formatador; `off` desliga até no strict |
| `FORJA_TYPECHECK` | `off` | `on` roda `tsc` em edições TypeScript |
| `FORJA_COMPACT_AT` | `80` | primeira lembrança de compactar |
| `FORJA_COMPACT_EVERY` | `40` | intervalo das lembranças seguintes |
| `FORJA_NIVEL` | — | nível de gasto padrão do usuário (`baixo`, `medio`, `alto`); projeto, pessoal e sessão vencem ([custos.md](custos.md)) |
| `FORJA_TRIM_LINES` | pelo nível | força o número de linhas do `output-trim` |

## Como os arquivos se organizam

```text
hooks/
  hooks.json             o que o Claude Code carrega (eventos → comandos)
  hooks.metadata.json    id, evento, perfil e efeito de cada hook (o validador confere contra o hooks.json)
  lib/runtime.mjs        leitura do evento, perfis, desligamento por id, respostas
  *.mjs                  um arquivo por hook
scripts/lib/patterns.mjs padrões de segredo, depuração, configs protegidas, Conventional Commits
scripts/lib/stack.mjs    detecção de stack (também usada pelos scripts)
```

## Escrevendo um hook novo

1. Crie `hooks/<id>.mjs` usando `hooks/lib/runtime.mjs`: `if (!hookEnabled("<id>", "<perfil>")) quit();`, `const input = await readInput();` e responda com `decide()`, `addContext()`, `tellUser()` ou `emit()`.
2. Ligue no `hooks/hooks.json` com `node "${CLAUDE_PLUGIN_ROOT}/hooks/<id>.mjs"` e um `timeout`.
3. Registre em `hooks/hooks.metadata.json` (id, script, evento, perfil, efeito, descrição).
4. Escreva testes em `tests/hooks.test.mjs` com `runHook()`.
5. `npm run validate && npm test`.
6. Documente aqui, em `hooks.en.md` e no [catálogo](catalogo.md).

Regras de ouro: saia rápido quando não tiver nada a dizer (saída vazia), nunca imprima o JSON de entrada, prefira `ask` a `deny` quando o usuário pode ter um bom motivo, e use os padrões de `scripts/lib/patterns.mjs` em vez de criar regex próprias.
