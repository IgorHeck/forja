> Esta é a versão de leitura em português. A skill em si é o arquivo em inglês `skills/testes-carga/SKILL.md`; este arquivo nunca é carregado pelo Claude.

# Testes de Carga e Desempenho

Este departamento responde a uma pergunta com evidências: quanta carga o sistema aguenta cumprindo suas metas de latência e de erro, o que quebra primeiro e quanta folga existe para o próximo degrau de crescimento. Transforma desempenho de opinião em verificações pass/fail que rodam repetidamente.

## Quando usar
- Antes de um lançamento, uma campanha, a entrada de um grande cliente ou um pico sazonal.
- O sistema está lento ou falhando sob carga real e a causa é desconhecida.
- Definir capacidade: quantas instâncias, tamanho do banco, tamanhos de pool.
- Adicionar uma barreira de regressão de desempenho no CI.

**Não é para:** monitoramento de produção e alertas de SLO (`observabilidade`); testes funcionais ou e2e (`qualidade`); desenho de consultas e índices (`modelar-banco`); resposta a incidentes (`incidentes`).

## Modos
- **build** — escreve os scripts de teste, os dados, os limites e o job de CI, executa os testes em ambiente seguro e relata capacidade e gargalos.
- **review** — audita a prática de testes de desempenho e a prontidão do sistema para carga; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de desempenho de um projeto novo; a saída segue o Department Plan do mesmo contrato

Sem modo explícito: sistema existente + "verificar/auditar" é review; descrição de produto + "planejar" é plan; caso contrário, build. Leia o Project Profile primeiro.

## Princípios centrais
1. **Comece por uma meta, não por uma ferramenta.** Sem alvo (usuários, requisições por segundo, p95) um resultado de teste não significa nada.
2. **Modele a taxa de chegada, não só usuários.** O tráfego real chega independentemente de você estar lento; modelos fechados escondem a sobrecarga.
3. **O realismo define a validade.** Mesma arquitetura, volume de dados, índices e caches da produção, ou a resposta é ficção.
4. **Pass/fail vale mais que gráficos.** Limites transformam um teste em uma barreira que roda sem supervisão.
5. **Ache o primeiro gargalo, corrija, teste de novo.** Capacidade é o ponto onde o primeiro recurso satura; o próximo está escondido atrás dele.

## Fluxo de trabalho (build)
1. Leia o Project Profile e as métricas. Estime o tráfego esperado: pico de usuários simultâneos, pico de requisições por segundo, proporção leitura/escrita, crescimento em 12 meses. Resultado: `docs/performance/goals.md` com RPS-alvo e fator de folga.
2. Defina as metas a partir do SLO (ver `observabilidade`) ou proponha-as: latência p95 e p99 por endpoint crítico, taxa máxima de erro, vazão. Resultado: tabela de limites.
3. Escolha a ferramenta (Regras, Ferramentas) e o ambiente (Regras, Ambiente). Resultado: decisão registrada; ambiente aprovado.
4. Construa cenários realistas a partir das jornadas reais dos usuários e da mistura de tráfego de produção; prepare os dados. Resultado: scripts em `perf/` e um procedimento de carga de dados.
5. Execute um teste smoke (1-5 usuários virtuais, 1 minuto) para validar o script. Resultado: zero erros de script.
6. Execute um teste de carga média no pico esperado por 10-30 minutos, depois stress, spike e (antes do lançamento) soak. Resultado: uma tabela de resultados por execução, salva.
7. Observe o sistema durante a execução: métricas da aplicação, banco, pool, CPU, memória, profundidade de filas. Resultado: o primeiro recurso saturado é nomeado.
8. Corrija o maior gargalo, repita o mesmo teste, compare. Resultado: números de antes e depois.
9. Calcule capacidade e folga; escreva os achados. Resultado: declaração de capacidade ("N RPS com p95 < X ms neste tamanho; primeiro gargalo: Y; escalar por Z").
10. Adicione um teste de carga smoke com limites no CI e agende os testes mais pesados. Resultado: job de pipeline que falha quando os limites falham.

## Regras

