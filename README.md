# forja

> 🇧🇷 Português (principal) · [🇺🇸 English](README.en.md)

Plugin do Claude Code para construir sistemas de ponta a ponta. As skills funcionam como **setores de uma empresa**, coordenados pela skill `diretor`; **agentes** fazem trabalho focado (revisores por linguagem, verificador, testador); **hooks** protegem e informam sozinhos; **regras** por linguagem dizem ao Claude os padrões de código do seu projeto; e **scripts** sem dependências fazem as partes que precisam ser determinísticas (loop de verificação, instalador de regras, diagnóstico).

Cada pedido vira uma **mudança** documentada numa pasta, planejada com a ajuda dos setores, aplicada tarefa por tarefa, revisada, verificada com comandos reais e, no fim, empurrada para a documentação certa.

| | Quantidade | Onde |
| --- | --- | --- |
| Skills (setores e ferramentas) | 97 | [`skills/`](skills/) — leitura em português em [`pt-br/`](pt-br/) |
| Agentes | 26 | [`agents/`](agents/) |
| Conjuntos de regras (linguagens) | 13 | [`rules/`](rules/) — leitura em português em [`pt-br/regras/`](pt-br/regras/) |
| Hooks | 9 | [`hooks/`](hooks/) |
| Scripts | 4 + validador | [`scripts/`](scripts/) |
| Schemas JSON | 6 | [`schemas/`](schemas/) |

Stacks com departamento, regras e revisor próprios: **Java/Kotlin (Spring Boot, Quarkus, JPA, MyBatis)**, **Angular**, **TypeScript/JavaScript (Node, NestJS, Express)**, **React/Next.js**, **Python (FastAPI, Django)**, **Go**, **C#/.NET**; regras também para **Vue**, **PHP**, **SQL/migrações** e **web (HTML, CSS, acessibilidade)**.

## Como as peças se encaixam

```mermaid
flowchart LR
    U([Seu pedido]) --> R{{hook forja-router}}
    R --> D[diretor<br/>triagem]
    D --> S[Skills<br/>setores e ferramentas]
    S --> A[Agentes<br/>revisores, verificador, testador...]
    S --> SC[Scripts<br/>forja-check, forja-regras...]
    RG[(Regras instaladas<br/>.claude/rules/forja)] -. padrões .-> S
    RG -. padrões .-> A
    H{{Hooks de segurança e qualidade}} -. protegem .-> T[Ferramentas do Claude<br/>Bash, Edit, Write]
    S --> T
    A --> T
```

- **Skills** dizem *como* fazer cada tipo de trabalho (modelar banco, revisar, testar, lançar...).
- **Regras** dizem *que padrão* seguir enquanto faz (estilo Java, testes Angular, segurança SQL...). Carregam sozinhas: as comuns sempre, as de linguagem só quando o Claude mexe naquele tipo de arquivo.
- **Agentes** fazem trabalho focado num contexto separado e devolvem um relatório.
- **Hooks** rodam sozinhos em eventos do Claude Code: bloqueiam segredos, pedem confirmação antes de comandos destrutivos, avisam de `console.log` esquecido, salvam o estado antes de compactar.
- **Scripts** são o que não pode depender de interpretação: rodar build/testes/lint, instalar regras, medir progresso.

Detalhes e mais diagramas em [docs/arquitetura.md](docs/arquitetura.md).

## Começo rápido

```text
/plugin marketplace add IgorHeck/forja
/plugin install forja@forja
```

Depois, dentro do seu projeto:

```text
/forja:regras instalar          # detecta a stack e instala as regras de código (pede confirmação)
forja adiciona confirmação de consulta por WhatsApp
```

- **Escreva `forja` no começo de qualquer pedido** e o diretor classifica, escolhe as skills e roda.
- **Ou só peça normalmente**: o hook `forja-router` avisa o Claude para passar pelo diretor.
- `/forja:ajuda` mostra o comando certo para a sua situação; `node <plugin>/scripts/forja-doctor.mjs` confere a instalação.

Passo a passo completo, exemplos com Java + Angular e solução de problemas: [docs/guia.md](docs/guia.md).

## O fluxo de uma mudança

