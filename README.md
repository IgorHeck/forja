# forja

> 🇧🇷 Português (principal) · [🇺🇸 English](README.en.md)

Plugin do Claude Code para construir sistemas de ponta a ponta **gastando poucos tokens**. Você faz o pedido; o **diretor** entende o que é, escolhe as skills (setores de uma "empresa"), chama agentes especialistas com o modelo certo para cada coisa e para quando precisa da sua aprovação. Hooks protegem e informam sozinhos, regras por linguagem mantêm o padrão do código e scripts fazem o que precisa ser exato.

| | Quantidade | Pasta |
| --- | --- | --- |
| Skills (setores e ferramentas) | 98 (15 só por comando) | [`skills/`](skills/) |
| Agentes (Haiku, Sonnet, Opus) | 26 | [`agents/`](agents/) |
| Conjuntos de regras por linguagem | 13 | [`rules/`](rules/) |
| Hooks | 10 | [`hooks/`](hooks/) |
| Scripts (sem dependências) | 6 + validador | [`scripts/`](scripts/) |
| Schemas JSON | 6 | [`schemas/`](schemas/) |

Stacks com departamento, regras e revisor próprios: **Java/Kotlin (Spring Boot, Quarkus, JPA, MyBatis)**, **Angular**, **TypeScript/JavaScript (Node, NestJS)**, **React/Next.js**, **Python**, **Go**, **C#/.NET**; regras também para Vue, PHP, SQL e web.

---

## Começo rápido

```text
/plugin marketplace add IgorHeck/forja
/plugin install forja@forja
```

Dentro do seu projeto, uma vez:

```text
/forja:regras instalar      detecta a stack e instala as regras de código (pede confirmação)
/forja:nivel medio          define quanto a forja pode gastar neste projeto (baixo | medio | alto)
```

Depois, é só pedir:

```text
forja adiciona confirmação de consulta por WhatsApp
```

---

## O diretor: a porta de entrada

Você não precisa decorar 98 skills. Comece qualquer pedido com **`forja`** (ou só peça normalmente; o hook `forja-router` chama o diretor) e ele:

1. **classifica** o pedido: pergunta, ajuste trivial, bug, mudança pequena, funcionalidade, alto risco, revisão do sistema, sistema novo, docs, deploy ou continuar;
2. **dimensiona pelo nível de gasto** (quantos setores, agentes e com qual modelo);
3. **mostra uma linha de triagem antes de fazer qualquer coisa**:

```text
forja ▸ tipo M · nível medio · rigor padrão · especificar → impacto (modelar-banco, seguranca) → planejar · ~2 agentes Sonnet · paro depois do plano.
Para mudar: "forja alto: ...", "leve", "sem forja".
```

4. roda as skills na ordem certa e **para depois do plano** até você dizer "aplica".

```mermaid
flowchart LR
    U([seu pedido]) --> R{{hook forja-router<br/>+ nível de gasto}}
    R --> D[diretor<br/>triagem]
    D -->|pergunta / trivial| X[responde ou faz direto]
    D -->|bug| DG[diagnosticar]
    D -->|mudança| P[propor → aplicar → revisar → verificar → arquivar]
    D -->|sistema inteiro| RV[revisar / montar]
    P --> A[agentes<br/>Haiku · Sonnet · Opus]
    P --> S[scripts<br/>forja-check...]
```

| Comando do diretor | Para |
| --- | --- |
| `forja <pedido>` | qualquer pedido (triagem automática) |
| `forja continua` | seguir o plano ou a mudança em andamento |
| `/forja:diretor revisar` | revisar o sistema inteiro, setor por setor |
| `/forja:diretor montar <descrição>` | planejar um sistema novo por fases |
| `/forja:diretor encaminhar <pedido>` | só descobrir qual skill resolve |
| `/forja:diretor equipe` | ver os setores |

---

## Nível de gasto: baixo, médio ou alto

A forja trata custo de tokens como prioridade. Você escolhe o nível **uma vez por projeto**; ele fica salvo em `forja/config.yaml` e é anunciado em toda conversa nova pelo hook `session-start`.

