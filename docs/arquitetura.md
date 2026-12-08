# Arquitetura da forja

> 🇧🇷 Português · [🇺🇸 English](arquitetura.en.md) · [← README](../README.md)

Como as peças da forja se conectam, por que cada uma existe e onde cada responsabilidade mora. Para a lista completa de componentes, veja o [catálogo](catalogo.md).

## 1. As cinco peças

| Peça | Onde | Quem carrega | Para quê | Custo de contexto |
| --- | --- | --- | --- | --- |
| **Skills** | `skills/<nome>/SKILL.md` (+ `references/`) | o Claude, quando a descrição combina com o pedido ou quando chamadas (`/forja:<nome>`) | *como* fazer um tipo de trabalho | só a descrição fica sempre visível; o corpo carrega sob demanda |
| **Regras** | `rules/<conjunto>/*.md` → instaladas em `.claude/rules/forja/` | o Claude Code, automaticamente | *que padrão* seguir | `common/` sempre; linguagens só para arquivos que casam com `paths:` |
| **Agentes** | `agents/<nome>.md` | o Claude, ao delegar (ferramenta Agent) | trabalho focado num contexto separado | zero na conversa principal; só o relatório volta |
| **Hooks** | `hooks/*.mjs` + `hooks/hooks.json` | o Claude Code, em eventos | proteger e informar sem depender de lembrar | só quando têm algo a dizer |
| **Scripts** | `scripts/*.mjs` | hooks, skills e você | partes determinísticas | zero (rodam fora do modelo) |

Por que separar assim? Porque cada tipo de conhecimento tem um momento certo para entrar: um padrão de estilo precisa estar presente *enquanto* se escreve (regra); um procedimento longo só quando é preciso (skill); uma revisão independente rende mais sem a conversa inteira no caminho (agente); uma checagem de segredo não pode depender do modelo lembrar (hook); e rodar `mvnw test` deve dar o mesmo resultado sempre (script).

## 1.1 Custo como princípio

Toda peça foi desenhada para gastar pouco: descrições curtas (as das skills raras nem entram no contexto), corpos enxutos com detalhes em `references/`, regras de linguagem só para o tipo de arquivo, hooks e scripts fora do modelo e um **nível de gasto** por projeto (`baixo`, `medio`, `alto`) que limita quantos agentes rodam e com qual modelo. Detalhes em [custos.md](custos.md).

## 2. Visão geral

```mermaid
flowchart TB
    subgraph Projeto do usuário
        CFG[forja/config.yaml]
        CH[forja/changes/*]
        SP[forja/specs/*]
        RL[.claude/rules/forja/*]
        ST[.forja/ notas e retratos]
    end
    subgraph Plugin forja
        direction TB
        HK[hooks/] --> LIB[scripts/lib<br/>patterns · stack · changes]
        SCR[scripts/<br/>forja-check · forja-regras · forja-status · forja-doctor] --> LIB
        SK[skills/] --> SCR
        SK --> AG[agents/]
        RS[rules/] -->|forja-regras.mjs| RL
        SCH[schemas/] --> VAL[scripts/ci/validate.mjs]
    end
    HK -->|session-start lê| CH
    HK -->|pre-compact grava| ST
    SK -->|propor/aplicar/arquivar| CH
    SK -->|arquivar| SP
    SK -->|mudanca iniciar| CFG
```

A biblioteca `scripts/lib/` é o ponto de encontro: os hooks e os scripts usam **os mesmos** detectores de stack, de segredos e de restos de depuração. Assim o `bash-guard` (no commit), o `edit-guard` (na edição), o `stop-check` (ao parar) e o `forja-check` (na verificação) nunca discordam sobre o que é um segredo.

## 3. Um pedido do começo ao fim

```mermaid
sequenceDiagram
    autonumber
    participant U as Usuário
    participant RT as hook forja-router
    participant D as diretor
    participant SK as skills
    participant AG as agentes
    participant HK as hooks de ferramenta
    participant SC as forja-check
    U->>RT: "forja reagendar consulta"
    RT-->>D: nota: rode a triagem
    D->>U: linha de triagem (tipo, rigor, skills)
    D->>SK: propor → especificar → impacto → planejar
    SK->>AG: setores em modo plano (paralelo)
    AG-->>SK: notas de impacto
    SK->>U: plano pronto — aprova?
    U->>SK: aplica
    SK->>HK: Edit/Write/Bash
    HK-->>SK: bloqueia segredo / avisa depuração
    SK->>AG: revisores por stack (paralelo)
    AG-->>SK: achados com arquivo:linha
    SK->>SC: verificar
    SC-->>SK: relatório PASSOU/FALHOU por fase
    SK->>U: pronto + próximo passo (arquivar)
```

## 4. Ciclo de vida de uma sessão (hooks)

```mermaid
flowchart LR
    SS[SessionStart<br/>session-start] --> UP[UserPromptSubmit<br/>forja-router]
    UP --> PRE[PreToolUse<br/>bash-guard · git-guard · edit-guard]
    PRE --> TOOL((ferramenta roda))
    TOOL --> POST[PostToolUse<br/>post-edit · suggest-compact]
    POST --> UP
    POST --> STOP[Stop<br/>stop-check]
    UP -. contexto cheio .-> PC[PreCompact<br/>pre-compact]
    PC --> SS
```

