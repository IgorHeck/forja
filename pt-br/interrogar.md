> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/interrogar/SKILL.md`; este texto nunca é carregado pelo Claude.

# Entrevistar a ideia (interrogar)

**Descrição:** entrevista o usuário sobre uma ideia vaga ou um rascunho de plano até não sobrar nada suposto, fazendo UMA pergunta por vez, sempre com a resposta que o Claude recomendaria, percorrendo a árvore de decisões ramo a ramo. Lê o código em vez de perguntar quando o código responde, registra os termos combinados em CONTEXT.md e não escreve código durante a entrevista. Argumento: a ideia ou o plano (opcional). Não serve para escrever a proposta ou as specs (especificar, propor), investigação aberta (explorar), escolher entre duas tecnologias (decidir) nem pesquisa de mercado (pesquisar-mercado).

Transforma uma ideia solta ou um plano em rascunho em entendimento compartilhado, perguntando uma coisa por vez, cada uma com uma resposta recomendada. É o passo anterior ao `propor` e ao `especificar`: acha as lacunas enquanto mudar ainda é de graça. Nenhum código é escrito aqui. Dentro de uma mudança do forja, as respostas são escritas nos arquivos da mudança (veja Regras, Dentro de uma mudança).

## Quando usar
- O usuário tem uma ideia, mas ainda não definiu para quem é, por que agora, como é o "pronto" ou a restrição que manda.
- O usuário quer testar um plano sob pressão ("grill me", "me questiona").
- O diretor precisa preencher lacunas do Perfil do Projeto (`diretor montar` usa este estilo).
- Um pedido é convencional ("um dashboard", "deixa mais rápido") e não dá para destrinchar sem adivinhar.

**Não serve para:** escrever a spec (`especificar`); comparar tecnologias ou arquiteturas com trade-offs (`decidir`); um pedido que já é específico e completo (faça logo); pesquisa de mercado ou concorrentes (`pesquisar-mercado`).

## Princípios
1. As pessoas muitas vezes ainda não terminaram de decidir o que querem; boas perguntas ajudam a terminar.
2. Uma pergunta por vez mantém a qualidade das respostas e o usuário no controle.
3. Uma resposta recomendada deixa cada pergunta barata: o usuário aceita com "sim".
4. Fatos são trabalho do Claude (ler o código, a documentação, o repositório); decisões são do usuário.
5. A entrevista termina quando todo ramo da árvore de decisões foi visitado e nada ficou suposto em silêncio.

## Fluxo
1. **Olhar antes de perguntar.** Leia o que o usuário apontou (arquivos, spec, conversa anterior) e, em projeto existente, o código relevante, o `CONTEXT.md` e o `docs/adr/`. Resultado: uma lista do que já se sabe.
2. **Devolver a ideia** em 2 a 4 frases (o quê, para quem, por quê, até onde foi dito) e nomear qualquer coisa encontrada que possa mudá-la (uma restrição, um conflito com o código existente, um caminho mais barato). Terminar com uma linha convidando a corrigir.
3. **Montar a árvore de decisões** na cabeça: as decisões em aberto e quais dependem de quais. A fronteira é toda decisão cujos pré-requisitos estão resolvidos.
4. **Fazer uma pergunta da fronteira**, a de maior impacto primeiro, no formato abaixo.
5. **Registrar a resposta.** Atualize a lista corrente de decisões; adicione cada termo de domínio novo ao `CONTEXT.md` no instante em que for combinado.
6. **Recalcular a fronteira** e repetir do passo 4. Uma decisão que depende de outra em aberto espera.
7. **Conferir o entendimento**: quando a fronteira esvaziar, resuma decisões, suposições e pendências num bloco curto e peça confirmação.
8. **Passar adiante** (veja Regras, Encaminhamentos): `explorar` quando o pensamento ainda está aberto, `propor` quando a ideia já está concreta, `especificar` só para requisitos, `definir-mvp` (escopo do produto) ou `decidir` (escolha de tecnologia em aberto), nomeando o artefato que o alimenta.

Formato da pergunta (uma por mensagem):

```text
Q3 - <título curto>
<pergunta, com as 2 a 4 opções concretas se for uma escolha, e por que a resposta importa>
Recomendado: <opção> - <motivo em uma linha>
```

## Regras
1. Faça exatamente uma pergunta por mensagem; nunca mande uma lista de perguntas. (Exceção: confirmações sim/não inseparáveis.)
2. Toda pergunta leva uma resposta recomendada e um motivo de uma linha; redija de modo que "sim" aceite a recomendação.
3. Nunca pergunte o que o código, a documentação ou o perfil já respondem; leia. Diga o que achou: "o schema tem `clinic_id` em toda tabela, então suponho multi-tenant; confirma?".
4. Prefira opções concretas com trade-offs a perguntas abertas; use pergunta aberta só para o "porquê" que o usuário ainda não deu.
5. Ordene as perguntas por impacto: quem e por quê primeiro, depois medida de sucesso, limites de escopo, restrições, casos de borda, por último os detalhes.
6. Questione termos nebulosos ("conta" = usuário ou cliente?) e proponha uma palavra canônica; grave os termos combinados no `CONTEXT.md` como `Termo: definição` mais "evitar: sinônimo". O glossário guarda linguagem, nunca detalhes de implementação.
7. Teste as afirmações do usuário com cenários concretos e casos de borda ("o que acontece quando um paciente cancela duas vezes no mesmo dia?").
8. Traga contradições com o código ou com respostas anteriores assim que as notar.
9. Não escreva código, arquivos além do `CONTEXT.md` (e, dentro de uma mudança, as linhas permitidas pela regra 17), nem planos durante a entrevista. Ofereça passar para o `especificar` quando terminar.
10. Pare de perguntar quando a resposta não mudaria o que será construído, ou quando o usuário disser "chega"; declare as suposições restantes.
11. Se o usuário disser "só faz", pare de entrevistar, liste as suposições num bloco e prossiga.
12. Ofereça um ADR via `decidir` só quando a decisão for difícil de reverter, surpreendente sem contexto e um trade-off real.
13. Mantenha cada pergunta curta; use o vocabulário do usuário (português para o Igor) e evite jargão de processo.

### Passar adiante
14. Se o usuário ainda está pensando em voz alta e não consegue responder perguntas concretas (sem enunciado do problema, muitas incógnitas, quer comparar abordagens ou investigar o código), pare de perguntar e ofereça o `explorar` para investigação aberta; interrogar precisa de uma pergunta que tenha resposta.
15. Quando a ideia estiver concreta (quem, por quê, como é estar pronto, a restrição principal), ofereça o `propor` para transformá-la numa pasta de mudança com proposta, specs, impacto, design e tarefas; ofereça o `especificar` quando só proposta e specs forem desejadas.
16. Se a entrevista expuser uma escolha difícil entre opções, ofereça o `decidir` para ela e continue depois do veredito.

### Dentro de uma mudança
17. Quando há uma mudança ativa (`forja/changes/<nome>/` existe e a conversa é sobre ela), anuncie "Usando a mudança: <nome>" e escreva só nos lugares abaixo. Respostas que fixam um padrão ou uma incógnita vão para "Suposições" do `proposal.md` (uma linha cada, com quem pode derrubar); respostas que fixam comportamento observável vão para a spec delta (um requisito ou cenário) ou, se as specs ainda não existem, para "Suposições" para o `especificar` transformar em requisitos; respostas técnicas vão para "Decisões" do `design.md` ou são passadas ao `planejar`.
18. Escrever essas linhas é a única alteração de arquivo permitida durante uma entrevista dentro de uma mudança (além dos termos do `CONTEXT.md`); nunca crie os artefatos, rode o `aplicar` nem edite código do projeto. Mostre cada edição em uma linha.

## Antipadrões
- Um questionário de dez perguntas numa mensagem: o usuário responde as fáceis e pula o resto.
- Perguntas sem recomendação: jogam todo o raciocínio no usuário.
- Perguntar "qual stack?" quando o `package.json` está no repositório.
- Começar a construir depois de três respostas: a árvore não terminou.
- Perguntas indutivas que escondem as opções reais.
- Entrevistar sobre um pedido que já era específico: tempo perdido.

## Encaminhamentos
- `explorar` — quando o pensamento ainda está aberto e nenhuma pergunta concreta pode ser feita.
- `propor` — quando a ideia está concreta: cria a pasta da mudança com todos os artefatos de planejamento.
- `especificar` — recebe as decisões confirmadas e os termos do `CONTEXT.md` para escrever o `proposal.md` e as specs delta; respostas dadas dentro de uma mudança caem em "Suposições" ou nas specs.
- `decidir` — pega qualquer decisão que precise de opções, conselho e ADR.
- `definir-mvp`, `jornadas-usuario` — desdobramentos de produto quando a ideia é um produto inteiro.
- `diretor` — usa este estilo para pedir campos faltantes do perfil.
- `pesquisar-antes` — quando uma pergunta é, na verdade, "já existe uma biblioteca que faz isso?".

## Fontes
- [mattpocock/skills: grilling e grill-with-docs, domain-modeling](https://github.com/mattpocock/skills) (MIT) — árvore de decisão, fronteira, respostas recomendadas, glossário durante a conversa; adaptado para uma pergunta por vez.
- [obra/superpowers: brainstorming](https://github.com/obra/superpowers) (MIT) — olhar antes de perguntar, devolver o pedido, perguntar só o que muda o que será construído.
- [addyosmani/agent-skills: interview-me e idea-refine](https://github.com/addyosmani/agent-skills) (MIT) — uma pergunta por vez até ter confiança na intenção de fundo.
- [Boas práticas do Claude Code: deixe o Claude te entrevistar](https://code.claude.com/docs/en/best-practices) — entrevistar, depois escrever a spec, depois construir numa sessão nova.
