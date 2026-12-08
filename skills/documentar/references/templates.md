# Documentation templates

Read when: creating any page under `docs/`. All templates are in Portuguese because the manual is for the Brazilian team; keep identifiers, paths and code as they are. Write the content in your own words; the arc42 section list is used only as a structure.

## 1. Page header (every page)

```markdown
# <Título>

| Tipo | Dono | Revisado em | Cobre |
| --- | --- | --- | --- |
| referência | <pessoa ou papel> | AAAA-MM-DD | `src/agenda/`, `prisma/schema.prisma` |
```

`Tipo` is one of: tutorial, guia, referência, explicação.

## 2. `docs/README.md`

```markdown
# Manual do sistema <nome>

<Uma frase: o que o sistema faz e para quem.>

## Como ler
- Quer entender o sistema: 01 a 05, depois 12 (glossário).
- Quer fazer uma tarefa: pasta `guias/`.
- Quer consultar um dado, regra ou formato: `referencia/`, `regras/`, `decisoes/`.
- Algo quebrou: `runbooks/`.
- Estado atual: `status.md`.

## Índice
| Página | Tipo | O que tem |
| --- | --- | --- |
| 01-objetivos.md | explicação | ... |
```

## 3. The twelve pages (own-wording prompts for each)

| File | What goes in it |
| --- | --- |
| `01-objetivos.md` | What the system does, for whom; the 3-5 requirements that matter most; stakeholders and what each expects; the top 3 quality goals in order |
| `02-restricoes.md` | What cannot be changed: technology mandated, budget, team size, legal duties (LGPD, medical record rules), hosting, contract terms; each with its source |
| `03-contexto.md` | C4 context diagram; table of every external system: name, purpose, direction, protocol, owner, credentials location (name only), failure behaviour |
| `04-estrategia.md` | The handful of ideas that shape the solution: stack, how modules are cut, multi-tenancy approach, sync vs async; each links to its decision record |
| `05-estrutura.md` | Folder map (two levels, one line each), entry points, C4 container diagram, component diagram for the one container that needs it, who calls whom |
| `06-execucao.md` | 3-6 key scenarios as sequence diagrams (login, create appointment, payment webhook, nightly job), with error paths |
| `07-implantacao.md` | Environments, hosts, networks, how a release reaches each one, where secrets and backups live (link to `lancar` and runbooks) |
| `08-conceitos.md` | Cross-cutting concepts: error handling, validation, logging, permissions, tenancy, time zones, transactions, testing; each as rule + right example + wrong example + link to the decision |
| `09-decisoes.md` | Table: number, title, status, date, link. Nothing else |
| `10-qualidade.md` | Quality as measurable scenarios: "when X happens under Y, the system does Z within N" (performance, availability, security, usability, maintainability) |
| `11-riscos.md` | Table: risk or debt, impact, likelihood, owner, trigger to act, mitigation |
| `12-glossario.md` | Table: term, definition, avoid, identifier in code |

## 4. Status page (`docs/status.md`)

```markdown
# Status

| Tipo | Dono | Revisado em | Cobre |
| --- | --- | --- | --- |
| explicação | <dono> | AAAA-MM-DD | projeto inteiro |

## Agora
- <o que está em andamento>

## Bloqueios
- <bloqueio, desde quando, quem destrava>

## Removido de propósito (não recriar)
- <caminho ou recurso>: removido em AAAA-MM-DD porque <motivo>; ver decisão NNNN

## Próximas decisões
- <pergunta pendente>
```

## 5. Decision record (MADR, `docs/decisoes/NNNN-titulo-com-hifens.md`)

```markdown
---
status: proposta | aceita | rejeitada | obsoleta | substituída por NNNN
date: AAAA-MM-DD
decision-makers: <nomes>
---
# <Título curto: problema e solução escolhida>

## Contexto e problema
<2-4 frases: a situação, a pergunta a responder.>

## Fatores de decisão
- <requisito ou restrição que pesa>

## Opções consideradas
- <Opção A>
- <Opção B>
- <Opção C>

## Decisão
Escolhida: "<Opção A>", porque <razão ligada aos fatores>.

### Consequências
- Bom: <...>
- Ruim: <...>

### Confirmação
<Como saberemos que está sendo seguida: teste, regra de lint, revisão no PR, caminho do código.>

## Prós e contras das opções
### <Opção A>
- Bom, porque <...>
- Ruim, porque <...>

### <Opção B>
- ...

## Mais informações
<Links, data de revisão prevista, decisões relacionadas.>
```

Index row in `09-decisoes.md`: `| 0007 | Usar PostgreSQL com Prisma | aceita | 2026-03-02 | [0007](decisoes/0007-postgresql-prisma.md) |`.

## 6. Business rule (`docs/regras/RN-NNN-titulo.md`)

```markdown
# RN-NNN: <título>

| Tipo | Dono | Revisado em | Cobre |
| --- | --- | --- | --- |
| referência | <dono> | AAAA-MM-DD | `src/...` |

**Status:** vigente | revogada em AAAA-MM-DD (substituída por RN-MMM)
**Regra:** <uma frase, verificável>
**Por quê:** <lei, contrato ou decisão de produto; link para a fonte ou decisão>

## Exemplos
| Situação | Resultado |
| --- | --- |
| <valores concretos válidos> | permitido |
| <valores concretos inválidos> | recusado com <mensagem/código> |

## Exceções
- <ou "nenhuma conhecida">

## Onde está
- Implementação: `src/...:NN`
- Teste: `tests/...:NN`
```

