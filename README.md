# forja

Plugin do Igor para construir sistemas de ponta a ponta. As skills funcionam como setores de uma empresa, coordenados pela skill `diretor`. Cada pedido vira uma **mudança** documentada numa pasta, planejada com a ajuda dos setores, aplicada tarefa por tarefa e, no fim, empurrada para a documentação certa.

## Como usar

- **Escreva `forja` no começo de qualquer pedido.** O diretor entra em ação, classifica o pedido, escolhe as skills e roda. Exemplo: `forja adiciona confirmação de consulta por WhatsApp`.
- **Ou só peça normalmente** dentro de um projeto: o hook `forja-router` avisa o Claude para passar pelo diretor. Se você chamar uma skill que não serve, ou que não basta, o diretor corrige a rota e chama as outras que faltam.
- Para desligar o modo automático: `"env": { "FORJA_AUTO": "off" }` no `settings.json` (o prefixo `forja` continua funcionando). Para desligar o roteador inteiro: `FORJA_ROUTER=off`.

## O fluxo de mudança (inspirado no OpenSpec)

```text
explorar (opcional) → propor → [ aplicar ] → verificar → arquivar
                      │ proposal.md   (por quê e o quê)
                      │ specs/        (o que o sistema deve fazer: delta ADDED/MODIFIED/REMOVED)
                      │ impact.md     (onde mexe, o que é impactado, o que cada setor diz, docs afetados)
                      │ design.md     (como; quando o risco pede)
                      └ tasks.md      (tarefas com verificação e a skill dona de cada uma)
```

No projeto de quem usa, a forja cria:

```text
forja/
  config.yaml                 contexto, regras por artefato, sinais de rigor
  specs/<capacidade>/spec.md  o comportamento atual do sistema
  changes/<mudança>/          uma pasta por mudança em andamento
  changes/arquivo/            mudanças concluídas, com o histórico
docs/                         o manual do sistema (arc42, decisões, API, runbooks, guias)
```

O **rigor** é progressivo: `leve` (proposta e tarefas), `padrao` (tudo, com os setores relevantes) e `completo` (autenticação, dinheiro, dados de saúde, tenants, API pública: todos os setores e o mentor).

## O que já está aqui (versão 0.1.0)

- **`skills/diretor`** — o orquestrador: triagem automática, `revisar` (sistema inteiro), `montar` (sistema novo), `continuar`, `encaminhar`, `rota`, `equipe`.
- **86 skills** em `skills/` (fora o diretor), de dois tipos:
  - **setores** (58), com os modos `build`, `review` e `plan`, que o diretor convoca: produto, arquitetura e dados, backend e integrações, front-end e design, qualidade, segurança e conformidade, infra e operação, Brasil, crescimento, processo;
  - **ferramentas** (28), usadas na hora de construir. O fluxo de mudança: `mudanca`, `explorar`, `propor`, `impacto`, `planejar`, `aplicar`, `verificar`, `arquivar`. As demais: `enxuto`, `compacto`, `pesquisar-antes`, `interrogar`, `decidir`, `virar-issues`, `diagnosticar`, `revisar`, `desembaracar`, `git-seguro`, `shadcn`, `logo`, `video-lancamento`, `engenharia-reversa`, `sessao`, `escrever-skill`, `criar-mcp`, `modelos`, `ajuda`, `saas-boilerplate`.
- **10 agentes** em `agents/`: `mentor` e `auditor-seguranca` (Opus); `planejador`, `revisor`, `verificador`, `testador` e `cacador-falhas` (Sonnet); `explorador`, `documentador` e `pesquisador-docs` (Haiku).
- **Dois hooks** em `hooks/`:
  - `forja-router` — faz o diretor entrar sozinho (prefixo `forja`, checagem de rota em `/forja:skill`, triagem automática). Ligado por padrão; só acrescenta uma nota curta à conversa.
  - `git-guard` — pede confirmação antes de force push, `reset --hard`, apagar branch e reescrever histórico. Vem **desligado**; para ligar: `"env": { "FORJA_GIT_GUARD": "on" }`.
- **`pt-br/`** — versão completa em português de cada skill, só para leitura. O Claude não carrega essa pasta.
- **`docs/AUTHORING.md`** — o padrão para escrever novas skills. Junto com `skills/diretor/references/contract.md`, define o formato que o diretor espera de cada setor.
- **`CREDITS.md`, `docs/SOURCES.md`, `LICENSES/` e `THIRD_PARTY_NOTICES.md`** — de onde veio cada ideia, sob qual licença, e as fontes de cada skill.

## Instalar

```text
/plugin install forja --marketplace IgorHeck/forja
```

## Avisos

As skills `lgpd`, `trilha-auditoria`, `documentos-legais`, `nota-fiscal` e `pagamentos-brasil` são orientação de engenharia, não aconselhamento jurídico ou contábil. Os pontos que não puderam ser confirmados em fonte oficial estão marcados como questão em aberto dentro de cada skill.

O fluxo de mudança usa os mesmos nomes de arquivo e a mesma sintaxe de specs do [OpenSpec](https://github.com/Fission-AI/OpenSpec) (MIT), sem usar o programa dele. Veja `CREDITS.md`.

Licença: MIT.