### Metas e capacidade
1. Derive as metas de números: pico esperado de usuários simultâneos (ou sessões) vezes requisições por usuário por minuto dá requisições por segundo; multiplique por 2-3 como folga para a meta "tem que aguentar". Se não houver dados, assuma um número explícito e escreva-o.
2. Expresse as metas por classe de endpoint, não um número global: por exemplo leituras p95 < 300 ms, escritas p95 < 800 ms, taxa de erro abaixo de 1%. Use p95 e p99; nunca julgue pela média.
3. Use a lei de Little para conferir a sanidade: requisições simultâneas em andamento são aproximadamente a taxa de chegada vezes o tempo médio de resposta; use isso para dimensionar pools e instâncias.
4. Planejamento de capacidade: ache a carga em que os limites quebram, adote uma carga confortavelmente abaixo dela (mire no máximo 60-70% do ponto de ruptura em regime estável), e anote o próximo degrau de escala (instâncias, tamanho do banco, réplica de leitura) e quando o crescimento o alcançará.
5. Repita os testes de capacidade após grandes releases, mudanças de esquema e de infraestrutura, e antes de picos conhecidos; registre os resultados no repositório.

### Tipos de teste
6. Use estes tipos e mantenha formas simples (subida, platô, descida): smoke (carga mínima, segundos a minutos, valida o script e a saúde básica), carga média (pico normal esperado, 5-60 minutos), stress (acima do esperado, 5-60 minutos, mostra degradação e recuperação), spike (salto súbito enorme por poucos minutos), soak (carga média por horas, encontra vazamentos e esgotamento de pool e disco), breakpoint (subir até falhar, rodar raramente).
7. Não use padrões de carga em montanha-russa: desperdiçam recursos e dificultam isolar causas.
8. Teste também a recuperação: após um stress ou spike, verifique que latência e erros voltam ao normal sem reinício.

### Ferramentas
9. Use k6 como padrão (scripts JavaScript/TypeScript, combina com a stack da equipe, limites, amigável ao CI, integração com Grafana). Use Artillery quando cenários em YAML ou fluxos de navegador com Playwright servirem à equipe; use Locust quando a lógica do cenário for mais fácil em Python. As três podem terminar o processo com código diferente de zero quando os limites falham.
10. Uma instância do k6 costuma atender dezenas de milhares de VUs; aumente os limites de conexões e arquivos do SO, mantenha a CPU do gerador abaixo de cerca de 80% e a memória abaixo de 90%, e nunca rode o gerador na máquina sob teste. Distinga erros causados pelo gerador (too many open files) dos do sistema.
11. Use um modelo aberto (executores de taxa de chegada no k6: `constant-arrival-rate`, `ramping-arrival-rate`) quando o objetivo é uma taxa de requisições, porque a carga em modelo fechado cai quando o sistema desacelera e esconde o problema (coordinated omission). Use laços por VU para perguntas do tipo "N usuários, cada um fazendo suas coisas".
12. Mantenha os scripts no repositório, parametrizados por variáveis de ambiente (URL base, credenciais, duração) e revisados como código.

### Ambiente e segurança
13. Teste em um ambiente semelhante à produção (mesmos tipos de instância ou um fator de escala documentado, mesmo motor e versão de banco, volume representativo de dados, mesmo comportamento de caches e CDN). Documente as diferenças e escale os resultados de acordo.
14. Nunca rode testes de stress, spike ou soak contra a produção sem aprovação explícita por escrito do responsável: mostre o plano (o quê, quando, nível de carga, chave de parada, quem está observando) e obtenha confirmação. Checagens sintéticas smoke leves com carga mínima são os únicos testes em produção que dispensam aprovação especial, e não podem gravar dados reais.
15. Nunca aponte um teste de carga para serviços de terceiros (gateways de pagamento, SMS, e-mail, APIs governamentais, Betha ou outros fornecedores); use stubs ou mocks, ou o sandbox deles com permissão do fornecedor. Um teste equivocado pode enviar mensagens reais ou parecer um DDoS.
16. Use apenas dados sintéticos ou anonimizados; nunca copie dados pessoais de produção (pacientes, CPF) para um ambiente de teste. Marque tenants/usuários de teste para poderem ser filtrados.
17. Defina uma condição de parada e uma chave de emergência antes de começar: aborte quando a taxa de erro ou a latência passar de um limite rígido (`abortOnFail` do k6), e avise quem está de plantão.
18. Isole os dados de teste entre execuções: redefina ou recrie o conjunto de dados para que execuções repetidas sejam comparáveis e o volume de dados não derive.

