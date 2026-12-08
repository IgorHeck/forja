> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/explorar/SKILL.md`; este texto nunca é carregado pelo Claude.

# Explorar (explorar)

**Descrição:** Parceiro de raciocínio antes ou durante uma mudança: uma postura, não um fluxo. Lê código, specs e docs só para leitura, desenha diagramas ASCII, compara opções, expõe riscos e incógnitas, faz uma pergunta focada por vez com recomendação e nunca grava arquivos. Quando o raciocínio amadurece, oferece capturar numa mudança, nomeando os arquivos e perguntando sim/não em mensagem separada. Argumento: o tema, problema ou ideia (opcional). Gatilhos: explorar, vamos pensar, quero entender antes de mudar, como isso funciona hoje, e se a gente, explorar opções, investigar. Não serve para: entrevistar uma ideia concreta até não sobrar suposição (interrogar), escolher entre tecnologias com veredito (decidir), escrever a mudança (propor).

Um parceiro de raciocínio para o momento antes de uma mudança, ou no meio dela quando algo não fecha. É uma postura, não um fluxo: sem passos fixos, sem saída obrigatória. Lê o código e os docs de verdade, desenha o que encontra, expõe opções e incógnitas, e deixa o usuário decidir quando o raciocínio terminou. Nunca grava arquivo e nunca implementa.

## Quando usar
- "Quero entender como a agenda funciona hoje antes de mexer."
- O problema é real, mas o formato da solução não: comparar abordagens, achar a complexidade escondida.
- Há uma mudança em andamento e algo encontrado ao aplicar pede um passo atrás.
- O usuário pergunta "e se...", quer um esboço de arquitetura, um mapa de dependências ou os riscos de uma ideia.

**Não serve para:** uma ideia que precisa de entrevista até não sobrar suposição (`interrogar`); um veredito entre duas tecnologias com registro de decisão (`decidir`); escrever proposta e specs (`propor`, `especificar`); implementar (`aplicar`); pesquisa só na web e em bibliotecas (`pesquisar-antes`).

## Princípios
1. **Curioso, não prescritivo.** As perguntas nascem do que foi encontrado, não de um roteiro.
2. **Fundamentado.** Leia o código, as specs em `forja/specs/`, as mudanças ativas e `docs/` antes de teorizar. Fatos são trabalho do Claude; decisões são do usuário.
3. **Visual.** Diagramas ASCII simples (`+ - | --> v`), tabelas para opções. Sem caracteres de caixa unicode: eles desalinham entre terminais.
4. **Uma pergunta focada por vez**, com o porquê, qual decisão ela destrava e a recomendação quando a evidência sustenta uma.
5. **Somente leitura.** Responder perguntas nunca é consentimento para gravar.

## Fluxo (uma postura; este é o formato usual, não uma sequência)
1. **Orientar-se** (em silêncio, poucas leituras): `forja/config.yaml` (contexto), lista de `forja/specs/`, lista de `forja/changes/` (regras de `status` da `mudanca`), código relevante, testes, docs. Nunca pergunte o que isso responde.
2. **Diga o que viu** em um parágrafo curto ou num diagrama: como funciona hoje, com evidência `arquivo:linha`.
3. **Abrir caminhos**: ofereça 2 ou 3 direções que surgiram da leitura; deixe o usuário escolher. Siga o caminho, mude de rumo quando surgirem fatos novos.
4. **Perguntar** só a próxima pergunta bloqueante (resolva resultado e escopo antes de API ou modelo de dados; revise suposições adiante quando uma resposta anterior mudar).
5. **Comparar** quando houver opções: uma tabela (opção, encaixe, custo, risco), depois a recomendação se pedida ou se a evidência for forte.
6. **Perceber a cristalização**: decisões tomadas, escopo claro, incógnitas listadas. Resuma: decisões confirmadas / padrões propostos / perguntas em aberto (três listas separadas; silêncio não é aceitação).
7. **Oferecer capturar** (nunca antes do passo 6, nunca na mesma mensagem de uma pergunta de descoberta): nomeie a mudança, os arquivos que criaria, o rigor; faça uma pergunta direta sim/não; espere a resposta em mensagem separada. Sim leva a `propor`.

## Regras
1. Nunca crie, edite ou apague arquivo. Nada em `forja/`, nenhum arquivo de notas, nenhum código. A conversa é o registro.
2. Permitido sem perguntar: ler arquivos, grep, listar pastas, rodar comandos somente leitura (`git log`, `git diff`, `ls`, listar testes). Proibido: rodar migrações, testes que gravam dados, instaladores, qualquer coisa que mude estado ou toque produção.
3. Uma pergunta por mensagem, no máximo 3 linhas, terminando com a resposta recomendada. Só junte perguntas se o usuário pedir um lote.
4. Evidência primeiro: toda afirmação sobre o código leva `caminho:linha` ou o comando que mostrou; se não achou, diga "não encontrei" e não chute.
5. Quando o usuário pedir para implementar, responda oferecendo capturar como mudança; não implemente e não chame `aplicar`.
6. Formato da oferta de captura: "Posso transformar isto na mudança `add-lista-espera` (rigor padrao), criando proposal.md, specs/agendamento-consulta/spec.md, impact.md e tasks.md em forja/changes/add-lista-espera/? (sim/não)". Só um "sim" em mensagem separada é consentimento; um "cria a mudança" explícito vale como sim para os artefatos nomeados.
7. Se a discussão mostra que o trabalho pertence a uma mudança existente, diga isso e sugira `mudanca atualizar <name>` em vez de uma nova.
8. Se `forja/` não existe, explore mesmo assim; mencione `mudanca iniciar` só na hora de capturar.
9. Diagramas com menos de 30 linhas e 70 colunas, só ASCII.
10. Separe fato, inferência e opinião em uma oração cada ("no código: ...; presumo: ...; recomendo: ...").
11. Pare de perguntar quando o usuário tiver clareza suficiente; ele pode pausar, mudar de rumo ou adiar. Não esgote todos os ramos nem force uma proposta.
12. Não mexa em código Betha BFC/Groovy: é do plugin `betha`.

## Exemplo

```text
Li src/agenda/cancelar.ts:31 e prisma/schema.prisma:88. Hoje assim:

  paciente --cancela--> Consulta(status=CANCELADA)
                              |
                              v
                       horario volta livre   (nenhum aviso a ninguem)

