# Custo de tokens

> 🇧🇷 Português · [🇺🇸 English](custos.en.md) · [← README](../README.md)

Economia de tokens é prioridade na forja. Este documento explica onde a forja gasta, como ela economiza, como escolher o nível de gasto e como medir.

## 1. Onde o token vai

```mermaid
flowchart LR
    subgraph Fixo["Fixo: toda mensagem"]
        D[descrições das skills visíveis]
        A[descrições dos agentes]
        C[regras common]
    end
    subgraph Demanda["Sob demanda"]
        S[corpo da skill usada<br/>fica na sessão]
        L[regras de linguagem<br/>só no tipo de arquivo]
        R[references/<br/>só quando lidas]
    end
    subgraph Trabalho["Trabalho"]
        AG[subagentes<br/>cada um com seu contexto]
        O[saída de comandos<br/>logs de teste e build]
        T[respostas e raciocínio<br/>saída custa ~5x a entrada]
    end
```

| Peça | 0.2.0 | 0.3.0 | Como |
| --- | --- | --- | --- |
| Descrições das skills (fixo) | ~20 mil tokens | **~3,7 mil** | descrições ≤ 300 caracteres; 15 skills raras só por comando (custam 0) |
| Descrições dos agentes (fixo) | ~2 mil | **~0,8 mil** | uma frase de quando usar |
| Regras `common` (fixo) | ~4 mil | **~1,9 mil** | só o essencial; detalhes nas skills |
| **Total fixo por mensagem** | **~26 mil** | **~6,3 mil (−75%)** | `node scripts/forja-custo.mjs` |
| Corpo de uma skill usada | ~5–7 mil | ~3–5 mil | checklist de revisão, plano e fontes movidos para `references/` |
| `diretor` (a skill mais usada) | ~5,4 mil | ~3,3 mil | fluxos `revisar`/`montar`/`continuar` em `references/fluxos.md` |
| Logs de teste/build | inteiros | últimas 40/80/200 linhas | hook `output-trim` |
| Subagentes num pedido médio | até ~10, alguns Opus | até 3, Sonnet/Haiku | nível de gasto + modelo certo por agente |

Os números são estimativas (~4 caracteres por token) a partir do tamanho dos arquivos. Os números reais da sua sessão estão em `/context` e `/usage`.

## 2. Nível de gasto

O nível controla quanto trabalho a forja dispara. É gravado em arquivo e vale em todas as conversas do projeto.

| | 🟢 baixo | 🟡 medio (padrão) | 🔴 alto |
| --- | --- | --- | --- |
| Rigor na dúvida | leve | leve | padrao |
| Setores no `impacto` | 0–1 | até 3 | até 6 |
| Subagentes sem perguntar | 1 | 3 | 6 |
| Revisão | só o `revisor` geral | 1 revisor da stack (vários só em área sensível ou > ~200 linhas) | revisores por stack + `analista-testes` |
| Opus | pergunta antes | só no rigor completo | em decisões caras |
| `output-trim` | 40 linhas | 80 | 200 |
| e2e e cobertura no `verificar` | só a pedido | jornadas afetadas | sempre |
| Respostas | telegráficas | diretas | completas |

**Piso de segurança:** em qualquer nível, mudanças em autenticação, dinheiro, dados pessoais/de saúde, tenants ou migrações de produção passam por revisão de segurança. No `baixo`, a forja avisa e pergunta se sobe o nível naquela tarefa.

### Como mudar

```text
/forja:nivel                     mostra o nível em vigor e de onde vem
/forja:nivel baixo               grava no forja/config.yaml (projeto, vai no git)
/forja:nivel alto --pessoal      só você, neste projeto (.forja/nivel, fora do git)
/forja:nivel alto --sessao       só até a próxima conversa nova ou /clear
/forja:nivel limpar --sessao     volta ao nível do projeto
forja alto: revisa a migração    só nesta tarefa
"capricha nessa" / "faz no barato"   o roteador entende como alto / baixo nesta tarefa
```

```mermaid
flowchart LR
    T[tarefa] --> S[sessão] --> P[pessoal] --> PR[projeto] --> U[FORJA_NIVEL] --> D[medio]
```

