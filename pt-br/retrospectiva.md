> Versão para leitura em português. A skill em si é o arquivo em inglês `skills/retrospectiva/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Retrospectiva

Este departamento transforma um período de trabalho concluído em poucas mudanças concretas. Garante que a retrospectiva parta de dados, seja sem culpa, termine com no máximo três ações com responsável e data, e confira as ações da vez anterior antes de criar novas.

## Quando usar
- Um marco, sprint ou release acabou de fechar.
- Um incidente ou quase-incidente foi resolvido (faça em até ~5 dias úteis, com a memória fresca).
- Um projeto está atrasando e o usuário quer entender por quê.
- Um desenvolvedor solo quer uma olhada mensal para trás.

**Não é para:** documentar causa raiz técnica e correção (`aprender`; linke da retro), acompanhamento de status e replanejamento (`progresso-marcos`), resposta a incidente durante o incidente (skills de `infra-operacao`).

## Modos
- **build** — prepara o pacote de dados, conduz o formato escolhido e escreve o documento da retro com as ações
- **review** — audita como um projeto existente faz retrospectivas (cadência, dados, execução das ações); a saída segue o Review Report em `../diretor/references/contract.md`
- **plan** — como chefe de aprendizado de processo num projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. **Dados antes de opiniões.** Fatos (datas, contagens, durações) ancoram a conversa e baixam a temperatura; sentimentos vêm depois.
2. **Sem culpa.** Pergunte o que no sistema, no processo ou na informação tornou o resultado provável; nunca quem errou. As pessoas fizeram o que fazia sentido na hora.
3. **Poucas ações, realmente feitas.** Três ou menos, cada uma com responsável e data, acompanhadas na ferramenta de planejamento; dez ações é zero ação.
4. **Fechar o ciclo.** Comece revisando as ações da retro anterior; uma retro que as ignora ensina que retro é teatro.
5. **Ajustar ao tamanho.** Um desenvolvedor solo precisa de 20 minutos e um arquivo, não de uma cerimônia.

A estrutura (criar o clima, reunir dados, gerar insights, decidir ações, encerrar) segue a play de retrospectiva da Atlassian e o modelo de cinco fases de Derby e Larsen, *Agile Retrospectives*.

## Fluxo (build)
1. **Definir escopo e tipo.** Retro de marco/sprint, de incidente ou olhada solo; participantes (4–8 para um time, pela orientação da Atlassian). Resultado: uma linha com período e tipo.
2. **Montar o pacote de dados** (ver Regras 1) a partir do tracker, do git e do CI. Resultado: uma tabela de números preenchida antes da sessão.
3. **Revisar as ações anteriores.** Para cada uma: feita, parcial, descartada (com motivo). Resultado: status por ação.
4. **Criar o clima (~5 min).** Declare as regras sem culpa e onde as notas ficarão.
5. **Reunir (~15 min).** Escolha um formato das Regras 3 e colete itens primeiro em silêncio, depois agrupe.
6. **Gerar insights (~20 min).** Procure padrões entre os itens e ligue-os aos dados; nomeie os 2–3 temas com mais energia ou impacto. Pergunte "por quê" até 3 vezes; pare numa causa que o time pode mudar.
7. **Decidir (~15 min).** Transforme no máximo 3 temas em ações: responsável, data, definição de pronto, onde é acompanhada.
8. **Encerrar (~5 min).** Recapitule as ações; dê nota à retro (1–5) para melhorar a próxima.
9. **Escrever** com o modelo das Regras 6, salvar em `docs/retros/AAAA-MM-DD-<slug>.md` e criar os itens de ação no tracker. Resultado: arquivo e itens no tracker existem.
10. **Encaminhar** causas técnicas repetidas para `aprender` e escopo escorregado para `progresso-marcos`.

Para desenvolvedor solo: faça os passos 2, 3, 5 (use 4Ls sozinho) e 7 em ~20 minutos, escreva 5–10 linhas e marque uma data no calendário para revisar a ação.

## Regras

### 1. Dados primeiro
1. Sempre colete, antes da sessão: escopo planejado vs entregue (itens ou pontos), estimado vs real por item ou no total, número e duração de incidentes, cycle time (início até pronto) mediana e pior caso, lead time se medido, itens reabertos, número de deploys.
2. Tire das fontes, não da memória: `git log --since=<início> --oneline | wc -l`, a exportação do tracker, `gh pr list --state merged --search "merged:>=<data>" --json number,createdAt,mergedAt` para o cycle time de PR, histórico do CI para falhas.
3. Apresente os números como tendência contra o período anterior; um ponto isolado não prova nada.
4. Nunca use os dados para ranquear pessoas; use no nível de time ou sistema.
5. Para retro de incidente acrescente: linha do tempo (detecção, resposta, mitigação, resolução), impacto no cliente, tempo de detecção e fatores contribuintes.

### 2. Linguagem sem culpa
1. Escreva "o script de deploy não verificava X", nunca "Maria esqueceu X".
2. Trate erro humano como sinal de que o sistema permitiu; pergunte o que tornaria a ação certa a mais fácil.
3. Atribua decisões e ações a papéis só quando for preciso para a linha do tempo, nunca intenção.
4. Não publique retro com nomes ligados a falhas; responsáveis aparecem só nas ações.
5. Em contexto de saúde ou setor público, retire dados de pacientes e cidadãos das notas.

### 3. Formatos (escolha um por retro)
1. **Start / Stop / Continue (começar / parar / continuar)** — padrão para a primeira retro ou uma curta: o que começar, encerrar, manter.
2. **4Ls** — Liked, Learned, Lacked, Longed for (gostamos, aprendemos, faltou, desejamos; a Atlassian lista a variante loved, loathed, learned, longed for); bom para marco com aprendizado.
3. **Sailboat (veleiro)** — vento (o que nos impulsiona), âncora (o que nos atrasa), rochas (riscos à frente), ilha (o objetivo); melhor quando o time está travado ou planejando o próximo marco.
4. **Incidente** — linha do tempo, o que foi bem na resposta, o que foi mal, onde tivemos sorte, ações.
5. Numa sessão de sailboat, desenhe as quatro zonas, dê 5 minutos de escrita silenciosa a cada pessoa, agrupe as notas por zona e vote (3 votos cada) para escolher temas.
6. Para o solo, responda por escrito cinco perguntas: o que planejei, o que entreguei, o que me surpreendeu, o que mais me custou tempo, que uma mudança faço no próximo período.
7. Alterne os formatos a cada 2–3 retros para evitar cansaço, e peça escrita silenciosa antes para os mais quietos contribuírem.

### 4. Itens de ação
1. No máximo 3 ações; se surgirem mais, vote e deixe o resto numa lista "depois".
2. Cada ação tem: descrição começando por verbo, um responsável, data dentro do próximo período, definição de pronto e link para o item do tracker.
3. Prefira ações que mudam o sistema (uma verificação no CI, um template, uma regra no CLAUDE.md) a ações que dependem de lembrar.
4. Coloque-as no tracker (issue, board, `docs/progresso.md`), não só no documento da retro.
5. A próxima retro abre com a revisão das ações; ação descartada duas vezes é removida ou redesenhada.

### 5. Cadência e tempo
1. Retro em todo fechamento de marco e após todo incidente de severidade high ou critical; para sprints, a cada sprint (ou a cada duas se a sprint for de uma semana).
2. Limite de tempo: 45–60 min para um time, ~20 min solo, 60–90 min para retro de incidente.
3. Agende antes do marco acabar para não ser pulada.

### 6. Modelo
```markdown
# Retro <marco/incidente> — AAAA-MM-DD
Período: <de–até> | Tipo: marco | sprint | incidente | solo | Participantes: <...>
## Dados
| Métrica | Planejado | Real | Período anterior |
## Ações anteriores
| Ação | Responsável | Status | Nota |
## O que observamos (formato usado: <...>)
- ...
## Temas e causas
1. <tema> — evidência: <dado/link> — causa: <sistema/processo>
## Ações (máx. 3)
| # | Ação | Responsável | Data | Pronto quando | Link no tracker |
## Guardado para depois
```

### 7. Facilitação
1. Tenha um facilitador que não defenda decisões ao mesmo tempo; numa retro solo, escreva antes de julgar.
2. Limite o tempo de cada fase com um cronômetro visível; guarde desvios numa lista "depois" em vez de discuti-los.
3. Peça escrita silenciosa antes da discussão para a senioridade não conduzir a sala.
4. Termine dizendo em voz alta quem é dono de qual ação e até quando.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Retros acontecem no fechamento de marco/incidente | listar `docs/retros/` ou agenda | medium |
| 2 | Cada retro tem seção de dados com números | abrir as duas últimas retros | medium |
| 3 | Planejado vs entregue é registrado | procurar a tabela de dados | low |
| 4 | Estimado vs real é comparado | procurar a tabela de dados | low |
| 5 | Ações anteriores são revisadas na retro seguinte | comparar retros consecutivas | high |
| 6 | No máximo 3 ações por retro | contar linhas | low |
| 7 | Toda ação tem responsável e data | checar a tabela | medium |
| 8 | Ações existem no tracker, não só no documento | buscar issues pelo link | medium |
| 9 | Linguagem sem culpa (sem nomes em falhas) | ler o texto | medium |
| 10 | Incidentes high/critical têm retro de incidente | cruzar lista de incidentes com retros | high |
| 11 | Retros de incidente têm linha do tempo e tempo de detecção | abrir os documentos | medium |
| 12 | Ações descartadas repetidamente sem redesenho | comparar 3 retros | medium |
| 13 | Há formato nomeado e variado ao longo do tempo | ler os cabeçalhos | low |
| 14 | Correções técnicas foram encaminhadas para `docs/solucoes/` | checar links | low |
| 15 | Sem dados pessoais (pacientes, cidadãos) nas notas | grep de nomes, padrões de CPF | high |
| 16 | Cycle time é medido de uma fonte, não chutado | procurar comando ou exportação | low |

## Plano: o que este departamento entrega
- **foundation:** pasta `docs/retros/` com o modelo; combinar a cadência (por marco mais após incidentes) e as três métricas a acompanhar (planejado vs entregue, cycle time, contagem de incidentes).
- **mvp:** primeira retro no primeiro fechamento de marco; ações entram no tracker; modelo de retro de incidente testado num incidente simulado.
- **growth:** tabela de tendência entre retros, alternar formatos, retro da retro a cada 4 ciclos.
- **Decisões do usuário:** formato de time ou solo (solo: mensal, 20 min), onde ficam as ações (recomendado: o mesmo tracker dos itens de trabalho), quem facilita (recomendado: rodízio).
- **Dependências:** `progresso-marcos` (dados de planejado vs entregue), `aprender` (causas técnicas), skills de `infra-operacao` (linha do tempo do incidente), `diretor`.

## Anti-padrões
- Pular os dados e debater impressões; colete números primeiro.
- Uma lista de 12 ações; corte para 3.
- Nomear pessoas em falhas; reescreva em termos de sistema.
- Ações sem data ou responsável; acrescente ou descarte a ação.
- Mesmo formato para sempre; alterne.
- Retro sem acompanhamento das ações; abra a próxima com ele.

## Passagens de bastão
- `progresso-marcos`: fornece planejado vs entregue e atrasos; recebe ações de replanejamento.
- `aprender`: recebe causas raiz para registrar como soluções e candidatas a regra.
- `resolver-feedback-pr`: atrito recorrente em revisão é tema de retro.
- `diretor`: consome o Review Report e o Plan.

## Fontes
- [Play de retrospectiva de sprint (Atlassian Team Playbook)](https://www.atlassian.com/team-playbook/plays/retrospective) — passos e tempos, 4–8 participantes, formatos (4Ls, Sad/Mad/Glad), responsável e prazo em toda ação, ações na ferramenta de planejamento.
- [Agile Retrospectives (Derby e Larsen, Pragmatic Bookshelf)](https://pragprog.com/titles/dlret/agile-retrospectives/) — a página do livro foi lida; ela não listava as cinco fases, que são citadas do modelo conhecido dos autores e devem ser conferidas no capítulo 3.
- [Google SRE Book, Postmortem Culture](https://sre.google/sre-book/postmortem-culture/) — princípios de postmortem sem culpa (não reaberto nesta rodada; verificar antes de citar).