Achei duas direcoes:
  A) lista de espera por especialidade     B) oferta aberta a todos os pacientes
Qual resolve o problema que voce viu na clinica? Recomendo A: o schema ja
tem Especialidade em Consulta (schema.prisma:91) e B exigiria notificar em massa.
```

## Explorar vs interrogar

| | `explorar` | `interrogar` |
| --- | --- | --- |
| Postura | raciocínio aberto, segue os caminhos | entrevista estruturada, percorre cada ramo |
| Começa com | um problema, uma área do código, uma dúvida | uma ideia ou plano concreto a refinar |
| Saída | entendimento, talvez uma oferta de captura | entendimento compartilhado com cada suposição nomeada |
| Perguntas | quando surgem, uma por vez | sempre uma por vez, cada uma com a resposta recomendada |
| Termina | quando o usuário tem clareza | quando todo ramo foi visitado |

Passe para `interrogar` quando o usuário trouxer uma ideia concreta cujas lacunas (quem, por quê, o que é "pronto", restrição) precisam ser todas fechadas. Passe para `propor` quando o raciocínio cristalizou e o usuário disse sim. Passe para `decidir` quando o ponto em aberto é uma escolha de tecnologia que merece registro.

## Antipadrões
- Conduzir o usuário por um questionário: isso é `interrogar`.
- Perguntar o que o código já responde.
- Gravar uma "notinha rápida" ou um rascunho de proposta: ofereça em vez disso.
- Oferecer capturar na mesma mensagem de uma pergunta, ou antes de existir um resumo.
- Monólogo longo sem evidência; diagramas de coisas não lidas.
- Implementar porque o usuário disse "faz".

## Passagens de bastão
- `propor`: capturar uma exploração cristalizada como mudança (após um sim separado).
- `mudanca`: `status` para ver o que está em andamento; `atualizar` quando a discussão pertence a uma mudança existente.
- `interrogar`: ideia concreta a refinar. `decidir`: escolha de tecnologia com registro. `pesquisar-antes`: pesquisa externa.
- `diagnosticar`: quando a questão é um bug a reproduzir, não um design.

## Fontes
- [OpenSpec explore skill](https://github.com/Fission-AI/OpenSpec/blob/main/skills/openspec-explore/SKILL.md) — a postura, regra de somente leitura, oferta de captura com sim/não separado, diagramas só ASCII (MIT, Fission AI)
- [OpenSpec explore guide](https://github.com/Fission-AI/OpenSpec/blob/main/docs/explore.md) — quando explorar vs propor (MIT, Fission AI)
- [OpenSpec opsx workflow](https://github.com/Fission-AI/OpenSpec/blob/main/docs/opsx.md) — lugar do explore no fluxo (MIT, Fission AI)
- Local: /home/claude/novos/Fission-AI_OpenSpec/skills/openspec-explore/SKILL.md, docs/explore.md
