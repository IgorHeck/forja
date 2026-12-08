> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/cache/SKILL.md`; este texto nunca é carregado pelo Claude.

# Cache

Este departamento é dono da decisão de manter uma cópia dos dados mais perto do usuário e da disciplina que mantém essa cópia correta e segura. O resultado: só se cacheia o que tem benefício medido, toda entrada de cache tem dono, TTL e caminho de invalidação, as entradas têm chave com tenant e versão, e nenhum dado pessoal ou clínico vaza por um cache compartilhado.

## Quando usar
- Um endpoint, página ou consulta está lento ou sobrecarrega o banco.
- Adicionar Redis, CDN ou regras de cache no navegador.
- Escolher TTLs e invalidação para caches existentes.
- Revisar bugs de dado desatualizado ou vazamento entre usuários.

**Não serve para:** corrigir índice faltando ou consulta N+1 (`modelar-banco`, corrija primeiro); indexação de busca (`busca`); regras de armazenamento de sessão e token (`auth`); provisionamento de CDN e infraestrutura (`infra-como-codigo`).

## Modos
- **build** — produz o desenho do cache: camadas, chaves, TTLs, invalidação, headers e código, mais as métricas que provam que funciona
- **review** — audita o cache em um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de cache de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. Cacheie por último. Primeiro corrija a consulta, o índice e o tamanho do payload; o cache esconde problemas e adiciona uma segunda fonte da verdade.
2. Um cache precisa ser seguro de perder: o sistema funciona (mais lento) com o cache vazio.
3. Correção antes de velocidade: para cada valor cacheado decida quão desatualizado pode ficar, em segundos, e quem sofre se estiver desatualizado.
4. Dado pessoal e clínico não vai para camadas compartilhadas (CDN, chaves Redis compartilhadas sem tenant/usuário), a menos que chave e headers tornem o vazamento impossível.
5. Se você não consegue medir a taxa de acerto, você não tem um cache, tem um risco.

## Fluxo de trabalho (build)
1. Leia o Project Profile (stack, hospedagem, CDN, disponibilidade de Redis, tráfego, tenancy). Encontre o caminho lento ou caro com evidência (traces, `EXPLAIN`, latência p95).
2. Verifique que a causa não é índice faltando, N+1 ou resposta grande demais; corrija isso primeiro. Resultado: um número de base (p95, consultas/s).
3. Para cada candidato, preencha a tabela: dado, quem pode ver (público, tenant, usuário), frequência de mudança, desatualização tolerada, custo de recalcular, tamanho.
4. Escolha a camada (navegador, CDN, cache da aplicação, memoização em processo, materialização no banco) com as Regras.
5. Escolha o padrão (cache-aside por padrão), TTL, gatilho de invalidação e proteção contra stampede.
6. Defina o esquema de chaves: tenant, versão, entidade, parâmetros.
7. Implemente atrás de um módulo pequeno (`cache.get/set/del`, `remember(key, ttl, loader)`), com métricas e um kill switch.
8. Adicione testes: acerto, falha, invalidação após escrita, isolamento entre dois tenants, cache fora do ar (fallback para a fonte).
9. Faça o deploy, acompanhe taxa de acerto, latência e reclamações de dado velho; ajuste TTLs com base nos dados.

## Regras

### O que cachear
1. Cacheie dados lidos muito mais do que escritos, caros de calcular e tolerantes a desatualização: páginas e assets públicos, dados de referência (especialidades, planos), agregados calculados, respostas de APIs de terceiros, consultas de permissão com TTL curto.
2. Não cacheie: dados que precisam ser exatos no instante (saldos, estoque sendo vendido, disponibilidade da última vaga de agenda), dados únicos por requisição (taxa de acerto baixa), decisões de segurança sem TTL curto e caminho de invalidação, e qualquer coisa que você não mediu.
3. Nunca cacheie respostas de erro por muito tempo; cacheie resultados negativos ("não encontrado") com TTL curto (30-60 s) só quando consultas por itens inexistentes são frequentes. Não cacheie `null` de uma carga que falhou.

### Cache HTTP (navegador e CDN)
4. Envie `Cache-Control` explícito em toda resposta; não deixe os caches adivinharem a partir de `Last-Modified`.
5. Assets estáticos com fingerprint (hash no nome do arquivo): `Cache-Control: public, max-age=31536000, immutable`.
6. Documentos HTML e APIs que mudam: `Cache-Control: no-cache` (armazena, mas revalida sempre) mais `ETag`; o servidor responde `304 Not Modified` quando não mudou.
7. Tudo personalizado ou autenticado (listas de pacientes, prontuários, perfil do usuário): no máximo `Cache-Control: private, no-cache`, e `no-store` para respostas altamente sensíveis (documentos clínicos, exportações, tokens). Lembre que um cookie sozinho não torna uma resposta privada para um CDN.
8. Não dependa de `Vary: Cookie` nem `Vary: Authorization` para separar usuários em um CDN; configure o CDN para ignorar o cache em caminhos autenticados. Evite `Vary: User-Agent`; use `Vary: Accept-Language` ou `Accept-Encoding` apenas quando a resposta realmente variar.
9. Para caches compartilhados use `s-maxage` para definir um tempo de vida no CDN diferente do navegador (`public, max-age=60, s-maxage=300`), e `stale-while-revalidate=N` para servir uma cópia velha enquanto atualiza em segundo plano (`max-age=60, stale-while-revalidate=300`); serve para conteúdo que tolera segundos a minutos de desatualização.
10. Nunca adicione `public` a uma resposta que depende de `Authorization`, a menos que seja realmente idêntica para todos; isso permite que caches compartilhados a armazenem e reproduzam.
11. Versione caminhos públicos da API ou adicione hashes de query ao mudar recursos cacheados, e faça purge por URL ou tag no CDN ao publicar; documente o comando de purge.

### Cache da aplicação (Redis)
12. Use cache-aside por padrão: leia o cache; no erro (miss) carregue do banco, grave com TTL, devolva; na escrita atualize o banco primeiro e depois apague a chave (não atualize), para que a próxima leitura reconstrua. Apagar antes da escrita permite que uma leitura concorrente recoloque o valor antigo.
13. Use write-through (escrever banco e cache numa só operação por uma camada) só quando a frescura de leitura após escrita importa num caminho de muita leitura e você aceita a complexidade extra; use write-behind só para dados que você pode se dar ao luxo de perder.
14. Trate o Redis como cache, não como banco: configure `maxmemory` e `maxmemory-policy allkeys-lru` (ou `allkeys-lfu`) em instâncias de cache; use `noeviction` só em instâncias que guardam dados que não são cache (filas, locks) e nunca misture os dois numa instância.
15. Guarde valores como JSON serializado compacto (ou MessagePack) com uma versão curta de schema; mantenha entradas pequenas (mire bem abaixo de 100 KB) e nunca cacheie listas ilimitadas; cacheie por página ou por lista de ids mais entradas por id.
16. Use timeout de cliente (por exemplo 50-200 ms) nas chamadas ao cache e recorra à fonte em qualquer erro de cache; uma queda do cache deve deixar o sistema mais lento, não pará-lo.
17. Nunca use `KEYS *` em produção; use `SCAN` e prefira prefixos de chave mais um número de versão a exclusão em massa.

### Chaves
18. Monte as chaves como `<env>:t:<tenantId>:v<versão>:<entidade>:<id>[:<hash-de-parametros>]`, por exemplo `prod:t:9f2c:v3:patient:42:summary`. O tenant está sempre na chave, a menos que o dado seja realmente global (então use o prefixo `g:` de propósito).
19. Inclua o id do usuário (ou papel) na chave quando o conteúdo depende de quem vê; inclua locale ou formato quando o conteúdo varia por eles.
20. Inclua uma versão de schema/código para que um deploy que muda o formato cacheado simplesmente erre as entradas antigas; aumente a versão em vez de esvaziar o cache.
21. Para caches de lista/consulta faça hash dos parâmetros normalizados (ordenados, com padrões aplicados); nunca monte chaves a partir de entrada crua do usuário sem limite de tamanho.
22. Para invalidação em grupo use um contador de "geração" por tenant ou entidade na chave (`...:gen7:...`): incrementá-lo invalida todas as entradas do grupo sem varredura.

### TTLs e invalidação
23. Toda entrada tem TTL; nenhuma entrada ilimitada. Pontos de partida: dados de referência 1-24 h, agregados e dashboards 1-5 min, leituras por entidade 1-10 min, consultas de permissão e feature flags 30-60 s, consultas negativas 30-60 s, respostas de APIs de terceiros conforme os limites delas. Ajuste pela taxa de acerto medida e pela tolerância a desatualização.
24. Adicione jitter aleatório (+/- 10-20%) aos TTLs de entradas criadas juntas para que não expirem todas de uma vez.
25. Combine TTL com invalidação orientada a eventos: apague as chaves de uma entidade no mesmo caminho de código que a escreve (depois do commit no banco ter sucesso); o TTL é a rede de segurança para invalidações perdidas, não o mecanismo principal.
26. Invalide a partir de um único lugar por entidade (o serviço dono das escritas), não de chamadas espalhadas; mantenha uma tabela "entidade -> chaves de cache afetadas" no código ou nos docs.
27. Escritas fora da app (scripts SQL, importações, outros serviços) ignoram a invalidação: passe-as pelo mesmo serviço ou incremente o contador de geração depois.
28. Caches privados em memória do processo (LRU no Node) guardam apenas dados imutáveis ou de vida muito curta (segundos), pois cada instância tem sua própria cópia e elas divergem; use o cache compartilhado para o resto.

### Proteção contra stampede
29. Proteja chaves caras contra muitos erros simultâneos: um lock em torno do loader com `SET key token NX PX <ms>` do Redis com expiração curta e liberação que confere o token, para que uma requisição reconstrua enquanto as outras esperam brevemente, servem dado velho ou tentam de novo.
30. Para chaves muito quentes guarde uma expiração lógica anterior ao TTL físico e atualize antes (recomputação antecipada probabilística) ou sirva stale-while-revalidate: devolva o valor antigo e reconstrua em segundo plano.
31. Una cargas idênticas em andamento dentro de um processo (compartilhe uma promise por chave) para cortar duplicatas de forma barata.
32. Depois de uma partida a frio ou de um flush, aqueça gradualmente as poucas chaves críticas em vez de deixar o tráfego de produção fazer isso.

### Dados pessoais e segurança
33. Não cacheie dados pessoais ou clínicos em camadas compartilhadas por padrão. Se há necessidade medida, cacheie por usuário e tenant só no cache da aplicação, com TTL curto (segundos a poucos minutos), transporte criptografado, acesso restrito à rede da app e sem cache em CDN.
34. Nunca cacheie decisões de autorização ou tokens além da validade; revogue a entrada de cache quando os papéis mudarem.
35. Nunca coloque segredos, documentos completos ou prontuários em chaves de cache nem em URLs que um CDN ou logs vão armazenar.
36. Inclua os armazenamentos de cache nas exclusões a pedido do titular e no offboarding de tenant: apagar um paciente deve também apagar ou expirar suas entradas em cache (limitado pelo TTL, ou exclusão explícita).
37. Proteja o Redis: autenticação ligada, TLS onde cruzar rede, não exposto à internet, usuários ACL para a app.

### Medição
38. Acompanhe por cache: taxa de acerto (`keyspace_hits / (keyspace_hits + keyspace_misses)` do `INFO stats` ou contadores da app), latência p95 com e sem cache, evictions (`evicted_keys`), expirações, uso de memória, duração do loader e taxa de erro.
39. Defina uma meta por cache (por exemplo taxa de acerto acima de 80% para dados de referência) e remova caches que não a atingem ou que ganham pouca latência; taxa de acerto baixa com muitas evictions significa política ou tamanho errados, muitas expirações significam TTLs curtos demais.
40. Adicione um kill switch (flag de configuração) para ignorar o cache e registre as decisões de cache em nível debug com a chave e o tenant (sem payloads).

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Respostas autenticadas e pessoais nunca são `public` nem cacheáveis em CDN | Ler headers das respostas (`curl -I` com e sem auth); regras do CDN | critical |
| 2 | Dado clínico/pessoal não é guardado em chaves de cache compartilhadas sem tenant e usuário | Grep em chamadas `set` do cache e nas chaves | critical |
| 3 | Todas as chaves de cache incluem tenant (ou são explicitamente globais) | Ler construtores de chave | critical |
| 4 | Entradas de cache são removidas ou expiram na exclusão de paciente/offboarding de tenant | Ler código de exclusão | high |
| 5 | Toda entrada tem TTL | Grep em `set` sem `EX`/ttl; amostra com `redis-cli --scan` + `TTL` | medium |
| 6 | A invalidação ocorre depois da escrita no banco, a partir do serviço dono | Ler caminhos de escrita | high |
| 7 | Assets estáticos têm fingerprint com cache longo imutável; HTML usa revalidação | `curl -I` em assets e páginas | medium |
| 8 | `Cache-Control` explícito em todas as respostas da API | Ler middleware / amostras de resposta | medium |
| 9 | Sem `Vary: User-Agent`; sem depender de `Vary: Cookie` no CDN | Ler headers de resposta e config do CDN | medium |
| 10 | Redis tem `maxmemory` e política de eviction adequada; cache não misturado com filas | `CONFIG GET maxmemory*` | high |
| 11 | Redis exige auth/TLS e não é acessível publicamente | Checar config e regras de rede | critical |
| 12 | Falhas do cache recorrem à fonte, com timeout | Ler o wrapper do cache; testar com Redis parado | high |
| 13 | Existe proteção contra stampede para chaves caras | Ler código do loader | medium |
| 14 | Jitter de TTL é usado em entradas criadas em massa | Ler código | low |
| 15 | Chaves têm versão; deploys não precisam de flush | Ler construtores de chave | low |
| 16 | Taxa de acerto, evictions e latência são medidas e visíveis | Checar dashboards/métricas | medium |
| 17 | O cache resolve um problema medido (base documentada) | Procurar traces/notas de PR | low |
| 18 | Caches por processo guardam só dados de vida curta ou imutáveis | Grep em caches em memória | medium |
| 19 | Entidades escritas fora da app também disparam invalidação | Revisar scripts/importações | medium |
| 20 | Chaves não contêm segredos nem entrada crua ilimitada | Ler construtores de chave | medium |

## Plano: o que este departamento entrega
- **foundation:** política de cache (o que pode e não pode ser cacheado, incluindo a regra de dado pessoal); esquema de chaves com tenant e versão; padrões de header HTTP em middleware (assets imutáveis, HTML `no-cache`, autenticado `private`); wrapper de cache com timeout, métricas e kill switch.
- **mvp:** Redis (instância única, `allkeys-lru`, auth) só se existir gargalo medido; cache-aside para as 2-3 leituras mais quentes com TTL e invalidação na escrita; CDN na frente de assets estáticos e páginas públicas; dashboard de taxa de acerto.
- **growth:** proteção contra stampede para chaves quentes, stale-while-revalidate no CDN, contadores de geração para invalidação em grupo, instâncias Redis separadas para cache e filas, aquecimento de cache, revisão periódica que remove caches de pouco valor.

Decisões que o usuário normalmente precisa tomar: se o Redis já é necessário (recomendação: não, até restar um gargalo medido depois de corrigir índices e consultas); desatualização aceitável por tipo de dado; se algum dado relacionado a pacientes pode ser cacheado (recomendação: não para conteúdo clínico, cache curto por usuário para consultas como permissões); fornecedor de CDN. Depende de `multi-tenant` (regras de chave e header), `busca` (facetas em cache), `infra-como-codigo` (provisionamento de Redis e CDN), `observabilidade` (monitorar taxa de acerto), `lgpd` (dado pessoal em caches) e `auth` (cache de permissões).

## Anti-padrões
- Adicionar Redis antes de checar índices e consultas N+1; corrija a consulta primeiro.
- Atualizar o valor no cache na escrita em vez de apagá-lo (condições de corrida); apague a chave.
- Chaves sem tenant (`patient:42`); sempre `t:{tenantId}:...`.
- `Cache-Control: public` em APIs autenticadas.
- TTL infinito como "solução" para dado velho; use invalidação mais TTL.
- Esvaziar o cache inteiro a cada deploy; versione as chaves.
- Cachear `null` depois de uma carga que falhou; não cacheie erros.
- Um Redis para cache, filas e sessões com `noeviction` ou `volatile-*` misturados; separe as instâncias.
- Colocar nomes de pacientes em chaves de cache ou URLs de CDN.

## Passagens de bastão
- De `modelar-banco`: confirmação de que índices e consultas já foram corrigidos.
- Com `multi-tenant`: chaves com tenant e bypass do CDN para rotas autenticadas.
- Para `busca`: cache de contagens de facetas e sugestões caras.
- Para `infra-como-codigo` e `observabilidade`: Redis, CDN, TLS, monitoramento de taxa de acerto e memória.
- Para `lgpd`: regras de classificação de dados sobre o que pode ser cacheado.
- Para `auth`: cache de permissões com TTL curto e revogação.

## Fontes
- [MDN: HTTP caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching) — caches privados vs compartilhados, diretivas de Cache-Control, validação com ETag, Vary, cache heurístico, conteúdo autenticado, padrões recomendados (o comportamento de `s-maxage` é conhecimento geral de HTTP, não desta página).
- [web.dev: stale-while-revalidate](https://web.dev/articles/stale-while-revalidate) — significado e uso da diretiva.
- [Azure Architecture Center: Cache-Aside pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside) — caminhos de leitura e escrita, por que invalidar depois de atualizar o armazenamento, TTL e eviction, problemas de consistência, quando não usar, contraste com write-through, sem dados sensíveis.
- [Redis docs: Key eviction](https://redis.io/docs/latest/develop/reference/eviction/) — `maxmemory`, `allkeys-lru` como padrão para caches, `noeviction`, não misturar cache e dados persistentes, fórmula da taxa de acerto a partir de `INFO stats`.
- [Redis: Cache stampede prevention](https://redis.antirez.com/fundamental/cache-stampede-prevention.html) — lock `SET NX PX` com checagem de token, atualização antecipada (X-Fetch), servir dado velho.
- [Cloudflare blog: Sometimes I cache](https://blog.cloudflare.com/sometimes-i-cache/) — lock de cache vs revalidação antecipada probabilística, e a nota de que a maioria dos serviços não precisa disso.
