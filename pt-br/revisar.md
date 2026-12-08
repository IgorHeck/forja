> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/revisar/SKILL.md`; este texto nunca é carregado pelo Claude.

# Revisão de código

Uma revisão de uma mudança. O resultado: uma lista curta e ordenada de problemas, cada um com um caso que o prova, terminando em um veredito claro sobre se a mudança pode subir.

## Quando usar
- Antes de mesclar uma branch ou PR, inclusive código escrito pelo Claude ou outro agente.
- Depois de uma correção de bug (revise a correção e seu teste de regressão).
- Quando você recebe comentários de revisão e precisa decidir o que fazer com eles.

**Não serve para:** auditoria do repositório inteiro (`auditar-repo`); auditoria de segurança dedicada (`seguranca`); rodar build, testes e lint (`verificar`); firulas de estilo que um formatador ou linter já impõe.

## Princípios centrais
1. Aprove quando a mudança melhora claramente a saúde do código; perfeição não é o critério. Bloqueie só por defeitos reais.
2. Ordem de importância: correto, seguro, aguenta carga real, testado, rápido, enxuto. Gaste a atenção nessa ordem.
3. Sem caso, sem achado: "esta entrada leva a este resultado errado", ou o comentário é apagado.
4. O diff não é a mudança inteira: leia quem chama o que foi modificado e o que a mudança chama.
5. Um revisor é outro par de olhos: não revise no mesmo contexto que escreveu o código quando houver um agente novo disponível.

## Fluxo de trabalho
1. Leia a intenção: descrição do PR, issue, plano. Diga em uma frase o que a mudança deve fazer. Se não estiver claro, pergunte antes de revisar.
2. Pegue o intervalo: `git merge-base origin/main HEAD` como base, `git diff <base>...HEAD --stat`, depois o diff completo. Se a mudança passar de cerca de 400 linhas alteradas ou misturar refatoração com comportamento, diga isso primeiro e peça para dividir.
3. Leia quem chama e quem é chamado por cada função alterada (busque os usos), mais os testes que a tocam.
4. Percorra os eixos em ordem (Regras abaixo). Escreva cada achado candidato com o caso que o dispara.
5. Execute, não adivinhe, quando for barato: os testes alterados, a checagem de tipos, o caminho suspeito. Achados sustentados por saída são mais fortes; o que não foi executado é informado como não executado.
6. **Dimensione a revisão pelo nível de gasto** (tabela de níveis do `diretor`). `baixo`: uma passada do agente geral `revisor` (ou nesta conversa). `medio`: um revisor da stack principal; distribua só acima de ~200 linhas alteradas ou quando a mudança mexe em autenticação, dinheiro, dados pessoais/de saúde, tenants ou migração. `alto`: distribua. **Distribua para especialistas**, quando o nível permitir: envie em paralelo o agente revisor de cada stack do diff (`revisor-java`, `revisor-typescript`, `revisor-angular`, `revisor-react`, `revisor-vue`, `revisor-python`, `revisor-go`, `revisor-csharp` — tabela "Roteamento por stack" em `../diretor/references/registry.md`), `revisor-banco` para schema/migrações/consultas pesadas, `analista-testes` para os testes, `cacador-falhas-silenciosas` para código de integrações e jobs, `auditor-seguranca` para autenticação, dinheiro, dados pessoais ou de saúde. Dê a cada um a base, a lista de arquivos e a intenção. Junte os achados, tire duplicados, mantenha a evidência.
7. Agrupe, numere, dê um veredito.

## Regras

### Correção e segurança
1. Verifique os caminhos infelizes: entrada nula ou vazia, limites (off by one, zero, máximo), fusos horários e datas de relógio, eventos duplicados ou fora de ordem, falha parcial no meio de uma escrita em várias etapas.
2. Verifique transações e concorrência: ler-modificar-escrever sem trava ou guarda `UPDATE ... WHERE`, envio duplo, retries sem idempotência.
3. Verifique a autorização em toda rota nova ou alterada: quem pode chamar, e o registro está restrito ao tenant ou clínica dele? Uma consulta nova sem o filtro de escopo é crítica.
4. Verifique a validação de entrada na fronteira, consultas parametrizadas, codificação de saída, nenhum segredo ou dado pessoal em logs ou mensagens de erro.
5. Verifique o tratamento de erros: erros engolidos, `catch` que retorna sucesso, falta de timeout em chamadas de rede.

### Carga, testes, velocidade
6. Procure N+1, listas sem limite (sem paginação), trabalho em loop que deveria ser em lote, índice faltando para um filtro novo. Passe trabalho medido para `performance`.
7. Testes devem afirmar comportamento: teste sem asserção, snapshot de nada, mocks do código sob teste, ou asserção recalculada do mesmo jeito que o código calcula não provam nada. Correção de bug sem teste de regressão é um achado.
8. Não exija microotimização sem medição.

### Slop, reuso, enxugamento
9. Cace slop de IA: comentários que repetem o código, validação duplicada, um helper que já existe no projeto (busque antes de aceitar um novo), parâmetros mortos, despejo genérico em `utils`, casts `any` que escondem um invariante pouco claro, opções superdimensionadas que ninguém pediu, fallbacks silenciosos.
10. Prefira o remédio estrutural a "isto é complexo": reutilize o helper canônico, apague um wrapper que só repassa, una ramos duplicados, separe orquestração de regras de negócio, tire lógica de funcionalidade de módulos compartilhados.
11. Aponte uma mudança que mistura refatoração e comportamento como duas mudanças.
12. Aponte risco de deploy: uma migração que quebra o código em execução, uma nova variável de ambiente obrigatória sem valor padrão, falta de feature flag, ausência de caminho de rollback. Passe as checagens de deploy para `lancar`.

### Formato de saída
13. Escreva o relatório no idioma do usuário, em três grupos numerados, com numeração contínua:
    - **Corrigir agora** (bloqueia o merge): correção, segurança, perda de dados.
    - **Deveria corrigir** (corrigir em breve): testes fracos, riscos de carga, cheiros de desenho com custo.
    - **Seria bom** (desejável): prefixe com "Nit:" para o autor poder ignorar.
14. Cada achado tem quatro linhas: o quê (arquivo:linha), o problema com o caso concreto, a correção e o que acontece se ignorado.
15. Termine com uma linha de veredito: `Veredito: pode subir` ou `Veredito: corrigir 1 e 3 antes`. Acrescente uma nota curta "não revisado" para o que você não pôde executar ou ver.
16. Nunca escreva elogio, enchimento ou "ótimo trabalho". Se nada estiver errado, diga "nenhum achado" e o veredito.

### Receber uma revisão (quando os comentários são sobre o seu código)
17. Leia todos os comentários antes de agir. Se algum item não estiver claro, pergunte sobre ele antes de implementar qualquer item, pois os itens podem estar relacionados.
18. Verifique cada comentário no código: está correto para esta base de código, quebra algo, há um motivo para o código atual ser como é? Responda com um reconhecimento técnico ou discordância fundamentada com evidência; sem concordância performática.
19. Corrija um item por vez e teste cada um; rode `verificar` antes de dizer que a revisão foi atendida.
20. Revisores externos ou automáticos podem estar errados: confira a afirmação e diga quando não conseguir verificá-la.

## Anti-padrões
- Revisar só o diff e não perceber que um chamador depende do comportamento antigo.
- Uma parede de firulas de estilo que esconde um bug real; rotule os nits ou deixe-os de fora.
- Aprovar porque os testes passam sem ler o que eles afirmam.
- Achados formulados como gosto ("eu escreveria diferente") sem custo.
- Bloquear uma boa mudança porque não é como você a teria escrito.

## Handoffs
- Para `verificar`: rode os portões antes de confiar no veredito.
- Para `diagnosticar`: um achado que na verdade é uma falha sem explicação.
- Para `seguranca`, `performance`, `lancar`: achados nessas áreas que precisam de profundidade.
- De `aplicar`, `tdd`: trabalho concluído que precisa de um segundo par de olhos.
- Para `auditar-repo`: quando os problemas estão por toda parte, não nesta mudança.
- Agentes: os revisores por stack (`revisor-java`, `revisor-typescript`, `revisor-angular`, `revisor-react`, `revisor-vue`, `revisor-python`, `revisor-go`, `revisor-csharp`), `revisor-banco`, `analista-testes`, `cacador-falhas-silenciosas`, `auditor-seguranca`; o agente geral `revisor` roda esta skill num contexto limpo.
- As regras instaladas (`rules/common/code-review.md` e os conjuntos por stack, skill `regras`) são o padrão que os revisores aplicam.

## Fontes
- [Google Engineering Practices: The Standard of Code Review](https://google.github.io/eng-practices/review/reviewer/standard.html) — aprovar quando a mudança melhora a saúde do código; rotular nits.
- [Superpowers: requesting-code-review e receiving-code-review](https://github.com/obra/superpowers) (MIT; clone local novos/obra_superpowers) — revisor com contexto novo, verificar antes de implementar, sem concordância performática; parafraseado.
- [addyosmani/agent-skills: code-review-and-quality](https://github.com/addyosmani/agent-skills) (MIT; clone local) — cinco eixos, remédios estruturais, tamanho da mudança.
- [ponytail-review](https://github.com/DietrichGebert/ponytail) (MIT; clone local repos/DietrichGebert_ponytail/skills/ponytail-review) — grupos numerados e linha de veredito; só o formato.