| | 🟢 baixo | 🟡 medio (padrão) | 🔴 alto |
| --- | --- | --- | --- |
| Setores consultados numa funcionalidade | 0–1 | até 3 | até 6 |
| Agentes sem perguntar | 1 | 3 | 6 |
| Revisão | 1 revisor geral | 1 revisor da stack (vários em área sensível) | revisores por stack em paralelo |
| Opus | só se você aceitar | só em alto risco | decisões caras |
| Logs de teste/build | últimas 40 linhas | 80 | 200 |
| Respostas | telegráficas | diretas | completas |

```text
/forja:nivel                    mostra o nível e de onde vem
/forja:nivel baixo              projeto (vai no git)
/forja:nivel alto --pessoal     só você, neste projeto
/forja:nivel alto --sessao      só nesta conversa
forja alto: revisa a migração   só nesta tarefa  ("capricha" e "faz no barato" também funcionam)
```

**Piso de segurança:** em qualquer nível, autenticação, dinheiro, dados pessoais/de saúde, tenants e migrações de produção recebem revisão de segurança. No `baixo` a forja avisa e pergunta.

Quanto custa e como medir: [docs/custos.md](docs/custos.md) e `node scripts/forja-custo.mjs`. O custo fixo da forja é de **~6 mil tokens por mensagem** (era ~26 mil na 0.2.0).

---

## Comandos mais usados

| Situação | Comando |
| --- | --- |
| Não sei qual skill usar | `/forja:ajuda` ou `forja <pedido>` |
| Pedido novo | `forja <pedido>` |
| Ver mudanças em andamento | `/forja:mudanca status` |
| Revisar antes do PR | `/forja:revisar` |
| "Está pronto?" | `/forja:verificar` (roda build, tipos, lint, testes, segredos) |
| Build quebrou | `/forja:corrigir-build` |
| Bug estranho | `/forja:diagnosticar` |
| Cobertura / testes fracos | `/forja:cobertura-testes` |
| Parar por hoje / retomar | `/forja:sessao salvar` · `/forja:sessao retomar` |
| Mudar o nível de gasto | `/forja:nivel <baixo\|medio\|alto>` |
| Instalar/atualizar regras | `/forja:regras instalar` · `/forja:regras atualizar` |
| Conferir a instalação | `node <forja>/scripts/forja-doctor.mjs` |

Lista completa: [docs/catalogo.md](docs/catalogo.md).

---

## As peças e como se conectam

| Peça | O que é | Quando entra | Custo |
| --- | --- | --- | --- |
| [**Skills**](skills/) | manuais de "como fazer" cada trabalho | quando o pedido combina ou você chama `/forja:<nome>` | descrição curta sempre; corpo só quando usada; 🔒 15 só por comando |
| [**Agentes**](agents/) | especialistas que trabalham à parte e devolvem relatório | quando uma skill ou o diretor delega | o modelo de cada um (Haiku/Sonnet/Opus) |
| [**Regras**](rules/) | padrões de código por linguagem | sempre (`common`) ou ao mexer naquele tipo de arquivo | ~2 mil tokens fixos |
| [**Hooks**](hooks/) | fiscais automáticos em eventos | sozinhos | zero (rodam fora do modelo) |
| [**Scripts**](scripts/) | o que precisa ser exato: verificar, instalar regras, nível, custo | hooks, skills e você | zero |
| [**Schemas**](schemas/) | formato obrigatório dos arquivos | validador e editor | — |

```mermaid
flowchart TB
    H{{hooks}} -->|nível + triagem| D[diretor]
    D --> SK[skills]
    SK --> AG[agentes]
    SK --> SC[scripts]
    RG[(regras instaladas)] -. padrões .-> SK & AG
    H -. bloqueiam segredos, cortam logs .-> T[ferramentas do Claude]
```

### O fluxo de uma mudança

```text
propor (especificar → impacto → planejar)  →  você aprova  →  aplicar (tdd)  →  revisar  →  verificar  →  arquivar
```

No seu projeto ficam: `forja/config.yaml` (contexto, nível), `forja/changes/<mudança>/` (proposta, specs, impacto, tarefas), `forja/specs/` (comportamento atual), `.claude/rules/forja/` (regras) e `.forja/` (notas de sessão, fora do git).