## 7. Formats (`docs/referencia/formatos.md`)

```markdown
| Dado | Formato | Exemplo | Validação | Validado em |
| --- | --- | --- | --- | --- |
| CPF | 11 dígitos, sem máscara | 12345678909 | dígitos verificadores | `src/lib/cpf.ts:10` |
| Telefone | E.164 | +5548999998888 | regex + país | `src/lib/phone.ts:5` |
| Valor em dinheiro | inteiro em centavos | 12990 | >= 0 | `prisma/schema.prisma:88` |
| Data e hora | ISO 8601 UTC, fuso do cliente à parte | 2026-05-04T13:00:00Z | zod `datetime()` | `src/lib/dates.ts:3` |
```

Use fictional example values; never real CPF or phone numbers.

## 8. Guide (how-to, `docs/guias/<objetivo>.md`)

```markdown
# Como <objetivo>

| Tipo | Dono | Revisado em | Cobre |
| --- | --- | --- | --- |
| guia | <dono> | AAAA-MM-DD | `...` |

**Antes de começar:** <pré-requisitos em lista>

1. <passo com comando exato>
   Resultado esperado: <o que aparece>
2. ...

**Se der errado:** <causa mais comum e o que fazer>
**Relacionado:** <link para a explicação ou referência>
```

## 9. Runbook (`docs/runbooks/<situação>.md`)

```markdown
# Runbook: <situação>

| Tipo | Dono | Revisado em | Cobre |
| --- | --- | --- | --- |
| guia | <dono> | AAAA-MM-DD | `...` |

**Quando usar:** <sintoma observável, alerta que aponta para cá>
**Quem pode executar:** <papel>   **Impacto:** <o que o usuário percebe>   **Tempo estimado:** <min>

## Antes
- [ ] Avisar <quem>   - [ ] Confirmar backup recente   - [ ] Pedir confirmação para comandos em produção

## Passos
1. `<comando exato>` (PRODUÇÃO: exige confirmação)
   Esperado: <saída>
2. ...

## Verificar
- <como saber que voltou ao normal>

## Desfazer
- <como reverter este runbook>

## Escalar
- <quem chamar, com contato>
```

## 10. Tutorial (optional)

Title "Primeiros passos: <resultado>". Numbered lesson in which the reader builds something small that works (run the project locally, create a test appointment). No options, no digressions; every step shows the visible result; ends with "o que você aprendeu" and links to the guides.

## 11. Explanation (`docs/explicacao/<pergunta>.md`)

Title as a question ("Por que o agendamento usa UTC?"). Discursive: the problem, the forces, alternatives considered, trade-offs, links to the decision records and rules. No numbered steps.

## 12. C4 diagrams in Mermaid

Context:

````markdown
```mermaid
C4Context
  title Contexto do sistema <nome>
  Person(paciente, "Paciente", "Agenda consultas pelo celular")
  Person(recepcao, "Recepção", "Gerencia a agenda da clínica")
  System(sistema, "<nome>", "SaaS de gestão de clínicas")
  System_Ext(whats, "WhatsApp Business", "Lembretes de consulta")
  System_Ext(pagamentos, "Provedor de pagamentos", "Cobranças")
  Rel(paciente, sistema, "Usa", "HTTPS")
  Rel(recepcao, sistema, "Usa", "HTTPS")
  Rel(sistema, whats, "Envia mensagens", "HTTPS/JSON")
  Rel(sistema, pagamentos, "Cria cobranças e recebe webhooks", "HTTPS/JSON")
```
````

Container:

````markdown
```mermaid
C4Container
  title Contêineres de <nome>
  Person(recepcao, "Recepção")
  System_Boundary(s, "<nome>") {
    Container(web, "Aplicação web", "Next.js", "Interface")
    Container(api, "API", "Node.js/TypeScript", "Regras de negócio")
    ContainerDb(db, "Banco de dados", "PostgreSQL", "Dados do sistema")
    ContainerQueue(fila, "Fila de jobs", "<tecnologia>", "Lembretes e rotinas")
  }
  Rel(recepcao, web, "Usa", "HTTPS")
  Rel(web, api, "Chama", "HTTPS/JSON")
  Rel(api, db, "Lê e grava", "SQL")
  Rel(api, fila, "Enfileira", "")
```
````

Fallback if C4 does not render on GitHub:

````markdown
```mermaid
flowchart LR
  recepcao([Recepção]) -->|HTTPS| web[Aplicação web<br/>Next.js]
  web -->|HTTPS/JSON| api[API<br/>Node.js]
  api -->|SQL| db[(PostgreSQL)]
```
````

Sequence (runtime):

````markdown
```mermaid
sequenceDiagram
  participant R as Recepção
  participant W as Web
  participant A as API
  participant D as Banco
  R->>W: Confirma agendamento
  W->>A: POST /agendamentos
  A->>D: INSERT (transação)
  D-->>A: ok
  A-->>W: 201
  W-->>R: Mostra confirmação
```
````

Check each diagram renders on GitHub before relying on it.

## 13. Glossary row

`| Agendamento | Reserva de um horário de um profissional para um paciente | marcação, consulta (consulta é o atendimento realizado) | Appointment |`

## 14. `CLAUDE.md` pointer (exactly three lines)

```markdown
Manual do sistema: docs/README.md
Estado atual e remoções intencionais: docs/status.md
Decisões recentes: docs/09-decisoes.md
```

## 15. PR checkbox (add to the PR template)

`- [ ] Documentação atualizada no mesmo PR (docs/): páginas afetadas, regra, decisão ou runbook`