O mais à esquerda que existir vence. O hook `session-start` anuncia o nível no início de toda conversa e o `forja-router` o repete em todo pedido, então nada depende de memória.

## 3. Modelo certo para cada coisa

| Trabalho | Modelo | Agentes |
| --- | --- | --- |
| Ler, explorar, documentar, rodar scripts e ler relatórios | **Haiku** (effort low) | `explorador`, `pesquisador-docs`, `documentador`, `verificador` |
| Código, testes, revisões, planejamento, build | **Sonnet** (effort medium) | `revisor-*`, `testador`, `resolvedor-build`, `executor-e2e`, `planejador`, `simplificador`... |
| Decisões caras de errar: arquitetura, segurança, consolidação | **Opus** (effort medium/high) | `arquiteto`, `auditor-seguranca`, `mentor` |

- Todo agente tem `maxTurns` (teto de passos) para não rodar sem fim.
- Setores do registro: `haiku` para checklists, `sonnet` por padrão, `sonnet+` = Opus só no nível `alto`.
- Regra de escalada: comece pelo mais barato; suba só se a tentativa falhou ou se o piso de segurança se aplica.
- **A conversa principal** usa o modelo que você escolher (`/model`, `/effort`); a forja não troca sozinha. Para o dia a dia: Sonnet; para planejar algo grande: `opusplan` (Opus no plan mode, Sonnet executando).
- **Explore em Haiku:** o agente Explore embutido roda no modelo da sessão (Opus na assinatura). `node scripts/forja-doctor.mjs --instalar-explore` instala um Explore em Haiku em `~/.claude/agents/`.

## 4. Hábitos que economizam (documentação oficial do Claude Code)

| Hábito | Por quê |
| --- | --- |
| `/clear` ao trocar de tarefa (antes, `/forja:sessao salvar`) | `/clear` custa zero; contexto velho é reenviado em toda mensagem |
| `/compact` só nas fronteiras, com o que manter | compactar lê a conversa inteira |
| Pedidos específicos ("valida o CPF em `PacienteService`") | pedidos vagos fazem o Claude varrer o projeto |
| Plan mode (Shift+Tab) em tarefas grandes | evita refazer trabalho no caminho errado |
| `/effort low` em tarefas simples | raciocínio é cobrado como saída |
| CLIs (`gh`, `aws`) em vez de MCPs quando der | MCP ocupa contexto com ferramentas |
| CLAUDE.md com menos de ~200 linhas | ele é carregado em toda sessão |
| `/usage` de tempos em tempos | mostra o que pesou e recomenda ações (tecla `f` aplica) |

## 5. Medindo

```text
node scripts/forja-custo.mjs        custo fixo da forja, skills mais pesadas, regras por linguagem, agentes por modelo
/context                            janela da sessão agora
/usage                              tokens, custo, cache e recomendações
```

O validador (`npm run validate`) tem **orçamentos** que impedem a forja de engordar de novo: descrições visíveis ≤ 18 mil caracteres, descrições de agentes ≤ 4,5 mil, `common` ≤ 9 mil, corpo de skill ≤ 24 mil e descrição de skill ≤ 320 caracteres.

## Fontes

- [Claude Code: Manage costs](https://code.claude.com/docs/en/costs) — `/usage`, modelos, effort, hooks que filtram saída, subagentes, `/clear` × `/compact`.
- [Claude Code: Skills](https://code.claude.com/docs/en/skills) — descrições sempre no contexto, `disable-model-invocation`, corpo que fica na sessão, `context: fork`.
- [Claude Code: Subagents](https://code.claude.com/docs/en/sub-agents) — `model`, `effort`, `maxTurns`, troca do Explore.
- [ECC](https://github.com/affaan-m/ECC) — tabela de modelos por tarefa, `context-budget`, perfis de instalação.
- [Caveman](https://github.com/JuliusBrussee/caveman) e [SuperClaude token-efficiency](https://www.skills.sh/superclaude-org/superclaude_framework/token-efficiency) — respostas compactas (ideia; a forja usa uma regra curta em vez de uma skill sempre carregada).
