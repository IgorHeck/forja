> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/performance/SKILL.md`; este texto nunca é carregado pelo Claude.

# Performance

Este departamento é dono da velocidade que usuários e servidores sentem: tempo de carregamento de página e de interação, latência de API, custo de consultas ao banco e peso do bundle. O resultado garantido: toda otimização é sustentada por um número de antes e depois, ataca apenas o gargalo medido e é revertida se não compensar a complexidade.

## Quando usar
- Uma página, endpoint, relatório ou job está lento, ou os Core Web Vitals estão ruins.
- Uma funcionalidade nova vai lidar com listas grandes, uploads ou muitos tenants e precisa de um orçamento de performance.
- Uma consulta aparece nos logs lentos ou em `pg_stat_statements`.
- O bundle cresceu, ou suspeita-se que uma mudança causou uma regressão.

**Não serve para:** bugs funcionais (`diagnosticar`); gerar carga e achar o ponto de ruptura (`testes-carga`); desenho de cache, invalidação e regras de CDN (`cache`, para onde esta skill aponta); custo de infraestrutura (`custos-cloud`); desenho de índices para um schema novo (`modelar-banco`).

## Modos
- **build** — mede, acha o gargalo, corrige uma coisa, mede de novo e deixa um registro das tentativas
- **review** — audita riscos de performance em um sistema existente; a saída segue o Relatório de Revisão em `../diretor/references/contract.md`
- **plan** — como chefe de performance de um projeto novo; a saída segue o Plano do Departamento no mesmo contrato

## Princípios centrais
1. Meça antes e depois. Sem número, sem otimização, e sem afirmação de melhora.
2. Corrija o gargalo medido e nada além; otimização "só por garantia" adiciona complexidade que nunca se paga.
3. Dados de campo decidem a experiência do usuário; dados de laboratório a explicam. Use os dois.
4. Uma mudança por vez, comparada ao ruído entre execuções. Neutro ou pior significa reverter.
5. A correção vem antes da métrica: uma otimização que elimina trabalho necessário é uma regressão.
6. Proteja o que você corrigiu com um orçamento ou alerta para que continue corrigido.

## Fluxo de trabalho (build)
1. **Definir o sintoma e a métrica.** O que está lento, para quem, quão lento, e a meta (por exemplo "lista de consultas p95 abaixo de 300 ms", "LCP no p75 abaixo de 2,5 s"). Leia o Perfil do Projeto para stack e tráfego.
2. **Linha de base.** Meça com a ferramenta certa para a camada (veja as Regras). Mesmo comando, mesmo tamanho de dados, mesmas condições a cada vez; anote o ambiente. Salve os números.
3. **Localizar o gargalo** com a árvore de sintomas: primeiro carregamento (tempo do servidor, bundle, bloqueio de renderização, imagens), interação (tarefas longas na thread principal, re-renderizações), após navegação (cascatas, tempo de API), backend (consultas, pool, chamadas externas), tudo lento ao mesmo tempo (pool de conexões, CPU, memória, contenção de locks).
4. **Levantar a hipótese e corrigir uma coisa.** Escreva o efeito esperado antes de mudar o código.
5. **Medir de novo do mesmo jeito.** Repita o suficiente para ver o ruído. Decida: acima do limite e testes verdes, manter; dentro do ruído, pior, ou um teste ficou vermelho, reverter.
6. **Registrar a tentativa** em um registro (ideia, linha de base até resultado, veredito, por quê) na descrição do PR ou em um `PERF.md`, incluindo as ideias revertidas.
7. **Proteger:** um orçamento de performance no CI, um alerta de tempo de consulta ou monitoramento RUM para a métrica; depois passe para `verificar` e commite com os números na mensagem.

## Regras

### Medição
1. Os limites "bom" dos Core Web Vitals são medidos no percentil 75 dos carregamentos de página, separados por mobile e desktop: LCP no máximo 2,5 s, INP no máximo 200 ms, CLS no máximo 0,1; uma página só passa se os três passarem.
2. Use dados de campo (usuários reais: a biblioteca `web-vitals`, um serviço de RUM, Chrome UX Report via PageSpeed Insights) para saber se há problema, e ferramentas de laboratório (Lighthouse, aba Performance do DevTools) para explicá-lo. Ferramentas de laboratório não medem INP; o Total Blocking Time é o substituto de laboratório.
3. Divida o LCP em suas quatro partes antes de mudar qualquer coisa: tempo até o primeiro byte (cerca de 40% de um LCP saudável), atraso de carregamento do recurso (abaixo de 10%), duração do carregamento do recurso (cerca de 40%) e atraso de renderização do elemento (abaixo de 10%); a maior parte é onde trabalhar.
4. Para o INP, divida uma interação em atraso de entrada (tarefas longas bloqueando a thread principal), tempo de processamento (callbacks de evento) e atraso de apresentação (renderização após o callback), e reproduza durante o carregamento da página, quando a thread principal está mais ocupada.
5. Meça backends com percentis de tempo de requisição (p50, p95, p99), não médias; registre a duração das consultas em desenvolvimento (`new PrismaClient({ log: [{ emit: "event", level: "query" }] })` e `prisma.$on("query", e => e.duration)`).
6. Ache as consultas caras em produção com `pg_stat_statements`: carregue-o por `shared_preload_libraries` (exige reinício), `CREATE EXTENSION pg_stat_statements;`, depois ordene por `total_exec_time` para ver o custo real (chamadas vezes tempo médio), não só a chamada individual mais lenta.
7. Compare igual com igual: cache quente versus frio, mesmo tamanho de dados, mesma rede; faça várias execuções e julgue a mudança contra a variância.

### Banco de dados
8. Leia um plano com `EXPLAIN (ANALYZE, BUFFERS) <consulta>`. `ANALYZE` realmente executa o comando, então para `INSERT`, `UPDATE` ou `DELETE` rode dentro de `BEGIN; ... ROLLBACK;`, e nunca em produção sem a confirmação explícita do usuário sobre o comando exato.
9. Confira linhas estimadas versus reais por nó: uma grande diferença significa estatísticas desatualizadas, então rode `ANALYZE <tabela>` antes de adicionar um índice. Procure `Seq Scan` em tabelas grandes onde existe um filtro seletivo, nós `Sort` acima de scans, nested loops com `loops=` alto e `Buffers: shared read` alto.
10. Indexe para o formato da consulta: colunas de igualdade primeiro, depois a coluna de intervalo ou ordenação; índices parciais para subconjuntos quentes; um índice de expressão quando a consulta aplica uma função (`lower(email)`); trigram ou busca textual para curingas à esquerda (`busca`). Cada índice taxa toda escrita, então adicione um só quando o plano mostrar a necessidade e rode o plano de novo: um índice que não mudou o plano é revertido.
11. Corrija N+1 (uma consulta por linha) carregando a relação junto: no Prisma, `include`, `relationLoadStrategy: "join"` (só quando o `where` usa igualdade escalar simples) ou um filtro `in` com uma consulta extra; nunca consulte dentro de um loop. O Prisma agrupa chamadas `findUnique` feitas no mesmo tick, mas não `findMany`.
12. Pagine todo endpoint de lista com limite e ordem estável; prefira paginação por chave (cursor) a `OFFSET` grande em tabelas grandes.
13. Selecione só as colunas necessárias; evite carregar colunas `text` ou `jsonb` grandes em visões de lista.
14. Esgotamento do pool de conexões aparece como todos os endpoints lentos ao mesmo tempo com o banco quase ocioso: um pool por processo, `instâncias vezes max` abaixo do limite de conexões do banco; atrás de serverless ou autoscaling use um pooler (PgBouncer) em vez de aumentar `max`.
15. Tire o trabalho lento da requisição (`jobs-filas`): e-mail, PDF, importações, relatórios.

### Rede e servidor
16. Remova cascatas de requisições: inicie requisições independentes juntas (`Promise.all`), inicie promessas cedo e aguarde tarde, faça streaming com limites de Suspense; `await` sequencial de chamadas independentes é o desperdício mais comum no servidor.
17. Faça cache apenas do que é caro e lido muito mais do que muda; toda entrada que altera a resposta (tenant, usuário, idioma, permissões) pertence à chave; defina uma regra de invalidação e uma janela de defasagem; nunca faça cache do que precisa estar atualizado (saldos, permissões). Os detalhes de desenho pertencem a `cache`.

### Frontend e bundle
18. Nunca use lazy-load na imagem do LCP: dê a ela `fetchpriority="high"` (em no máximo uma ou duas imagens), declare `width` e `height` em toda imagem (CLS) e use `loading="lazy"` só abaixo da dobra; sirva formatos modernos e `srcset` responsivo.
19. Meça o bundle antes de mudar imports. No Next.js 16.1 e posteriores use `next analyze` (`--output` grava um snapshot em `.next/diagnostics/analyze` para comparar antes e depois); em configurações mais antigas use `@next/bundle-analyzer` com `ANALYZE=true`.
20. Correções típicas em ordem de retorno: dividir por rota e fazer lazy-load de funcionalidades pesadas e raras; manter bibliotecas só de renderização (realce de sintaxe, markdown, gráficos sem interação) em Server Components; usar `optimizePackageImports` para pacotes com centenas de exports; remover dependências não usadas.
21. Reduza o INP quebrando tarefas longas (ceda a thread principal), fazendo menos trabalho nos handlers de evento, mantendo o DOM pequeno e virtualizando listas longas; use workers para computação pesada.
22. Re-renderizações: eleve objetos e funções constantes, mantenha o estado perto de onde é usado e adicione `memo`/`useMemo` só para trabalho que o React Profiler mostra ser caro.

### Orçamentos e decisões
23. Orçamentos iniciais sugeridos, a ajustar com o usuário: JavaScript inicial abaixo de 200 KB gzip, p95 de API abaixo de 200-300 ms para leituras comuns, Lighthouse performance 90 ou mais nas páginas-chave; imponha no CI onde o ruído permitir (repita execuções e compare medianas).
24. Mantenha a mudança só quando passar do limite, os testes continuarem verdes e a métrica se mover além do ruído; senão reverta, mesmo que o código já esteja escrito.

### Segurança
25. Nunca rode carga, `EXPLAIN ANALYZE` de escritas ou experimentos contra produção ou dados reais de pacientes sem o usuário confirmar a ação exata; use homologação ou uma cópia restaurada. Adicionar um índice em uma tabela grande de produção exige `CREATE INDEX CONCURRENTLY` e um plano de migração (`migracoes-banco`).

## Registro de tentativas (modelo)
| Ideia | Linha de base até resultado | Veredito | Por quê |
| --- | --- | --- | --- |
| Índice em `appointments (clinic_id, starts_at)` | consulta da lista 840 ms para 12 ms (`EXPLAIN ANALYZE`, 200 mil linhas) | mantido | Seq Scan virou Index Scan |
| `useMemo` no componente da linha | INP 240 ms para 235 ms | revertido | dentro do ruído (cerca de 15 ms) |
| Preconnect na origem da API | LCP 2,8 s para 2,8 s | revertido | já é a mesma origem |

Leia o registro antes de propor um experimento para não repetir uma ideia descartada. Os números acima ilustram o formato, não são medições.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Existem metas de performance para páginas e endpoints-chave | Procurar em docs, README, orçamentos de CI | medium |
| 2 | Dados de campo (RUM ou CrUX) são coletados para LCP, INP e CLS | Buscar `web-vitals`, analytics, relatório do PageSpeed | medium |
| 3 | Sem N+1 em handlers de lista e detalhe | Ler loops com chamadas ao ORM; ligar o log de consultas e contar consultas por requisição | high |
| 4 | Todos os endpoints de lista paginam com tamanho de página limitado | Ler handlers e parâmetros de consulta | high |
| 5 | Chaves estrangeiras e filtros frequentes têm índices | Comparar índices do schema com `where`/`orderBy` das consultas | high |
| 6 | As consultas lentas são conhecidas | `pg_stat_statements` ativo ou log de consultas lentas configurado | medium |
| 7 | Sem excesso de busca estilo `SELECT *` de colunas largas em listas | Ler selects/includes | low |
| 8 | Chamadas assíncronas independentes rodam em paralelo | Buscar cadeias de `await` sequenciais | medium |
| 9 | Trabalho pesado roda em jobs, não na requisição | Ler handlers que enviam e-mail, geram PDFs, importam arquivos | high |
| 10 | A imagem do LCP não tem lazy-load e as imagens têm dimensões | Ler tags e componentes de imagem | medium |
| 11 | O tamanho do bundle é medido e está dentro do orçamento | Rodar o analisador; comparar com 200 KB gzip de JS inicial | medium |
| 12 | Bibliotecas pesadas têm lazy-load ou são só de servidor | Checar o analisador por módulos grandes na rota inicial | medium |
| 13 | Listas longas são virtualizadas ou paginadas na UI | Ler componentes de lista | medium |
| 14 | O pool de conexões está dimensionado abaixo do limite do banco | Ler a configuração do pool e o número de instâncias | high |
| 15 | Caches têm chaves que incluem escopo de tenant e usuário e uma regra de invalidação | Ler chamadas de cache (veja `cache`) | high |
| 16 | Um orçamento ou alerta de performance protege contra regressões | Configuração de CI, monitoramento | low |
| 17 | Otimizações passadas estão registradas com números | Procurar `PERF.md` ou notas de PR | low |

## Plano: o que este departamento entrega
- **foundation:** as escolhas de stack que evitam a lentidão comum (índices em chaves estrangeiras, helpers de paginação, log de consultas em desenvolvimento, renderização no servidor por padrão, componente de imagem com dimensões); métricas-alvo por fluxo crítico.
- **mvp:** RUM para Core Web Vitals; `pg_stat_statements`; análise de bundle no checklist de release; um primeiro orçamento (JS inicial, p95 de API); checagem de N+1 na revisão.
- **growth:** orçamentos automáticos no CI, revisão trimestral de consultas lentas, decisões de cache e réplica de leitura guiadas por medições, testes de carga (`testes-carga`).

Decisões que o usuário normalmente precisa tomar: a meta de cada fluxo-chave, se compra um serviço de RUM ou APM ou hospeda por conta própria (recomendar primeiro os dados de campo gratuitos do Chrome UX Report mais `web-vitals`) e quais latências importam mais que custo. Depende de `modelar-banco` (índices), `cache`, `jobs-filas`, `observabilidade`, `testes-carga` e `lancar`.

## Anti-padrões
- Adicionar `useMemo`, `memo` ou índices "por segurança"; cada um é custo sem evidência.
- Otimizar a média enquanto a reclamação é o p95.
- Confiar em uma única execução do Lighthouse em um notebook.
- Adicionar um índice sem rodar o plano de novo.
- Fazer cache de uma consulta já rápida, ou fazer cache sem o usuário ou tenant na chave.
- Entregar três otimizações juntas de modo que nenhuma pode ser atribuída ou revertida.
- Aumentar o `max` do pool de conexões em vez de corrigir as consultas lentas.
- Otimizar uma consulta em um banco de desenvolvimento de 100 linhas; use volume de dados realista.

## Handoffs
- De `diagnosticar`: um relato de "lento" com sua linha de base.
- Para `cache`: desenho da camada de cache quando o gargalo estiver provado como de muita leitura.
- Para `modelar-banco`, `migracoes-banco`: novos índices e como aplicá-los sem travar.
- Para `jobs-filas`: trabalho tirado da requisição.
- Para `testes-carga`: comportamento sob carga além da velocidade de uma requisição.
- Para `observabilidade`: painéis e alertas que protegem a métrica.
- Para `verificar`: testes verdes antes de manter uma otimização.
- Para `revisar`: achados de performance em um diff (N+1, listas sem limite).

## Fontes
- [web.dev: Web Vitals](https://web.dev/articles/vitals) — limites (LCP 2,5 s, INP 200 ms, CLS 0,1), percentil 75, campo versus laboratório, substituto de laboratório do INP.
- [web.dev: Optimize Largest Contentful Paint](https://web.dev/articles/optimize-lcp) — as quatro subpartes do LCP e suas proporções, `fetchpriority="high"`, nunca usar lazy-load na imagem do LCP.
- [web.dev: Optimize Interaction to Next Paint](https://web.dev/articles/optimize-inp) — atraso de entrada, processamento, atraso de apresentação; ceder a thread; começar pelos dados de campo.
- [Docs do PostgreSQL: EXPLAIN](https://www.postgresql.org/docs/current/sql-explain.html) — ANALYZE executa o comando (use transação e rollback), BUFFERS, linhas estimadas versus reais, estatísticas desatualizadas.
- [Docs do PostgreSQL: pg_stat_statements](https://www.postgresql.org/docs/current/pgstatstatements.html) — como ativar e colunas principais.
- [Docs do Prisma: otimização de consultas](https://www.prisma.io/docs/orm/prisma-client/queries/query-optimization-performance) — correções de n+1 (`include`, `in`, `relationLoadStrategy: "join"`, agrupamento de `findUnique`).
- [Docs do Prisma: logging](https://www.prisma.io/docs/orm/prisma-client/observability-and-logging/logging) — eventos de log de consulta e `duration`.
- [Docs do Next.js: package bundling](https://nextjs.org/docs/app/guides/package-bundling) — `next analyze`, `@next/bundle-analyzer`, `optimizePackageImports`, mover trabalho de renderização para Server Components.
- [addyosmani/agent-skills: performance-optimization](https://github.com/addyosmani/agent-skills) (MIT; clone local) — ciclo medir-corrigir-verificar, regra manter-ou-reverter, registro de tentativas, orçamentos iniciais; parafraseado.
- [ECC: agents/performance-optimizer.md](https://github.com/affaan-m/ECC) (MIT; clone local) — ideias de comandos de análise.
- Vercel react-best-practices e vercel-optimize (clone local novos/vercel-labs_agent-skills): só ideia, sem licença; usados para as ideias "remover cascatas primeiro" e "métricas antes do código", todos os fatos vêm das documentações oficiais acima.