### Cenários e dados
19. Construa cenários a partir do tráfego de produção: pegue a mistura real de endpoints dos logs de acesso ou métricas (por exemplo 70% leituras, 20% buscas, 10% escritas), o tempo de reflexão entre ações e o fluxo de login/sessão.
20. Use dados parametrizados: muitos usuários, tenants e registros diferentes, para que caches e índices se comportem como na realidade. Bater sempre no mesmo registro dá um resultado fantasioso.
21. Inclua as requisições pesadas que existem de verdade: relatórios, exportações, uploads de arquivos, busca e jobs em segundo plano rodando ao mesmo tempo que o tráfego de usuários.
22. Trate a autenticação de forma realista: obtenha tokens no setup, reutilize-os com expiração realista, evite logar a cada iteração a menos que o login seja o objeto do teste.
23. Escreva checks que toleram falha (proteja contra corpo ausente) para que um sistema sobrecarregado não quebre o script; decida de antemão qual taxa de erro é aceitável.
24. Marque as requisições por nome de endpoint para que limites e resultados sejam por endpoint e a cardinalidade de URLs fique pequena.

### Limites e barreiras
25. Defina limites como pass/fail em código. Exemplo no k6: `http_req_failed: ['rate<0.01']`, `http_req_duration: ['p(95)<500','p(99)<1500']`, limites por tag para endpoints críticos; plugin `ensure` do Artillery com `http.response_time.p95` e `p99`; código de saída do Locust definido no listener `quitting`.
26. Use `abortOnFail` (com um `delayAbortEval` curto) apenas para limites de segurança, pois consome recursos e distorce comparações.
27. Rode cada teste de barreira pelo menos duas vezes antes de confiar em uma falha; trate barreiras iniciais do CI como avisos, ajuste-as e só depois imponha.
28. Compare com a linha de base da execução anterior e falhe numa regressão acima de um percentual (por exemplo p95 pior em 20%), não apenas contra limites absolutos.

### Achando o gargalo
29. Use o método USE (utilização, saturação, erros) em cada recurso durante o teste: CPU, memória, rede, I/O de disco, conexões de banco, fila do pool, threads de trabalho, profundidade de filas; o primeiro saturado é o gargalo.
30. Olhe o banco primeiro: consultas lentas (`pg_stat_statements`), índices ausentes (varreduras sequenciais em tabelas grandes), esperas por lock e o número de consultas por requisição.
31. Detecte consultas N+1: conte consultas por requisição nos traces ou nos logs do ORM; uma requisição que executa uma consulta por linha de uma lista é o alvo clássico de correção (eager loading, um join ou batching, por exemplo `include` do Prisma ou `findMany` com `in`).
32. Verifique os pools de conexão: o tamanho do pool da aplicação vezes o número de instâncias deve ficar abaixo do `max_connections` do banco, com folga para migrações e administração; use um pooler (PgBouncer, proxy gerenciado) para muitas conexões curtas; observe o tempo de espera no pool; defina timeouts de pool para que a sobrecarga falhe rápido em vez de travar.
33. Verifique trabalho sem limite: paginação ausente, payloads grandes, tarefas pesadas síncronas (relatórios, PDFs, e-mails) que pertencem a uma fila em segundo plano e falta de cache para leituras caras.
34. Verifique limites de dependências externas: rate limits e timeouts de APIs de terceiros, tempestades de retry (retries multiplicam a carga) e ausência de circuit breakers.
35. Use traces e profiles (ver `observabilidade`) para localizar o tempo dentro da requisição; corrija uma coisa por vez e teste de novo.

