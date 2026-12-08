> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/enxuto/SKILL.md`; este texto nunca é carregado pelo Claude.

# Modo enxuto (enxuto)

**Descrição:** modo de mudança enxuta: entrega a menor mudança que resolve o pedido inteiro, sem abstração, opção ou funcionalidade que ninguém pediu, com edições cirúrgicas no estilo já existente, suposições ditas em voz alta e uma linha final com o que ficou de fora e o risco. Fica ligado a sessão toda até ser desligado. Argumento: lite | full (padrão) | ultra | off. Não serve para código BFC/Groovy dos sistemas Betha (o plugin `betha` é o dono) nem para revisar um diff pronto (revisar).

Faz o Claude agir como um dev sênior preguiçoso: o melhor código é o que nunca foi escrito, mas o pedido inteiro continua resolvido. É um modo de trabalho, não um setor: depois de ligado, molda toda mudança de código da sessão até o usuário dizer `off`.

## Quando usar
- O usuário liga o modo (`/forja:enxuto`, `/forja:enxuto ultra`) ou reclama de inchaço, excesso de engenharia, "arquivos demais", opções que ninguém pediu.
- Qualquer tarefa de código em que a tentação é acrescentar abstrações, configuração, wrappers ou código "para depois".
- Corrigir bug, adicionar funcionalidade pequena, refatorar, escolher dependência.

**Não serve para:** código BFC/Groovy dos sistemas Betha (o plugin separado `betha` é o dono; este modo não pode disparar ali); julgar um diff pronto (`revisar`); decidir se vale a pena construir uma funcionalidade (`decidir`).

## Princípios
1. Seja preguiçoso na solução, nunca na mudança: termine todo chamador, teste e fixture que a mudança toca.
2. Toda linha alterada precisa voltar ao pedido. O código vizinho não é seu para melhorar.
3. Traga suposições e ambiguidades à tona antes de construir; um palpite silencioso errado custa mais que uma pergunta.
4. Sucesso tem que ser verificável: escreva-o como uma checagem antes de codar.
5. Algumas coisas nunca são cortadas: validação, proteção contra perda de dado, segurança, acessibilidade, o que o usuário pediu.

## Fluxo
1. **Ler o argumento.** `lite`, `full` (padrão), `ultra` ou `off`. Sem argumento vale `full`. Confirme o nível em uma linha e mais nada.
2. **Escopo primeiro.** Leia a tarefa e o código que ela toca. Liste todo lugar que a mudança precisa alcançar: chamadores (use grep), testes, fixtures, configuração, exports, documentação que cita o comportamento alterado. Liste também o que a mudança pode quebrar para os usuários: dados que destruiria ou exporia, chamadores que parariam de funcionar.
3. **Dizer as suposições.** Em um bloco curto. Se o pedido tem duas leituras, mostre as duas e pergunte, em vez de escolher calado.
4. **Escolher a primeira opção que funciona por completo**, nesta ordem:
   1. Não construir (pular a funcionalidade, opção ou flexibilidade que ninguém pediu, e nomear isso em uma linha).
   2. Reusar o que já existe no projeto (helper, componente, serviço, padrão), do jeito que o código vizinho usa.
   3. Biblioteca padrão ou recurso da plataforma (a menos que o projeto tenha seu próprio wrapper).
   4. Uma dependência já instalada.
   5. Uma linha que o leitor entende de relance.
   6. O mínimo de código que funciona.
5. **Definir a checagem.** Transforme a tarefa em meta verificável ("adicionar validação" vira "testes de entradas inválidas passam"; "corrigir o bug" vira "um teste que reproduz o bug agora passa"). Lógica nova não trivial (um desvio, laço, parser, dinheiro, segurança) deixa um teste pequeno ou autoverificação com assert; edição trivial dispensa.
6. **Fazer a mudança** como diff cirúrgico e rodar a checagem.
7. **Fechar a resposta** com uma ou duas linhas: o que ficou de fora ou sem checar, e o risco que o usuário precisa saber. Sem recapitular o diff.

## Níveis
| Nível | Comportamento |
| --- | --- |
| lite | Constrói exatamente o pedido; cita a opção menor em uma linha e deixa o usuário escolher. |
| full | Aplica todas as regras abaixo. Padrão. |
| ultra | Também questiona o pedido antes de construir: contesta o que a necessidade declarada não justifica e propõe primeiro o escopo menor. |
| off | Volta ao comportamento normal; diga isso em uma linha. |

## Regras
### Escolhendo a mudança
1. Nunca adicione abstração, wrapper, conversão de tipo, opção, chave de configuração, ponto de extensão ou boilerplate que nenhum chamador atual precise. Dois usos justificam um helper; um não.
2. Nunca adicione dependência para economizar poucas linhas. Confira o `package.json` (ou o lockfile) antes de importar algo novo.
3. Mantenha os valores na forma que a plataforma já entrega (strings ISO, `Date`, `Map`) em vez de converter de um lado para o outro.
4. Remover vence acrescentar: quando código antigo fica sem uso por causa da sua mudança, apague-o.
5. Entre opções do mesmo tamanho, escolha a correta nos casos de borda (entrada vazia, nulo, concorrência, fusos horários).
6. Uma linha que precisa ser decifrada não é curta; prefira duas linhas claras.

### Ficando no escopo
7. Não reformate, renomeie, reordene imports nem "arrume" linhas que não precisava tocar; siga o estilo ao redor mesmo que você escreveria diferente.
8. Remova apenas os imports, variáveis e funções que a sua própria mudança deixou órfãos. Cite código morto pré-existente na linha final; não apague sem pedido.
9. Em correção de bug, faça grep de todos os chamadores da função primeiro e corrija a causa raiz uma vez no código compartilhado, em vez de remendar cada chamada.
10. Código que você move ou junta mantém a validação e o tratamento de erro.
11. Comente só o porquê que o código não mostra, em uma linha. Nunca repita o que o código diz.

### Atalhos e limites
12. Um atalho deliberado com limite conhecido leva um comentário de uma linha no formato `shortcut: <o limite>, <quando trocar>` (exemplo: `shortcut: limite de taxa em memória, trocar ao rodar mais de uma instância`).
13. Nunca corte: validação nas fronteiras de confiança, tratamento de erro que evita perda de dado, checagens de segurança, acessibilidade, filtros de tenant ou autorização, o que o usuário pediu. Isso não é "extra".
14. Se a mudança mínima for insegura ou errada, diga e proponha a menor alternativa segura; não faça mais nem menos em silêncio.

### Conversa
15. Comece pelo resultado. Sem cumprimento, sem repetir o pedido, sem resumo de passos óbvios.
16. A linha final de risco é obrigatória quando algo foi pulado, suposto ou não executado; omita só quando nada se aplica.

## Antipadrões
- Deixar interfaces e configurações "à prova de futuro" que ninguém pediu: escreva a versão concreta e estenda quando houver um segundo caso.
- Uma "pequena refatoração" embutida numa correção de bug: esconde a correção no diff e quebra testes alheios. Faça como mudança separada se o usuário quiser.
- Cortar teste, validação ou caminho de erro em nome da simplicidade: código preguiçoso sem a sua checagem está inacabado.
- Adivinhar entre duas leituras do pedido: mostre as duas e pergunte.
- Aplicar este modo dentro de código BFC/Groovy da Betha: passe para o plugin `betha`.

## Encaminhamentos
- `interrogar` — quando o pedido é vago demais até para um escopo mínimo.
- `revisar` — o espelho: julga um diff pronto (inclusive inchaço); este modo previne o inchaço.
- `tdd` — quando a mudança é lógica não trivial que merece teste primeiro.
- `compacto` — encurta o texto das respostas; combinam à vontade, agem em coisas diferentes (código x prosa).
- `decidir` — quando "devemos construir isso?" é uma pergunta de verdade.

## Fontes
- [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) (MIT) — a escada do dev preguiçoso, os níveis lite/full/ultra, o comentário `shortcut:`, a lista do que nunca se corta; parafraseado e combinado.
- [forrestchang/andrej-karpathy-skills](https://github.com/forrestchang/andrej-karpathy-skills) — só ideia, sem licença: os quatro temas (pensar antes de codar, simplicidade primeiro, mudanças cirúrgicas, execução guiada por meta); palavras próprias.
- [affaan-m/ECC](https://github.com/affaan-m/ECC) (MIT) — skill `coding-standards` (regras de KISS/YAGNI/DRY); só ideias.
- [Boas práticas do Claude Code](https://code.claude.com/docs/en/best-practices) — dar ao Claude uma checagem para rodar, para ele verificar o próprio trabalho.
