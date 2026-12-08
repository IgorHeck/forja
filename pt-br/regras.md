> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/regras/SKILL.md`; este texto nunca é carregado pelo Claude.

# Regras de código (regras)

Plugins não conseguem distribuir regras, então a forja as guarda na pasta `rules/` e esta ferramenta copia os conjuntos certos para a pasta de regras do Claude Code. O resultado: toda sessão no projeto segue os mesmos padrões para as linguagens que ele realmente usa, quase sem custo de contexto (regras de linguagem só carregam para os arquivos correspondentes), e as edições do usuário sobrevivem às atualizações.

## Quando usar
- Primeira vez programando num projeto com a forja (o hook `session-start` sugere uma vez quando faltam regras).
- A stack mudou (um front Angular novo ao lado de uma API Java) ou a forja foi atualizada.
- O usuário pergunta quais regras estão ativas, ou quer desligá-las.

**Não serve para:** escrever skills (`escrever-skill`); conhecimento do projeto para o CLAUDE.md (`documentar`); restrições por mudança (`rules` no `forja/config.yaml`, skill `mudanca`).

## Princípios centrais
1. **Em camadas.** `common/` (sempre carregada, curta) + uma pasta por linguagem/framework (com escopo por caminho). O específico vence o geral.
2. **Detectado, depois confirmado.** O script propõe conjuntos a partir de arquivos marcadores; o usuário confirma antes de qualquer gravação.
3. **As edições do usuário vencem.** Um manifesto com hashes faz as atualizações pularem arquivos editados, a menos que o usuário force.
4. **Regras do projeto ficam ao lado, não dentro.** Regras próprias vão para `.claude/rules/projeto/`, nunca para `.claude/rules/forja/`.

## Fluxo
O script é `${CLAUDE_PLUGIN_ROOT}/scripts/forja-regras.mjs` (Node ≥ 18, sem dependências). Rode com Bash a partir da raiz do projeto.

1. **Detectar.** `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-regras.mjs" detectar` → módulos encontrados (inclusive pastas de primeiro nível como `backend/` e `frontend/`) e conjuntos sugeridos.
2. **Confirmar com o usuário** numa mensagem: os conjuntos, o destino (projeto `.claude/rules/forja/` — padrão, compartilhado com a equipe pelo git; ou `--usuario` para `~/.claude/rules/forja/`, todos os projetos desta máquina) e se a pasta vai para o commit.
3. **Instalar.** `... instalar <conjuntos>` (sem conjuntos = os sugeridos; `common` sempre entra). Use `--simular` antes quando o usuário quiser ver o plano.
4. **Relatar** a saída (gravados, iguais, preservados) e dizer que as regras valem a partir da próxima sessão ou depois de `/clear`.
5. **Atualizar** depois de atualizar a forja: `... atualizar` (reinstala os conjuntos do manifesto, preservando arquivos editados; `--forcar` sobrescreve).
6. **Status:** `... status` (versão instalada, conjuntos, arquivos editados, conjuntos faltando para a stack detectada). **Remover:** `... remover [conjuntos]`.
7. Para uma checagem completa da instalação, rode `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-doctor.mjs"`.

## Regras
1. Nunca grave em `.claude/rules/` sem a confirmação do usuário sobre conjuntos e destino.
2. O destino padrão é o projeto; sugira versionar `.claude/rules/forja/` para a equipe compartilhar os padrões. Use `--usuario` só quando o usuário quiser padrões pessoais em todos os projetos.
3. Não edite arquivos dentro de `.claude/rules/forja/` para personalizar; crie `.claude/rules/projeto/<tema>.md` (com front matter `paths:` se for específico de uma linguagem). Regras do projeto sobrepõem as da forja quando conflitam — diga isso na primeira linha do arquivo.
4. Mantenha as regras do projeto curtas e concretas; tudo que for longo ou procedimental vai para uma skill ou para a documentação.
5. Nunca instale conjuntos de linguagens que o projeto não usa "por via das dúvidas": regras com escopo são baratas, mas as irrelevantes ainda confundem revisões.
6. Se o script relatar arquivos preservados (editados) numa atualização, mostre ao usuário quais são e ofereça um diff (`git diff --no-index <plugin>/rules/<conjunto>/<arquivo> .claude/rules/forja/<conjunto>/<arquivo>`); sobrescreva só a pedido.
7. Quando o usuário discordar de uma regra da forja, registre a escolha do projeto em `.claude/rules/projeto/` e, se for um erro da forja, sugira abrir uma issue no repositório da forja.

## Conjuntos disponíveis
| Conjunto | Carrega para | Conteúdo |
| --- | --- | --- |
| `common` | sempre | estilo de código, testes, segurança, fluxo git, revisão de código (quem revisa o quê), fluxo de desenvolvimento (fluxo da forja), performance |
| `java` | `*.java`, arquivos de build | estilo (records, Optional, java.time), padrões Spring/Quarkus/JPA/MyBatis, fatias de teste + Testcontainers + JaCoCo, segurança |
| `kotlin` | `*.kt` | idiomas Kotlin, coroutines, testes com MockK |
| `typescript` | `*.ts`, `*.js` | TS estrito, schemas na borda, padrões Node, Vitest/Jest/Playwright, segurança |
| `angular` | arquivos Angular | componentes por versão, signals/RxJS, rotas, testes, segurança |
| `react` | `*.tsx`, `*.jsx` | componentes, hooks, busca de dados, Next.js, testes, segurança |
| `vue` | `*.vue` | Composition API, Pinia, Nuxt, testes |
| `python` | `*.py` | tipagem, Ruff, padrões FastAPI/Django, pytest, segurança |
| `golang` | `*.go` | erros, contexto, concorrência, HTTP, testes em tabela, segurança |
| `csharp` | `*.cs` | nullable, async, ASP.NET Core, EF Core, xUnit, segurança |
| `php` | `*.php` | strict types, Laravel/Symfony, PHPUnit, segurança |
| `sql` | `*.sql`, migrações | schema, consultas, migrações sem parada, segurança |
| `web` | HTML/CSS/componentes | HTML semântico, acessibilidade (WCAG 2.2), performance web |

O texto completo pode ser lido em português em `pt-br/regras/<conjunto>.md` do repositório da forja.

## Antipadrões
- Colar as regras no CLAUDE.md (sempre carregadas, nunca atualizadas).
- Editar regras da forja instaladas no lugar e depois perder o controle na atualização.
- Instalar os mesmos conjuntos no nível do usuário e do projeto (contexto duplicado).

## Passagens
- `escrever-skill` — quando uma "regra" é na verdade um procedimento.
- `documentar` — conhecimento do projeto para CLAUDE.md e docs.
- `ajuda` — visão geral das configurações da forja; `mudanca` — regras por mudança no `forja/config.yaml`.
- Toda skill de stack (`java-spring`, `angular`, `node-typescript`, `python-backend`, `go-backend`, `dotnet`) supõe o seu conjunto instalado.

## Fontes
- [Claude Code: como o Claude lembra do projeto — `.claude/rules/` e regras por caminho](https://code.claude.com/docs/en/memory) — pasta de regras, front matter `paths`, regras de usuário, comportamento de symlinks.
- [Claude Code: referência de plugins](https://code.claude.com/docs/en/plugins-reference) — componentes de plugin (regras não estão entre eles; daí o instalador).
- [ECC: estrutura em camadas e instalador de rules/](https://github.com/affaan-m/ECC) (MIT) — camadas common + linguagem e "o específico vence o geral"; a forja acrescentou detecção, hashes e preservação de edições.