| Evento | Hook | Pode bloquear? | Saída típica |
| --- | --- | --- | --- |
| SessionStart | `session-start` | não | nota com o nível de gasto, mudanças ativas, nota de sessão salva e regras faltando |
| UserPromptSubmit | `forja-router` | não (só nota) | "rode o diretor em modo triagem" |
| PreToolUse (Bash) | `git-guard`, `bash-guard` | sim (`deny`/`ask`) | pede confirmação para `rm -rf /`, nega commit com segredo |
| PreToolUse (Edit/Write) | `edit-guard` | sim | nega segredo no conteúdo, pergunta antes de mexer em `.eslintrc` |
| PreToolUse (Bash) | `output-trim` | não (reescreve) | testes e builds devolvem só as últimas N linhas, com o código de saída real |
| PostToolUse (Edit/Write) | `post-edit` | não | avisa `console.log`; formata se `FORJA_FORMAT=on` |
| PostToolUse (todas) | `suggest-compact` | não | lembra de compactar na próxima fronteira |
| PreCompact | `pre-compact` | não (pode, mas não usa) | grava `.forja/compactacao.md` e instrui o resumo |
| Stop | `stop-check` | no `strict`, uma vez | mensagem ao usuário sobre depuração/segredo no diff |

## 5. Regras em camadas

```mermaid
flowchart TB
    C[common/<br/>sempre carregadas<br/>estilo · testes · segurança · git · revisão · fluxo · performance]
    C --> TS[typescript/<br/>*.ts *.js]
    C --> JV[java/<br/>*.java pom.xml]
    C --> PY[python/] & GO[golang/] & CS[csharp/] & PHP[php/] & SQL[sql/] & WEB[web/]
    TS --> NG[angular/<br/>*.component.ts ...]
    TS --> RE[react/<br/>*.tsx *.jsx]
    TS --> VU[vue/<br/>*.vue]
    JV --> KT[kotlin/<br/>*.kt]
```

O específico vence o geral: uma regra de `golang/` pode contrariar a de `common/` (por exemplo, receivers por ponteiro em vez de imutabilidade), e uma regra do seu projeto em `.claude/rules/projeto/` vence as da forja. Detalhes em [regras.md](regras.md).

## 6. Setores, ferramentas e o diretor

- **Setores** (departamentos) implementam o contrato de `skills/diretor/references/contract.md`: modos `build`, `review` e `plan`, com relatórios em formato fixo para o diretor juntar. Exemplos: `modelar-banco`, `seguranca`, `java-spring`, `testes-integracao`.
- **Ferramentas** são usadas durante o trabalho e nunca convocadas como setor: `verificar`, `revisar`, `regras`, `corrigir-build`, `sessao`...
- O **registro** (`skills/diretor/references/registry.md`) é a fonte da verdade: quando cada setor se aplica, que modelo usa, a tabela de agentes, o roteamento por stack e por pedido. O validador garante que toda skill está no registro e no catálogo.

## 7. Estrutura do repositório

```text
.claude-plugin/        plugin.json e marketplace.json
skills/<nome>/         SKILL.md (inglês, carregado) + references/
pt-br/                 leitura em português das skills e pt-br/regras/ das regras
agents/                26 agentes (front matter: model, effort, maxTurns, tools)
rules/<conjunto>/      13 conjuntos de regras (front matter paths: nas linguagens)
hooks/                 hooks.json, hooks.metadata.json, *.mjs (10 hooks), lib/runtime.mjs
templates/agents/      Explore.md (Explore em Haiku, opcional)
scripts/               forja-check, forja-regras, forja-nivel, forja-custo, forja-status, forja-doctor
scripts/lib/           frontmatter, schema, patterns, stack, changes, nivel (compartilhado)
scripts/ci/validate.mjs  validador do repositório
schemas/               JSON Schemas (skill, agente, regra, hooks, config, manifesto de regras)
tests/                 node:test para hooks, scripts e bibliotecas
docs/                  esta documentação (pt + en)
.github/workflows/     CI (validate + test em Linux e Windows)
```

## 8. Decisões de desenho

| Decisão | Motivo | Alternativa descartada |
| --- | --- | --- |
| Skills, regras e agentes em inglês; leitura em português ao lado | o modelo segue instruções em inglês com menos ambiguidade e o texto é mais curto; humanos leem em português | tudo em português (mais tokens, termos técnicos misturados) |
| Regras instaladas por script, com manifesto de hashes | plugins não distribuem regras; o hash preserva edições do usuário | instruções para copiar à mão (desatualiza e sobrescreve edições) |
| Hooks em Node puro, sem dependências | rodam em Windows, macOS e Linux sem `npm install` | shell scripts (quebram no Windows), pacotes npm (instalação) |
| Perfis de hook + desligamento por id | cada pessoa escolhe o nível de atrito | hooks fixos (ou chatos demais, ou fracos demais) |
| `hooks.metadata.json` separado do `hooks.json` | o Claude Code rejeita chaves desconhecidas no `hooks.json`; o validador junta os dois | ids dentro do `hooks.json` (quebra o carregamento) |
| Bibliotecas compartilhadas entre hooks e scripts | um só conceito de "segredo" e de "stack" | cada hook com sua regex (divergem com o tempo) |
| Poucos agentes, cada um com um papel claro | fácil de escolher e de manter | um agente por framework e variação (catálogo confuso) |
| Nível de gasto gravado em arquivo e anunciado por hooks | sobrevive a conversas novas sem depender de memória | variável de ambiente solta (some, ninguém lembra) |
| Skills raras só por comando | descrição não ocupa contexto até alguém chamar | todas visíveis (~4 mil tokens a mais por mensagem) |
