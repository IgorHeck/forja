> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/diagnosticar/SKILL.md`; este texto nunca é carregado pelo Claude.

# Diagnosticar

Uma disciplina de depuração. O resultado garantido: o bug é explicado por uma causa raiz comprovada, corrigido uma vez e travado por um teste que falha sem a correção.

## Quando usar
- Um teste, build ou comando falha e a causa não é óbvia.
- O comportamento difere da especificação, "funcionava ontem", teste instável (flaky), erro intermitente em produção.
- Uma página, endpoint ou consulta ficou lenta (use o ramo de performance e passe para `performance`).
- Uma correção anterior não funcionou.

**Não serve para:** revisar um diff (`revisar`); afirmar que o trabalho está completo (`verificar`); otimização planejada sem regressão (`performance`); vulnerabilidades de segurança (`seguranca`). Não mexa em código Betha/BFC: o plugin `betha` separado cuida disso.

## Princípios centrais
1. O ciclo de feedback é a habilidade. Com um sinal rápido e determinístico que fica vermelho exatamente neste bug, todo o resto é mecânico; sem ele, olhar para o código é chute.
2. Nenhuma correção sem causa raiz. Uma correção que não explica nada esconde o bug e o muda de lugar.
3. Hipóteses são previsões. "Se X é a causa, mudar Y fará o problema sumir" pode ser refutado; "talvez o cache" não.
4. Uma variável por vez, e desfaça o que não confirmou a hipótese.
5. Três correções que falharam significam que o desenho está errado, não a hipótese.

## Fluxo de trabalho
1. **Preservar evidências.** Pare de adicionar funcionalidades. Salve o texto exato do erro, stack trace, entrada, versões e o que mudou recentemente (`git log -5`, `git diff`, mudanças no lockfile). Oculte segredos (`<REDACTED>`) antes de mostrar qualquer coisa.
2. **Montar o ciclo** (o trabalho principal). Um comando que você já executou e que: fica vermelho no sintoma exato do usuário, dá o mesmo veredito a cada execução, termina em segundos e roda sem supervisão. Opções, por ordem de preferência: teste que falha na costura (seam) mais próxima; script HTTP (`curl`) contra o servidor de desenvolvimento; execução de CLI com fixture e diff contra uma saída conhecida como boa; script de navegador headless (Playwright); replay de uma requisição ou payload capturado; harness descartável em torno de uma função; ciclo de propriedade ou fuzz para "às vezes errado"; `git bisect run` quando quebrou entre dois estados conhecidos; execução diferencial antigo-vs-novo. Um humano clicando é o último recurso.
3. **Reproduzir e conferir que é o bug certo.** O ciclo deve mostrar a falha que o usuário descreveu, não uma vizinha. Capture o sintoma exato para comparar depois.
4. **Minimizar.** Remova entradas, configuração, dados e passos um de cada vez, executando de novo após cada corte. Pare quando todo elemento restante for essencial. O resultado vira o teste de regressão.
5. **Levantar hipóteses.** Escreva de 3 a 5 hipóteses ranqueadas e refutáveis, com suas previsões. Mostre a lista ao usuário antes de testar; ele muitas vezes sabe o que mudou ou o que já foi descartado. Não bloqueie se ele estiver ausente.
6. **Instrumentar.** Uma sonda por previsão. Prefira depurador ou REPL; senão, logs direcionados nas fronteiras que separam as hipóteses (o que entra e sai de cada camada: UI, API, serviço, banco). Marque todo log temporário (`[DEBUG-a4f2]`) para que a limpeza seja um único grep.
7. **Corrigir a causa raiz.** Escreva primeiro o teste que falha quando existir uma costura correta, veja-o falhar, aplique uma mudança, veja-o passar, execute de novo o ciclo original no cenário não minimizado.
8. **Limpar.** Remova os logs marcados e os harnesses descartáveis, depois passe o resultado para `verificar`. Registre a hipótese confirmada na mensagem de commit para que a próxima pessoa aprenda.

## Regras

### Ciclo e evidências
1. Nunca crie uma teoria lendo código antes de existir um comando capaz de ficar vermelho. Se não conseguir montá-lo, diga, liste o que tentou e peça: acesso ao ambiente, um artefato com dados ocultados (HAR, log, dump) ou permissão para instrumentação temporária em produção.
2. Em bugs não determinísticos, busque uma taxa de reprodução maior, não uma repro limpa: repita o gatilho 100 vezes, adicione concorrência ou carga, estreite janelas de tempo, injete sleeps, fixe o tempo e as sementes de aleatoriedade. Um flake de 50% é depurável; 1% não é.
3. Leia mensagens de erro e stack traces por inteiro (arquivo, linha, código, "caused by"). A resposta muitas vezes está no primeiro erro, não no último.
4. Verifique primeiro as mudanças recentes: atualização de dependências, configuração, variáveis de ambiente, migrações, diferenças de dados entre ambientes.
5. Para regressões entre estados conhecidos use `git bisect start`, `git bisect bad`, `git bisect good <sha>` e `git bisect run <comando do ciclo>`.
6. Quando o caminho que falha atravessa camadas (navegador → API → serviço → banco), registre uma vez o que entra e sai de cada fronteira, ache a primeira camada em que o dado já está errado e investigue só ela. Rastreie o valor ruim de volta até a origem e corrija lá.
7. Compare com um caminho de código parecido que funciona; liste toda diferença, por menor que seja, antes de supor que uma não importa.

### Hipóteses e mudanças
8. Mude uma variável por execução. Se uma mudança não confirmou a hipótese, reverta antes da próxima tentativa; nunca empilhe mudanças especulativas.
9. Diga "não entendo X" quando for verdade, e pesquise ou pergunte. Não finja.
10. Palavras como "provavelmente", "deveria", "vou só tentar" sinalizam falta de hipótese: volte ao passo 5.
11. Depois de três correções que falharam, pare, liste o que cada correção revelou (estado compartilhado, acoplamento, novos sintomas em outros lugares) e converse sobre o desenho com o usuário antes de uma quarta tentativa.

### Correção e teste de regressão
12. O teste de regressão deve exercitar o padrão real do bug no ponto de chamada real. Se a única costura disponível for rasa demais para reproduzi-lo, registre isso como achado (a arquitetura impede travar este bug) em vez de adicionar um teste que dá falsa confiança.
13. Prove que o teste está vermelho pelo motivo certo: se você forçou a falha editando código ou fixture, compare com a cópia original. Depois, verde após a correção.
14. Nada de mudanças "já que estou aqui" nem refatorações junto da correção; liste-as à parte.
15. Corrija na origem, não com um null-check, retry, `try/catch` ou `sleep` no sintoma, a menos que a origem esteja fora do seu controle (serviço de terceiros); nesse caso documente o porquê.

### Ramo de performance
16. Para "ficou lento", logs enganam. Meça uma linha de base primeiro (`performance.now()`, um profiler, plano de consulta com `EXPLAIN (ANALYZE, BUFFERS)`, a cascata de Rede), faça bisseção, depois corrija. Passe a otimização em si para `performance`.

### Segurança
17. Nunca depure contra dados ou serviços de produção com permissão de escrita sem a confirmação explícita do usuário sobre o comando exato; prefira uma cópia, um ambiente de homologação ou credenciais somente leitura.
18. Nunca cole segredos, tokens, cookies ou dados pessoais (inclusive dados de pacientes) em logs, commits ou no chat; cite só as linhas que carregam o sinal.

## Anti-padrões
- Ler código por uma hora sem poder executá-lo; monte o ciclo primeiro.
- "Corrigir" adicionando retry, atraso ou um try/catch que engole o erro; descubra por que falha.
- Mudar três coisas e executar de novo; você não sabe qual importou.
- Declarar vitória porque o teste passou uma vez; bug instável exige o ciclo rodado muitas vezes.
- Um teste de regressão que passa antes da correção; não prova nada.
- Deixar lixo de `console.log`; marque e remova.

## Handoffs
- Para `tdd`: a repro minimizada como teste que falha, e o ciclo da correção.
- Para `verificar`: depois da correção, rode todos os portões antes de dizer que está corrigido.
- Para `revisar`: revisão do diff da correção.
- Para `performance`: quando a causa raiz é um gargalo medido que precisa de otimização.
- Para `desembaracar`: quando três correções falharam porque o código está emaranhado demais para raciocinar.
- De `testar-webapp`: falhas de navegador que precisam de diagnóstico.

## Fontes
- [Superpowers: systematic-debugging](https://github.com/obra/superpowers) (MIT; clone local novos/obra_superpowers) — causa raiz primeiro, uma hipótese por vez, regra das três falhas; parafraseado.
- [mattpocock/skills: diagnosing-bugs](https://github.com/mattpocock/skills) (MIT; clone local novos/mattpocock_skills) — ciclo de feedback primeiro, minimizar, hipóteses ranqueadas e refutáveis, logs de debug marcados; parafraseado.
- [addyosmani/agent-skills: debugging-and-error-recovery](https://github.com/addyosmani/agent-skills) (MIT; clone local) — parar a linha, localizar por camada, bisseção.
- [Documentação do git-bisect](https://git-scm.com/docs/git-bisect) — automação com `git bisect run` (recurso padrão do Git; página não buscada novamente nesta sessão, questão em aberto: conferir as opções na página).
- [Docs do PostgreSQL: EXPLAIN](https://www.postgresql.org/docs/current/sql-explain.html) — ANALYZE e BUFFERS para o ramo de performance; ANALYZE executa o comando.
