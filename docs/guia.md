# Guia de uso

> 🇧🇷 Português · [🇺🇸 English](guia.en.md) · [← README](../README.md)

Do zero até a primeira mudança entregue, com exemplos para um projeto **Java (Spring Boot) + Angular**, que é o caso mais comum aqui. Os mesmos passos valem para Node, Python, Go e .NET.

## 1. Pré-requisitos

| O quê | Por quê |
| --- | --- |
| Claude Code atualizado | plugins, hooks, skills e `.claude/rules/` com `paths:` |
| Node.js ≥ 18 no PATH | os hooks e scripts da forja são Node puro, sem dependências |
| git | hooks de commit, checagem ao parar, `forja-check` |
| Docker (opcional) | testes de integração com Testcontainers |

## 2. Instalar

```text
/plugin marketplace add IgorHeck/forja
/plugin install forja@forja
```

Reinicie a sessão. Confira com `/plugin` (aba de plugins instalados) e rode o diagnóstico dentro do projeto:

```text
node ~/.claude/plugins/<caminho-do-forja>/scripts/forja-doctor.mjs
```

Dica: peça ao Claude "roda o forja doctor" — a skill `ajuda` sabe o caminho (`${CLAUDE_PLUGIN_ROOT}`).

## 3. Primeira sessão num projeto

```mermaid
sequenceDiagram
    participant V as Você
    participant H as hook session-start
    participant C as Claude
    participant S as forja-regras.mjs
    V->>C: abre o Claude Code no projeto
    H-->>C: "stack: java, typescript (angular, spring-boot)<br/>regras não instaladas"
    V->>C: /forja:regras instalar
    C->>S: detectar
    S-->>C: common, java, sql, typescript, angular, web
    C->>V: confirma conjuntos e destino?
    V->>C: sim
    C->>S: instalar
    S-->>C: 24 arquivos em .claude/rules/forja/
    C->>V: valem a partir da próxima sessão (ou /clear)
```

1. Abra o Claude Code na raiz do projeto. O hook `session-start` detecta a stack (também em monorepos como `backend/` + `frontend/`) e avisa se faltam regras.
2. Rode `/forja:regras instalar`. Confirme os conjuntos. Versione `.claude/rules/forja/` para a equipe usar os mesmos padrões.
3. Acrescente `.forja/` ao `.gitignore` (notas de sessão e retratos de compactação).
4. Escolha o **nível de gasto** do projeto: `/forja:nivel baixo`, `medio` (padrão) ou `alto`. Ele fica salvo em `forja/config.yaml` e vale em todas as conversas ([custos.md](custos.md)).
5. Opcional, para economizar: `node <forja>/scripts/forja-doctor.mjs --instalar-explore` (Explore em Haiku).
6. `/clear` para as regras entrarem em vigor.

## 4. Fazendo um pedido

### Jeito 1 — prefixo `forja`

```text
forja adiciona confirmação de consulta por WhatsApp
```

O diretor responde com uma linha de triagem antes de qualquer trabalho:

```text
forja ▸ tipo M · nível medio · rigor padrão · especificar → impacto (whatsapp, jobs-filas, lgpd) → planejar · ~3 agentes Sonnet · paro depois do plano.
Para mudar: "forja alto: ...", "leve" ou "sem forja".
```

Para usar mais ou menos força **só nesta tarefa**: `forja alto: revisa a migração de pagamentos` ou `forja baixo: troca o texto do botão`.

### Jeito 2 — só pedir

Com `FORJA_AUTO` ligado (padrão), qualquer pedido de construir/mudar/corrigir dentro de um projeto passa pela triagem. Perguntas e edições triviais são respondidas direto.

### Jeito 3 — chamar a skill

`/forja:java-spring cria endpoint de reagendamento` — o roteador faz uma "checagem de rota" e acrescenta as skills que faltam (por exemplo `modelar-banco` antes, `revisar` depois).

## 5. Exemplo completo: Spring Boot + Angular

Pedido: *"forja permitir que a recepção reagende uma consulta"*.

| Passo | Quem | O que acontece |
| --- | --- | --- |
| Triagem | `diretor` | tipo M, rigor `padrao`, stacks java + angular |
| Proposta e specs | `especificar` | `forja/changes/reagendar-consulta/proposal.md` e `specs/agenda/spec.md` (ADDED/MODIFIED) |
| Impacto | `impacto` + setores | `java-spring`, `angular`, `modelar-banco`, `seguranca`, `trilha-auditoria` devolvem notas |
| Plano | `planejar` / agente `planejador` | `tasks.md` com verificação e dono por tarefa |
| **Você aprova** | — | nada foi alterado no código até aqui |
| Aplicar | `aplicar` + `tdd` | teste `@WebMvcTest` vermelho → implementação → verde; spec Angular com `HttpTestingController` |
| Revisar | `revisar` | agentes `revisor-java`, `revisor-angular`, `revisor-banco`, `analista-testes` em paralelo |
| Verificar | `verificar` | `forja-check.mjs`: `mvnw compile`, `mvnw test`, `npm run build`, `ng test --watch=false`, segredos, depuração, diff |
| Arquivar | `arquivar` | specs consolidadas, docs e notas de versão atualizados |

