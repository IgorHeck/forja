> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/modelos/SKILL.md`; este texto nunca é carregado pelo Claude.

# Modelos: qual usar e onde se configura

Escolher o modelo é uma decisão de custo e qualidade tomada em quatro níveis: a sessão, a fase de planejamento, um agente delegado e uma segunda opinião no meio da tarefa. Esta ferramenta explica cada alavanca, recomenda um modelo para uma tarefa e, com confirmação explícita, grava a configuração recomendada.

## Quando usar
- "Qual modelo para esta tarefa?" (`recomendar <tarefa>`).
- O usuário quer a configuração Sonnet escreve, Opus aconselha, ou quer reduzir custo, ou pergunta como os agentes do plugin escolhem modelos (`configurar`).
- Algo roda em um modelo diferente do esperado (um subagente, uma sessão retomada, uma skill).

**Não serve para:** escolher o modelo que alimenta uma funcionalidade dentro do produto do próprio usuário (`ia-no-produto`), dúvidas de cobrança ou de plano (consulte a documentação ou o suporte da Anthropic), escrita de prompts.

## Princípios centrais
1. **Combine o modelo com o custo de errar**, não com o tamanho da tarefa. Mecânico e reversível: modelo pequeno. Ambíguo, arquitetural ou caro de desfazer: o modelo mais forte.
2. **Deixe o modelo forte aconselhar, não digitar.** A maioria dos turnos é rotina; o valor do Opus está nas decisões (antes de uma abordagem, num erro que se repete, antes de dizer "pronto").
3. **Configurações que o plugin não consegue gravar pertencem ao usuário.** Um plugin pode fixar um modelo nos seus agentes, mas não pode definir o modelo da sessão nem o advisor. Diga isso.
4. **Verifique na documentação.** Apelidos, versões e recursos mudam; leia a documentação atual do Claude Code antes de afirmar um padrão.
5. **Nenhuma edição de configuração em silêncio.** Mostre o trecho, pergunte, faça backup, mescle.

## Fluxo de trabalho

### `recomendar <tarefa>`
1. **Classifique a tarefa** pela tabela da Regra 7: reversibilidade, ambiguidade, raio de impacto (produção, dinheiro, dados, segurança).
2. **Responda em quatro linhas:** modelo recomendado, confiança (alta/média/baixa), por quê, alternativa se a primeira tentativa falhar ou empacar.
3. **Diga como aplicar** (Regra 4): `/model <apelido>` para a sessão, um subagente para uma subtarefa, o modo de plano para planejar, ou o advisor.

### `configurar`
1. **Leia as configurações atuais** (`~/.claude/settings.json`; no Windows a pasta `.claude` no perfil do usuário) e anote `model` e `advisorModel` existentes. Resultado: o estado atual em uma linha.
2. **Confira a elegibilidade** (Regra 11): o provedor é a API da Anthropic ou uma plataforma elegível, nenhuma restrição `availableModels` exclui os modelos, nenhum `CLAUDE_CODE_DISABLE_ADVISOR_TOOL`. Resultado: sim/não com o motivo.
3. **Mostre o trecho exato** (Regra 9) como uma mesclagem no arquivo existente, com o que muda e o que permanece.
4. **Peça confirmação.** Só então faça backup do arquivo (`settings.json.bak`) e grave o JSON mesclado.
5. **Verifique:** peça ao usuário que reinicie ou rode `/model` e `/advisor` para ver os valores; confira a notificação "Advisor Tool (experimental) is on".
6. **Relate** o que foi gravado e como desfazer (restaurar o backup ou rodar `/advisor off`).

## Regras

### Onde o modelo é escolhido
1. Modelo da sessão, da maior prioridade para a menor: `/model <apelido|nome>` na sessão; `claude --model <apelido|nome>` na partida; a variável de ambiente `ANTHROPIC_MODEL`; o campo `model` em um arquivo de configurações; para sessões novas `ANTHROPIC_DEFAULT_MODEL`. `/model` sem argumento abre o seletor; escolher com Enter salva como padrão (grava `model` nas configurações do usuário), `s` troca só para esta sessão.
2. Apelidos: `sonnet` (o Sonnet mais recente, programação do dia a dia), `opus` (o Opus mais recente, raciocínio complexo), `haiku` (rápido, tarefas simples), `best` (igual a `opus`), `default` (o padrão da conta), `sonnet[1m]` e `opus[1m]` (contexto de 1M onde ainda não é nativo), `opusplan`. Na API da Anthropic os apelidos hoje apontam para as versões mais novas de cada família; outros provedores podem apontar para versões mais antigas. `ANTHROPIC_DEFAULT_SONNET_MODEL`, `ANTHROPIC_DEFAULT_OPUS_MODEL` e `ANTHROPIC_DEFAULT_HAIKU_MODEL` mudam o que cada apelido significa. Fixe um id completo de modelo em uma configuração de equipe se a reprodutibilidade importar; um apelido se move com os lançamentos.
3. O esforço é separado do modelo: `low`, `medium`, `high`, `xhigh`, `max` (os níveis disponíveis dependem do modelo), definido com `/effort`, `--effort`, `CLAUDE_CODE_EFFORT_LEVEL`, ou `effort` no frontmatter de uma skill ou agente. Aumente o esforço em um modelo mais barato antes de subir de modelo numa tarefa difícil mas clara.
4. Quatro formas de envolver um modelo mais forte, da mais ampla à mais estreita:
    - Trocar o modelo da sessão (`/model opus`): ele roda a sessão inteira a partir da próxima requisição.
    - `opusplan`: Opus no modo de planejamento, Sonnet na execução (entre no modo de plano com Shift+Tab ou `claude --permission-mode plan`).
    - Um subagente com `model: opus`: Opus para uma subtarefa delegada, como o `mentor` do forja.
    - O advisor: o Sonnet trabalha e consulta o Opus nos pontos de decisão (Regra 9).

### Modelo por agente e por skill
5. O modelo de um subagente é o campo `model` do frontmatter dele: um apelido (`sonnet`, `opus`, `haiku`), um id completo ou `inherit`. Ordem de resolução: o modelo que o Claude passa naquela invocação, depois o campo `model` do agente, depois `CLAUDE_CODE_SUBAGENT_MODEL`, depois o modelo principal. Com `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` a variável de ambiente sobrepõe os campos `model` dos próprios agentes: não defina se quiser que os agentes do forja mantenham seus modelos. O `effort` no frontmatter do agente sobrepõe o esforço da sessão.
6. Neste plugin: cada um dos 26 agentes fixa `model`, `effort` e `maxTurns` no frontmatter (tabela em `skills/diretor/references/registry.md`): Haiku/low para ler, documentar e rodar scripts (`explorador`, `pesquisador-docs`, `documentador`, `verificador`); Sonnet/medium para código, testes e revisões (os agentes `revisor-*`, `testador`, `resolvedor-build`, `executor-e2e`, `planejador`...); Opus só para `mentor` (consolidação no rigor completo), `arquiteto` e `auditor-seguranca` (o piso de segurança). Modelos dos setores no registro: `haiku` para checklists, `sonnet` por padrão, `sonnet+` = Opus só no nível de gasto `alto`. O nível de gasto (skill `nivel`) limita quantos agentes rodam. O agente Explore embutido roda no modelo da sessão (Opus na assinatura): `node "${CLAUDE_PLUGIN_ROOT}/scripts/forja-doctor.mjs" --instalar-explore` instala um Explore em Haiku em `~/.claude/agents/`. Agentes de plugin ignoram os campos de frontmatter `hooks`, `mcpServers` e `permissionMode`. O campo `model` de uma skill vale só pelo turno em que o usuário digita o comando de barra dela, então a fixação duradoura pertence aos agentes.
7. Tabela de roteamento:

| Tarefa | Modelo | Por quê | Alternativa |
| --- | --- | --- | --- |
| Renomear, formatar, edição mecânica, consulta simples, listar arquivos | haiku | determinístico, reversível | sonnet |
| Ler um repositório, mapear módulos, extrair fatos, rascunhar docs ou changelogs | haiku (agente) | barato, só fatos | sonnet |
| Implementar uma funcionalidade planejada, corrigir bug, testes, refatoração com testes | sonnet | padrão para código | opus com esforço maior |
| Escrever uma migração, consulta ou API a partir de uma especificação clara | sonnet | claro, mas exige cuidado | revisão do opus |
| Arquitetura, modelo de dados, isolamento de tenants, escolha de tecnologia | opus | caro de reverter | opus + `decidir` |
| Segurança, autenticação, pagamentos, LGPD, redação sensível juridicamente | opus | errar sai caro | segunda opinião |
| Requisito ambíguo, relatórios em conflito, revisão de plano | opus | julgamento | perguntar ao usuário |
| Um bug que sobreviveu a duas correções | opus (ou advisor) | raciocínio novo | `diagnosticar` |
| Sessão longa e rotineira com poucas decisões difíceis | sonnet + advisor | custo do Opus só nas decisões | opusplan |

8. Regras práticas de custo: um modelo principal mais barato com o advisor costuma custar menos do que o modelo mais forte o tempo todo, mas cada chamada ao advisor também lê a conversa inteira pelas tarifas do advisor; o advisor acrescenta pouco em tarefas curtas. Use `/usage` para ver os totais.

### A configuração recomendada (Sonnet principal + Opus advisor)
9. Trecho para o `~/.claude/settings.json` do usuário (mescle, não sobrescreva as outras chaves):

```json
{
  "model": "sonnet",
  "advisorModel": "opus"
}
```

   `model` define o modelo da sessão para sessões novas (uma escolha com `/model` ou `--model` ainda sobrepõe). `advisorModel` aceita `fable`, `opus`, `sonnet` ou um id completo; sem valor, o advisor fica desligado. `/advisor opus` faz o mesmo de dentro de uma sessão e salva nas configurações do usuário, `claude --advisor opus` vale para uma sessão, `/advisor off` desliga, e `CLAUDE_CODE_DISABLE_ADVISOR_TOOL=1` o desativa por completo. A documentação lista "Sonnet principal + Opus advisor" como uma combinação comum.
10. O advisor é experimental: comportamento, preço e disponibilidade podem mudar. O Claude decide quando consultá-lo (em geral antes de se comprometer com uma abordagem, quando um erro se repete e antes de declarar a conclusão); não há configuração para forçar ou limitar as chamadas, mas um prompt como "consulte o advisor antes de continuar" funciona. Ele recebe a conversa inteira, então seus tokens são cobrados pela tarifa do modelo advisor (API) ou contam nos limites do plano (assinatura). Mantenha-o nas configurações do usuário: é uma escolha pessoal de custo, não uma regra do projeto (a documentação lista o escopo como qualquer arquivo de configurações e o `/advisor` salva no arquivo do usuário).
11. Elegibilidade: a API da Anthropic, Claude Platform on AWS ou Claude Models on Google Cloud (gerenciado pela Anthropic); não o Amazon Bedrock, o Agent Platform do Google Cloud nem o Microsoft Foundry. O advisor precisa estar no mesmo nível do modelo principal ou acima (por exemplo, o Sonnet 5.5 aceita Opus 5 ou posterior, Fable ou Sonnet 5.5; o Haiku 4.5 pode chamar um advisor mas não pode ser um), senão ele não é anexado e nada avisa de forma ruidosa além de um aviso do `/advisor`. Ele precisa de uma flag de funcionalidade buscada na Anthropic, então uma sessão iniciada com algo como `DISABLE_TELEMETRY` definido pode não tê-la. A lista `availableModels` pode excluí-lo. No app do Claude (chat) o modelo é escolhido no seletor; a documentação diz que `/advisor` funciona no app desktop do Claude Code, e se o advisor e os modelos por agente valem em outras superfícies do app não está confirmado.
12. Subagentes herdam o advisor configurado e são conferidos contra o próprio modelo.

### Segurança
13. Antes de gravar qualquer arquivo de configurações: mostre o JSON mesclado completo, diga qual arquivo, faça uma cópia `.bak` e espere um sim explícito. Nunca edite configurações gerenciadas ou do projeto daqui, nunca defina variáveis `ANTHROPIC_*` ou chaves de API, e nunca use `CLAUDE_CODE_SUBAGENT_MODEL_FORCE`. Não afirme preços: diga ao usuário que confira os preços atuais.

## Anti-padrões
- Opus para tudo "por garantia": custo sem qualidade proporcional.
- Haiku para segurança, migrações ou requisitos ambíguos.
- Acreditar que o campo `model` de uma skill fixa o modelo quando o Claude carrega a skill sozinho.
- Definir `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` e depois estranhar que o agente `mentor` não está no Opus.
- Pôr `advisorModel` em um arquivo de projeto compartilhado: gasta o uso da equipe inteira.
- Presumir que o advisor está ativo: confira a notificação ao iniciar ou o `/advisor`.
- Fixar ids de modelo em documentos que sobrevivem a eles.

## Encaminhamentos
- `decidir`: roda a decisão difícil no agente `mentor` (Opus).
- `diretor`: lê a coluna de modelo do registro ao convocar setores; `enxuto` e `compacto` reduzem tokens seja qual for o modelo.
- `sessao`: o momento de `/compact` e `/clear`, que também controla o custo.
- `custos-cloud`: o lado do dinheiro quando o próprio produto chama modelos.
- `ia-no-produto`: escolher modelos para as funcionalidades do produto do usuário.
- `escrever-skill`: quando definir `model` e `effort` em uma skill ou agente.

## Fontes
- [Model configuration (documentação do Claude Code)](https://code.claude.com/docs/en/model-config) — apelidos, ordem de prioridade para definir o modelo, variáveis de ambiente, esforço, `opusplan`, `availableModels`.
- [Advisor tool (documentação do Claude Code)](https://code.claude.com/docs/en/advisor) — `/advisor`, `advisorModel`, `--advisor`, combinações aceitas, requisitos, custo, status experimental.
- [Referência de configurações (documentação do Claude Code)](https://code.claude.com/docs/en/settings-reference) — entradas `model`, `advisorModel` e `modelSettings`.
- [Subagentes (documentação do Claude Code)](https://code.claude.com/docs/en/sub-agents) — frontmatter `model` e `effort`, ordem de resolução, `CLAUDE_CODE_SUBAGENT_MODEL(_FORCE)`, campos ignorados em agentes de plugin.
- [Skills (documentação do Claude Code)](https://code.claude.com/docs/en/skills) — o campo `model` da skill vale por um turno quando chamada por comando.
- [comando model-route (affaan-m/ECC, MIT)](https://github.com/affaan-m/ECC/blob/main/commands/model-route.md) — heurística haiku/sonnet/opus e a saída exigida (modelo, confiança, motivo, alternativa).
- Arquivos do plugin: `agents/*.md` (10 agentes), `skills/diretor/references/registry.md`.
- Questão em aberto: em outras superfícies do app do Claude, se o advisor e os modelos dos agentes valem.