### Hooks

| Hook | O que faz |
| --- | --- |
| `session-start` | anuncia o nível, as mudanças ativas e as regras que faltam |
| `router` | chama o diretor e repete o nível em todo pedido |
| `bash-guard` | pergunta antes de comandos destrutivos; bloqueia commit com segredo |
| `edit-guard` | bloqueia segredo no código; pergunta antes de afrouxar config de lint |
| `output-trim` | testes e builds devolvem só o final do log (economia grande) |
| `git-guard` | pergunta antes de reescrever histórico (opcional) |
| `post-edit` · `stop-check` | avisam `console.log`/`System.out.println` esquecidos |
| `suggest-compact` · `pre-compact` | compactar na hora certa sem perder o estado |

Perfis: `FORJA_HOOK_PROFILE=minimal|standard|strict`. Desligar um: `FORJA_DISABLED_HOOKS=<id>`. Detalhes: [docs/hooks.md](docs/hooks.md).

---

## Configurações (bloco `env` do `settings.json`)

| Variável | Padrão | Para |
| --- | --- | --- |
| `FORJA_NIVEL` | `medio` | seu nível padrão quando o projeto não define |
| `FORJA_HOOK_PROFILE` | `standard` | intensidade dos hooks |
| `FORJA_AUTO` | `on` | `off`: o diretor só entra com o prefixo `forja` |
| `FORJA_DISABLED_HOOKS` | — | desligar hooks específicos |
| `FORJA_GIT_GUARD` · `FORJA_FORMAT` · `FORJA_TYPECHECK` | `off` | guarda de git, formatador, tsc após edição |

---

## Documentação

| Documento | Para quê |
| --- | --- |
| [docs/guia.md](docs/guia.md) | instalar, primeiro uso, exemplo Java + Angular, problemas comuns |
| [docs/custos.md](docs/custos.md) | **custo de tokens**, nível de gasto, modelo certo, como medir |
| [docs/arquitetura.md](docs/arquitetura.md) | como as peças se conectam, com diagramas |
| [docs/catalogo.md](docs/catalogo.md) | todas as skills, agentes, regras, hooks, scripts e schemas |
| [docs/regras.md](docs/regras.md) | regras de código: camadas, instalação, personalização |
| [docs/hooks.md](docs/hooks.md) | cada hook, perfis, variáveis |
| [docs/testes.md](docs/testes.md) | estratégia de testes por stack e testes da própria forja |
| [docs/comparativo-ecc.md](docs/comparativo-ecc.md) | o que veio do Everything Claude Code e o que ficou de fora |
| [docs/autoria.md](docs/autoria.md) | como escrever skills, regras, agentes e hooks |
| [CHANGELOG.md](CHANGELOG.md) | o que mudou em cada versão |

Cada pasta tem um `README.md` explicando o que guarda. Todo documento tem versão em inglês (`*.en.md`); skills, regras e agentes que o Claude lê são em inglês (mais curtos e precisos), com leitura em português em [`pt-br/`](pt-br/).

## Desenvolvendo a forja

```text
npm run validate   # schemas, pares pt-br, registro, catálogo, hooks, links e orçamentos de tokens
npm test           # hooks, scripts, bibliotecas e nível de gasto (node:test, sem dependências)
node scripts/forja-custo.mjs   # custo de contexto
```

O CI roda tudo em Linux e Windows. Padrões em [docs/autoria.md](docs/autoria.md).

## Avisos

As skills `lgpd`, `trilha-auditoria`, `documentos-legais`, `nota-fiscal` e `pagamentos-brasil` são orientação de engenharia, não aconselhamento jurídico ou contábil. O fluxo de mudança segue o formato do [OpenSpec](https://github.com/Fission-AI/OpenSpec) (MIT); regras em camadas, revisores por linguagem e vários hooks foram inspirados no [Everything Claude Code](https://github.com/affaan-m/ECC) (MIT). Créditos completos em [CREDITS.md](CREDITS.md).

Licença: MIT.