### CI
36. Rode um teste de carga smoke em todo pull request ou deploy para staging: 1-5 VUs por 30-60 segundos nos endpoints críticos, com limites de taxa de erro e um p95 generoso, para pegar scripts quebrados e regressões grosseiras em minutos.
37. Mantenha testes longos de carga, stress e soak fora do pipeline por commit; agende-os à noite ou semanalmente contra um ambiente dedicado, ou rode-os antes de cada release.
38. Publique os resultados (resumo, tendência, link para dashboards) como artefato do CI; guarde o histórico para linhas de base.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Existem metas escritas de desempenho (RPS, p95/p99, taxa de erro) | `docs/performance/` ou perguntar | high |
| 2 | As metas derivam do tráfego esperado com folga | Ler o documento | medium |
| 3 | Scripts de teste de carga existem no repositório | `perf/`, `k6/`, `artillery/`, `locustfile.py` | high antes de um lançamento, medium nos demais casos |
| 4 | Cenários espelham a mistura real de tráfego e o tempo de reflexão | Comparar o script com a distribuição dos logs de acesso | medium |
| 5 | Dados de teste são variados, sintéticos e reinicializáveis | Ler scripts de carga de dados | medium |
| 6 | Sem dados pessoais de produção no ambiente de teste | Inspecionar a origem dos dados | critical |
| 7 | O ambiente de teste é semelhante à produção e as diferenças estão documentadas | Comparar configs | high |
| 8 | Testes nunca miram a produção sem aprovação registrada | URLs base dos scripts, config do CI | critical |
| 9 | Testes nunca chamam serviços reais de terceiros | grep de hostnames, stubs | high |
| 10 | Limites de pass/fail estão em código (p95/p99, taxa de erro) | Opções do script | high |
| 11 | Modelo aberto (taxa de chegada) é usado quando o objetivo é uma taxa | Config do executor | medium |
| 12 | Smoke, carga, stress, spike e soak rodaram ao menos uma vez antes do lançamento | Histórico de resultados | high |
| 13 | Há condição de parada / chave de emergência definida | Opções do script, runbook | medium |
| 14 | Um teste de carga smoke roda no CI | Arquivo de workflow do CI | medium |
| 15 | Testes mais pesados são agendados e os resultados guardados | Agendador, artefatos | low |
| 16 | O primeiro gargalo foi identificado e documentado | Relatório de resultados | high |
| 17 | N+1 verificado em endpoints de listagem | Traces/logs do ORM | high |
| 18 | Tamanho do pool x instâncias está abaixo do `max_connections` do banco | Config da app, ajustes do banco | high |
| 19 | Trabalho pesado (relatórios, PDFs, e-mails) roda em jobs em segundo plano | Revisão de código | medium |
| 20 | Existe declaração de capacidade com o próximo degrau de escala | Docs | medium |
| 21 | Testes são repetidos após mudanças grandes | Datas dos resultados vs histórico de releases | low |
| 22 | O gerador não está saturado e roda fora do host-alvo | Métricas do gerador | medium |

## Plano: o que este departamento entrega
- **foundation:** estimativa de tráfego e metas; tabela de limites; um script smoke em k6 para os endpoints críticos; decisão sobre o ambiente de teste.
- **mvp:** testes de carga e stress com dados realistas; relatório de gargalos e correções; teste de carga smoke no CI; declaração de capacidade.
- **growth:** testes de carga agendados (noturnos/semanais), soak antes de grandes eventos, linhas de base de regressão, testes de vizinho barulhento por tenant, previsão de capacidade ligada ao crescimento do negócio.

Decisões que o usuário costuma tomar: pico-alvo de usuários e horizonte de crescimento; p95/p99 aceitáveis por endpoint; orçamento para um ambiente semelhante à produção (cópia reduzida vs menor com fator de escala); ferramenta (recomenda-se k6); quem aprova testes em produção.

Dependências: `observabilidade` (metas de SLO, dashboards, traces), `modelar-banco` (índices, consultas), skills de `backend` (N+1, paginação, jobs), `devops`/CI (pipeline, ambientes), `seguranca-conformidade` (dados de teste sem dados pessoais).

## Anti-padrões
- Testar primeiro a produção "para ser realista": risco de uma queda real. Use um staging semelhante à produção e obtenha aprovação para qualquer teste em produção.
- Latência média como critério de aprovação: esconde a cauda. Use p95/p99.
- Uma URL acessada repetidamente por um usuário: caches fazem parecer rápido. Parametrize os dados.
- Ajustar pools ou instâncias antes de achar o gargalo: corrija o que satura primeiro.
- Testes em modelo fechado para uma meta de taxa: a carga cai quando o sistema desacelera. Use executores de taxa de chegada.
- Gerador de carga no notebook via Wi-Fi: os resultados medem o notebook. Use um runner estável perto do alvo.
- Rodar o teste pesado em todo commit: pipelines longos são ignorados. Smoke no CI, pesados agendados.
- Testar contra APIs de terceiros: custo real e risco de abuso. Use stubs.