Enquanto isso, os hooks trabalham em silêncio: o `edit-guard` impede gravar uma senha no `application.yml`, o `post-edit` avisa de um `System.out.println`, o `bash-guard` checa o commit.

## 6. Comandos que você vai usar sempre

| Situação | Comando |
| --- | --- |
| Não sei qual skill | `/forja:ajuda` ou `forja <pedido>` |
| Pedido novo | `forja <pedido>` |
| Continuar o plano | `forja continua` |
| Ver mudanças em andamento | `/forja:mudanca status` |
| Revisar antes do PR | `/forja:revisar` |
| "Está pronto?" | `/forja:verificar` |
| Build quebrou | `/forja:corrigir-build` |
| Cobertura / testes fracos | `/forja:cobertura-testes` |
| Parar por hoje | `/forja:sessao salvar` (amanhã: `/forja:sessao retomar`) |
| Revisar o sistema inteiro | `/forja:diretor revisar` |
| Atualizar regras depois de atualizar a forja | `/forja:regras atualizar` |
| Ver ou mudar o nível de gasto | `/forja:nivel` · `/forja:nivel baixo` · `/forja:nivel alto --sessao` |
| Mais força só numa tarefa | `forja alto: <pedido>` |
| Quanto contexto a forja usa | `node <forja>/scripts/forja-custo.mjs`, `/context`, `/usage` |

## 7. Configurações

Tudo vai no bloco `env` do `settings.json` (usuário `~/.claude/settings.json` ou projeto `.claude/settings.json`):

```json
{
  "env": {
    "FORJA_HOOK_PROFILE": "standard",
    "FORJA_AUTO": "on",
    "FORJA_DISABLED_HOOKS": "",
    "FORJA_FORMAT": "off",
    "FORJA_TYPECHECK": "off",
    "FORJA_GIT_GUARD": "off"
  }
}
```

| Variável | Valores | Efeito |
| --- | --- | --- |
| `FORJA_NIVEL` | `baixo` · `medio` · `alto` | nível de gasto padrão seu, quando o projeto não define ([custos.md](custos.md)) |
| `FORJA_HOOK_PROFILE` | `minimal` · `standard` · `strict` | quanto os hooks fazem ([detalhes](hooks.md)) |
| `FORJA_AUTO` | `on` · `off` · `prefix` | triagem automática de pedidos comuns |
| `FORJA_ROUTER` | `on` · `off` | o roteador inteiro |
| `FORJA_HOOKS` | `on` · `off` | todos os hooks da forja |
| `FORJA_DISABLED_HOOKS` | lista de ids | desliga hooks específicos |
| `FORJA_GIT_GUARD` | `on` · `off` | confirmação para comandos git que reescrevem histórico |
| `FORJA_FORMAT` | `on` · `off` | formatador do projeto depois de cada edição |
| `FORJA_TYPECHECK` | `on` · `off` | `tsc` depois de editar TypeScript |
| `FORJA_COMPACT_AT` / `FORJA_COMPACT_EVERY` | números | lembrete de compactar (padrão 80 / 40 chamadas) |

## 8. Problemas comuns

| Sintoma | Causa provável | O que fazer |
| --- | --- | --- |
| Hooks não fazem nada | Node fora do PATH do Claude Code | `node --version` no mesmo terminal; reinstale o Node ou ajuste o PATH |
| "Regras forja não instaladas" toda sessão | regras instaladas no lugar errado | `/forja:regras status`; reinstale no projeto |
| Regras não parecem valer | sessão iniciada antes da instalação | `/clear` ou nova sessão |
| O Claude pergunta antes de editar `.eslintrc` | `edit-guard` (proteção de config) | é proposital; confirme se você pediu a mudança |
| Commit bloqueado por "segredo" | `bash-guard` achou chave no diff | remova o valor, use variável de ambiente; se era real, rotacione |
| Aviso de `console.log` em script legítimo | arquivo fora de `scripts/`, `bin/`, `cli/` | mova para essas pastas ou ignore o aviso (não bloqueia) |
| Lembrete de compactar chato | limite baixo para o seu estilo | `FORJA_COMPACT_AT=150` ou `FORJA_DISABLED_HOOKS=suggest-compact` |
| `forja-check` diz NÃO VERIFICADO | o projeto não tem script para a fase | normal; rode o comando certo à mão ou crie o script |
| Gastando tokens demais | nível alto, sessão longa, Opus como modelo principal | `/forja:nivel baixo`, `/clear` entre tarefas, `/model sonnet`, veja `/usage` |
| Saída de teste cortada e preciso do log inteiro | hook `output-trim` | peça para redirecionar a um arquivo (`> build.log`) e usar grep |

Ainda com dúvida? `/forja:ajuda <sua dúvida>` ou abra uma issue no repositório.
