> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/nivel/SKILL.md`; este texto nunca é carregado pelo Claude.

# Nível de gasto (nivel)

Mostra e define quanto a forja pode gastar de tokens num projeto: `baixo`, `medio` (padrão) ou `alto`. O nível fica gravado em arquivos, então sobrevive a conversas novas; o hook `session-start` o anuncia em toda sessão e o hook `forja-router` o repete em todo pedido.

## Quando usar
- O usuário quer que a forja gaste menos (ou mais) por padrão neste projeto.
- O usuário pergunta qual nível está valendo, ou quer outro nível só nesta conversa.

**Não serve para:** escolher o modelo da conversa principal (`/model`, `/effort` — escolha do usuário; a skill `modelos` aconselha).

## Fluxo
O script é `${CLAUDE_PLUGIN_ROOT}/scripts/forja-nivel.mjs`.
1. **Sem argumento:** rode `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-nivel.mjs"` e mostre o nível em vigor, a fonte e as três opções.
2. **Com um nível:** diga o que muda (tabela abaixo) e onde será gravado, depois rode `... definir <nivel>` com `--pessoal` ou `--sessao` quando o usuário pedir esse escopo. O escopo de projeto grava `nivel:` em `forja/config.yaml` (vai no git, vale para a equipe).
3. **`limpar`:** remove o nível de sessão (padrão), pessoal ou de projeto.
4. Ofereça uma vez, nunca grave sem um "sim": definir o modelo principal do projeto em `.claude/settings.json` (`"model": "sonnet"` para baixo/medio) e sugerir `/effort low` no baixo. O plugin não consegue trocar o modelo principal sozinho.
5. Nos níveis `baixo` ou `medio`, ofereça uma vez instalar um agente `Explore` em Haiku: `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-doctor.mjs" --instalar-explore` (o Explore embutido roda em Opus nas assinaturas).

## Níveis

| O quê | baixo | medio (padrão) | alto |
| --- | --- | --- | --- |
| Rigor quando a triagem está em dúvida | leve | leve | padrao |
| Setores no `impacto` (tipo M) | 0–1 | até 3 | até 6 |
| Revisão | só o `revisor` geral | 1 revisor da stack; vários só em área sensível | revisores por stack em paralelo + `analista-testes` |
| Agentes Opus (`mentor`, `arquiteto`) | nunca (pergunta) | só no rigor completo | quando a decisão é cara |
| Modelos dos agentes | Haiku onde servir, Sonnet para código | tabela do registro | tabela do registro, effort um degrau acima |
| Linhas do `output-trim` | 40 | 80 | 200 |
| Respostas | telegráficas | diretas | completas |
| e2e e cobertura no `verificar` | só a pedido | jornadas afetadas | sempre |

Precedência (o mais específico vence): tarefa (`forja alto: ...`, "capricha", "no barato") > sessão (`.forja/nivel-sessao`, descartado numa conversa nova) > pessoal (`.forja/nivel`) > projeto (`forja/config.yaml`) > `FORJA_NIVEL` nas configurações do usuário > `medio`.

## Regras
1. **Piso de segurança em qualquer nível:** mudança que mexe em autenticação, dinheiro, dados pessoais ou de saúde, isolamento de tenant ou migração de produção sempre passa por revisão de segurança. No `baixo`, diga o que seria pulado e pergunte se sobe o nível para aquela tarefa.
2. Nunca mude o nível em silêncio; diga o novo nível e o escopo numa linha.
3. Um nível por tarefa vale só para aquele pedido; diga isso na linha de triagem.

## Passagens
- `diretor` — dimensiona toda triagem pelo nível; `revisar`, `impacto`, `verificar` — seguem a tabela.
- `modelos` — qual modelo e effort servem para cada tarefa; `compacto` — respostas extra curtas.
- Script `forja-custo.mjs` — mede o custo fixo de contexto da forja.

## Fontes
- [Claude Code: Manage costs](https://code.claude.com/docs/en/costs) — escolha de modelo, effort, custo de subagentes, `/usage`.
- [Claude Code: Subagents](https://code.claude.com/docs/en/sub-agents) — modelo por agente e a troca do Explore.