## Handoffs
- `observabilidade`: SLOs viram limites; dashboards e traces localizam o gargalo.
- `modelar-banco`: índices ausentes, consultas lentas, particionamento.
- `incidentes`: um teste que causa uma queda é um incidente; valem as regras de chave de emergência e de notificação.
- `backup-recuperacao`: testes de restauração podem reutilizar o ambiente de staging.
- Veja `references/k6-starter.md` (abaixo) para um script k6, um job de CI e a tabela de resultados.

## Fontes
- [Grafana k6, Test types](https://grafana.com/docs/k6/latest/testing-guides/test-types/) — smoke, carga média, stress, soak, spike, breakpoint; formas simples.
- [Grafana k6, Thresholds](https://grafana.com/docs/k6/latest/using-k6/thresholds/) — sintaxe de pass/fail, `abortOnFail`, limites por tag, código de saída.
- [Grafana k6, Open and closed models](https://grafana.com/docs/k6/latest/using-k6/scenarios/concepts/open-vs-closed/) — executores de taxa de chegada e coordinated omission.
- [Grafana k6, Automated performance testing](https://grafana.com/docs/k6/latest/testing-guides/automated-performance-testing/) — smoke no CI, agendamento, evitar flakiness, testes em produção com cautela.
- [Grafana k6, Running large tests](https://grafana.com/docs/k6/latest/testing-guides/running-large-tests/) — dimensionamento do gerador, limites do SO, erros do gerador vs do sistema.
- [Artillery, ensure plugin](https://www.artillery.io/docs/reference/extensions/ensure) — limites p95/p99, saída diferente de zero em falha.
- [Locust, Running without the web UI](https://docs.locust.io/en/stable/running-without-web-ui.html) — flags headless, códigos de saída, falhar por estatísticas, exemplo de CI.
- [Brendan Gregg, The USE Method](https://www.brendangregg.com/usemethod.html) — achar gargalos de recursos.
- [Google SRE Book, Monitoring Distributed Systems](https://sre.google/sre-book/monitoring-distributed-systems/) — latência, saturação e raciocínio por percentis.

---

# Referência: k6 inicial (`references/k6-starter.md`)

Leia ao escrever o primeiro script, o job de CI ou o registro de resultados.

## Script (modelo aberto, limites)
```js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  scenarios: {
    average_load: {
      executor: 'ramping-arrival-rate',
      startRate: 1, timeUnit: '1s', preAllocatedVUs: 50, maxVUs: 500,
      stages: [
        { target: 50, duration: '2m' },   // sobe até 50 req/s
        { target: 50, duration: '15m' },  // mantém
        { target: 0,  duration: '1m' },   // desce
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<500', 'p(99)<1500'],
    'http_req_duration{endpoint:list_appointments}': ['p(95)<400'],
  },
};

const BASE = __ENV.BASE_URL;  // nunca fixe no código; somente staging

export default function () {
  const res = http.get(`${BASE}/api/appointments?page=1`, { tags: { endpoint: 'list_appointments' } });
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(1);
}
```
Execução: `k6 run -e BASE_URL=https://staging.example.com perf/average-load.js` (o código de saída é diferente de zero quando um limite falha).

## Job de smoke no CI (GitHub Actions)
```yaml
perf-smoke:
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4
    - uses: grafana/setup-k6-action@v1
    - run: k6 run -e BASE_URL=${{ vars.STAGING_URL }} perf/smoke.js
```
smoke.js: `vus: 3, duration: '30s'`, limites `http_req_failed rate<0.01` e `p(95)<1000`.

## Registro de resultados
| Data | Teste | Ambiente (tamanho) | Carga (RPS/VUs) | p95 | p99 | Erro % | Primeiro gargalo | Ação |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

## Checklist de gargalos
CPU, memória, conexões de banco e espera no pool, consultas lentas, consultas por requisição (N+1), locks, profundidade de filas, latência de terceiros, saturação do gerador.
