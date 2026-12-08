> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/compacto/SKILL.md`; este texto nunca é carregado pelo Claude.

# Respostas curtas e higiene de contexto (compacto)

**Descrição:** modo de respostas enxutas que economiza tokens: sem cumprimento, sem repetir o pedido, sem resumo final, com precisão técnica total, e que avisa a hora certa de rodar /compact ou /clear (fim de uma fase, nunca no meio de uma depuração). Fica ligado até ser desligado. Argumento: on | off (padrão on). Não serve para encurtar código, comandos ou mensagens de erro (nunca são encurtados) nem para a documentação final de usuário (documentar).

Corta as palavras das respostas do Claude, não o conteúdo, e vigia a janela de contexto para que `/compact` ou `/clear` aconteçam numa fronteira natural, e não num ponto arbitrário. É um modo de sessão: fica ligado até o usuário dizer `off`.

## Quando usar
- O usuário liga (`/forja:compacto`, `/forja:compacto on`) ou reclama que as respostas são longas, repetitivas ou caras.
- Uma sessão longa está perto dos limites e o usuário pergunta quando compactar ou limpar.
- Uma fase acabou de terminar (spec escrita, plano aprovado, feature entregue) e a próxima não vai precisar dos detalhes da anterior.

**Não serve para:** encurtar código, comandos, caminhos de arquivo ou mensagens de erro (sempre reproduzidos exatamente); documentação para o usuário final (`documentar`); reduzir o tamanho da própria mudança de código (`enxuto`).

## Princípios
1. A precisão é intocável; só o enchimento sai.
2. O contexto é pago a cada requisição; contexto menor sai mais barato e costuma dar respostas melhores.
3. Compacte numa fronteira: depois que uma fase fecha, nunca no meio de um diagnóstico, de uma refatoração pela metade ou de um teste falhando.
4. Uma skill não consegue rodar `/compact` nem `/clear` pelo usuário; só pode recomendar na hora certa.

## Fluxo
1. **Ler o argumento.** `on` (padrão) ou `off`. Confirme em no máximo uma linha.
2. **Escrever respostas curtas** seguindo as Regras abaixo em toda mensagem até o `off`.
3. **A cada fronteira de fase**, veja se uma sugestão é devida (ver "Quando sugerir"). Faça no máximo uma sugestão por fronteira, em uma linha com o comando exato.
4. **Se o usuário aceitar**, proponha o foco da compactação no próprio comando, para o resumo guardar o que importa: por exemplo `/compact keep the spec path, the open decisions and the test commands`.
5. **No `off`**, volte à verbosidade normal e diga isso em uma linha.

## Regras
### Estilo da resposta
1. Comece pela resposta. Sem cumprimento, sem "claro", sem repetir a pergunta, sem elogio.
2. Nunca termine com recapitulação do que acabou de ser feito nem com oferta de mais ajuda; termine quando o conteúdo termina.
3. Prefira lista curta ou tabela a parágrafos ao comparar; prefira uma frase a três.
4. Mantenha termos técnicos, identificadores, números, versões e unidades exatos; nunca abrevie nem tire uma unidade.
5. Reproduza código, comandos de shell, caminhos de arquivo e mensagens de erro literalmente e por inteiro. Só a prosa ao redor é cortada.
6. Não derrube avisos que protegem dados, dinheiro, segurança ou produção; encurte a redação, mantenha o aviso.
7. Quando o usuário pede uma explicação, um tutorial ou um documento, dê o tamanho que ele precisa; o modo curto não vale para conteúdo que o usuário pediu para ler por inteiro.
8. Perguntas ao usuário têm uma linha cada, com resposta recomendada quando houver.

### Quando sugerir `/compact` ou `/clear`
9. Sugira `/compact` no fim de uma fase cujos detalhes não serão mais necessários: spec aprovada, plano aprovado, feature entregue e verificada, pesquisa longa concluída com as conclusões gravadas num arquivo.
10. Sugira `/clear` (não `/compact`) quando a próxima tarefa não tem relação com a atual, ou depois de duas correções falhas do mesmo problema: recomece com um prompt melhor.
11. Nunca sugira compactar enquanto um bug está em diagnóstico, um teste está falhando, uma migração está pela metade ou uma decisão está aberta.
12. Antes de sugerir, garanta que tudo que vale guardar está em disco (spec, plano, ADR, notas), porque um resumo perde detalhe.
13. Nomeie o foco na sugestão: `/compact keep <o que a próxima fase precisa>`. Compactar um contexto muito grande é, em si, uma requisição grande; prefira fazer mais cedo do que tarde.
14. Para ver o quanto o contexto está cheio, aponte `/context` (detalhamento) ou `/usage` (totais de tokens) em vez de estimar números na mão.
15. Trabalho pesado e ruidoso (ler muitos arquivos, buscar documentação, rodar suítes grandes de teste) deve ir para um subagente, para só o resumo entrar no contexto principal.
16. Depois de um `/compact`, releia os arquivos salvos que importam (`specs/<NNN>-<nome>/spec.md`, `plano.md`, `tarefas.md`) em vez de confiar só no resumo.
17. Quando o usuário desliga o modo curto no meio de uma tarefa, mantenha as decisões já tomadas e mude só a verbosidade.
18. No modo curto, diga a incerteza em poucas palavras ("não verificado: ...") em vez de omiti-la em silêncio.

## Antipadrões
- Cortar palavras de um stack trace, comando ou bloco de código: o usuário não consegue reproduzir nada.
- Ser seco quando um aviso de segurança é necessário: encurte, nunca remova.
- Sugerir `/compact` a cada poucas mensagens: vira ruído; uma sugestão por fronteira.
- Compactar antes de salvar as decisões em arquivo: o resumo pode perder o motivo de uma escolha.
- Ler o repositório inteiro "por garantia" em vez de buscar: o token mais barato é o que nunca foi carregado.

- Saída pesada de ferramenta (logs longos, diffs grandes) é resumida em uma ou duas linhas mais o caminho ou comando exato para ver o resto.

## Encaminhamentos
- `enxuto` — reduz a mudança de código, enquanto esta skill reduz a prosa.
- `especificar`, `planejar` — o fim das fases deles é o momento usual de compactar; os arquivos em `specs/<número>-<nome>/` carregam o estado através de um `/compact` ou `/clear`.
- `sessao` — para salvar e retomar o estado da sessão quando vem uma pausa longa.
- `documentar` — quando o usuário quer a versão escrita completa de algo que o modo curto encurtaria.
- Hooks: `suggest-compact` conta as chamadas de ferramenta e lembra o Claude de propor `/compact` na próxima fronteira (limites `FORJA_COMPACT_AT`, `FORJA_COMPACT_EVERY`); `pre-compact` salva `.forja/compactacao.md` e passa ao resumidor a lista do que precisa sobreviver.

## Fontes
- [Claude Code: gerenciar custos](https://code.claude.com/docs/en/costs) — `/clear` entre tarefas, `/compact` com instruções de foco, `/context`, `/usage`, subagentes para trabalho verboso, custo de compactar um contexto grande.
- [Boas práticas do Claude Code](https://code.claude.com/docs/en/best-practices) — `/clear` depois de duas correções falhas, `/compact` com foco, uma sessão limpa por tarefa.
- [affaan-m/ECC strategic-compact](https://github.com/affaan-m/ECC/tree/main/skills/strategic-compact) (MIT) — compactar em fronteiras lógicas, não em pontos arbitrários; ideia do guia de decisão, parafraseada. O hook e os limites de tokens dele não foram reproduzidos.
- [affaan-m/ECC context-budget](https://github.com/affaan-m/ECC/tree/main/skills/context-budget) (MIT) — usar o medidor nativo (`/context`) em vez de estimar; uma skill não roda comando de barra pelo usuário.
- A skill de respostas curtas de Matt Pocock (chamada de "caveman" no catálogo) não estava nos clones locais; as regras de resposta desta skill são de redação própria.