```mermaid
flowchart LR
    E[explorar<br/>opcional] --> P[propor]
    P --> SP[especificar<br/>proposal + specs delta]
    SP --> I[impacto<br/>setores consultados]
    I --> PL[planejar<br/>design + tasks]
    PL --> STOP{{você aprova}}
    STOP --> AP[aplicar<br/>tdd por tarefa]
    AP --> RV[revisar<br/>revisores por stack]
    RV --> V[verificar<br/>forja-check]
    V --> AR[arquivar<br/>specs + docs]
```

No projeto de quem usa, a forja cria:

```text
forja/
  config.yaml                 contexto, regras por artefato, sinais de rigor
  specs/<capacidade>/spec.md  o comportamento atual do sistema
  changes/<mudança>/          uma pasta por mudança em andamento
  changes/arquivo/            mudanças concluídas, com o histórico
docs/                         o manual do sistema (arc42, decisões, API, runbooks, guias)
.claude/rules/forja/          as regras de código instaladas (versione junto)
.forja/                       notas de sessão e retratos de compactação (fora do git)
```

O **rigor** é progressivo: `leve` (proposta e tarefas), `padrao` (tudo, com os setores relevantes) e `completo` (autenticação, dinheiro, dados de saúde, tenants, API pública: todos os setores e o mentor).

## Hooks e perfis

| Perfil (`FORJA_HOOK_PROFILE`) | O que fica ligado |
| --- | --- |
| `minimal` | roteador, nota de início de sessão, bloqueio de segredos e de comandos destrutivos |
| `standard` (padrão) | + proteção de configs de lint, avisos de depuração esquecida, checagem de commit, retrato antes de compactar, lembrete de compactar, checagem ao parar |
| `strict` | + avisos viram confirmações, `git-guard` ligado, formatador automático |

Desligar um hook: `FORJA_DISABLED_HOOKS=post-edit,suggest-compact`. Desligar todos: `FORJA_HOOKS=off`. Tudo vai no bloco `env` do `settings.json`. Detalhes: [docs/hooks.md](docs/hooks.md).

## Documentação

| Documento | Para quê |
| --- | --- |
| [docs/guia.md](docs/guia.md) | instalar, primeiro uso, exemplos, configurações, problemas comuns |
| [docs/arquitetura.md](docs/arquitetura.md) | como as peças se conectam, com diagramas |
| [docs/catalogo.md](docs/catalogo.md) | todas as skills, agentes, regras, hooks, scripts e schemas |
| [docs/regras.md](docs/regras.md) | regras de código por linguagem: camadas, instalação, personalização |
| [docs/hooks.md](docs/hooks.md) | cada hook, perfis, variáveis, como escrever o seu |
| [docs/testes.md](docs/testes.md) | estratégia de testes por stack e como a própria forja é testada |
| [docs/comparativo-ecc.md](docs/comparativo-ecc.md) | o que veio do Everything Claude Code, o que ficou de fora e por quê |
| [docs/autoria.md](docs/autoria.md) | padrão para escrever skills, regras, agentes e hooks |
| [docs/SOURCES.md](docs/SOURCES.md) | fontes de cada skill |
| [CHANGELOG.md](CHANGELOG.md) | o que mudou em cada versão |

Todo documento tem a versão em inglês ao lado (`*.en.md`). As skills, regras e agentes que o Claude carrega são escritos em inglês (o modelo segue melhor e o texto fica mais curto); a leitura em português fica em `pt-br/`.

## Desenvolvendo a forja

```text
npm run validate   # front matter, pares pt-br, registro, catálogo, hooks, links
npm test           # testes dos hooks, scripts e bibliotecas (node:test, sem dependências)
```

O CI do GitHub roda os dois em Linux e Windows. Para criar uma skill, regra, agente ou hook, siga [docs/autoria.md](docs/autoria.md).

## Avisos

As skills `lgpd`, `trilha-auditoria`, `documentos-legais`, `nota-fiscal` e `pagamentos-brasil` são orientação de engenharia, não aconselhamento jurídico ou contábil. Os pontos que não puderam ser confirmados em fonte oficial estão marcados como questão em aberto dentro de cada skill.

O fluxo de mudança usa os mesmos nomes de arquivo e a mesma sintaxe de specs do [OpenSpec](https://github.com/Fission-AI/OpenSpec) (MIT), sem usar o programa dele. Regras em camadas, agentes revisores por linguagem e vários hooks foram inspirados no [Everything Claude Code](https://github.com/affaan-m/ECC) (MIT), reescritos e integrados ao fluxo da forja. Veja [CREDITS.md](CREDITS.md).

Licença: MIT.
