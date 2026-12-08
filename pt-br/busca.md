> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/busca/SKILL.md`; este texto nunca é carregado pelo Claude.

# Busca e Filtros

Este departamento é dono de como usuários encontram registros: busca textual, tolerância a erros de digitação, filtros, ordenação e paginação. O resultado: o motor mais simples que atende à necessidade (normalmente o próprio PostgreSQL), correspondência em português sem sensibilidade a acentos, paginação estável e rápida, e resultados de busca que nunca expõem dados de outro tenant ou de um usuário sem autorização.

## Quando usar
- Adicionar caixa de busca, autocomplete ou lista filtrada (pacientes, agendamentos, produtos).
- Decidir entre busca no PostgreSQL e um motor de busca.
- Corrigir listas lentas, paginação profunda ou "não acha nomes com acento".
- Revisar endpoints de busca atrás de vazamentos.

**Não serve para:** desenho geral de tabelas e índices (`modelar-banco`); cache de resultados de busca (`cache`); decisões de modelo de tenant (`multi-tenant`); consultas de analytics e relatórios.

## Modos
- **build** — produz o desenho da busca, código SQL/ORM, índices, pipeline de indexação e testes
- **review** — audita endpoints de busca e listagem em um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de busca de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. Comece pelo PostgreSQL. Adicione um motor de busca só quando um requisito medido (tolerância a erros em escala, facetas sobre milhões de linhas, ajuste de relevância, velocidade sob carga) não puder ser atendido.
2. Busca é um modelo de leitura: pode ser eventualmente consistente, mas nunca menos segura que a fonte da verdade.
3. Toda consulta tem filtro de tenant e de permissão aplicado no servidor, antes do ranking.
4. A paginação precisa ser estável e barata na página 1.000 como na página 1.
5. Meça com `EXPLAIN (ANALYZE, BUFFERS)` e volume real de dados, não com dez linhas.

## Fluxo de trabalho (build)
1. Leia o Project Profile (volume por tenant, idiomas, stack, orçamento de hospedagem). Liste o que é buscado ("achar paciente por nome, prefixo de CPF, telefone") e quão frescos os resultados precisam ser.
2. Classifique cada necessidade: busca exata/prefixo, correspondência parcial ou com erro de digitação, texto completo por palavras, ou descoberta com facetas.
3. Escolha o motor com as Regras e escreva a escolha e o gatilho para mudar.
4. Defina o documento pesquisável (colunas, pesos, idioma) e os filtros/facetas e ordenações permitidos.
5. Crie os índices (PostgreSQL) ou o índice do motor com configurações (atributos pesquisáveis, filtráveis e ordenáveis).
6. Escreva a consulta com filtro de tenant, entrada do usuário interpretada, ranking, desempate estável e paginação por keyset.
7. Construa o pipeline de indexação ao usar um motor externo (carga inicial, atualizações incrementais, exclusões, reindexação).
8. Teste: acentos, erros de digitação, consulta vazia, consulta enorme, caracteres de injeção, teste de vazamento com dois tenants, desempenho em volume.

## Regras

### Escolha da abordagem
1. Use filtros B-tree comuns para igualdade e intervalos (status, data, ids); use índices `text_pattern_ops` ou `lower(col)` para buscas por prefixo sem diferenciar maiúsculas (`name ILIKE 'ana%'` precisa de índice trigram ou de índice `lower(name) text_pattern_ops`).
2. Use `pg_trgm` + GIN (`gin_trgm_ops`) para correspondência parcial e tolerante a erros em campos curtos como nomes, e-mail, fragmentos de CPF; ele acelera `ILIKE '%x%'` e os operadores de similaridade `%`/`<%`. O limiar de similaridade padrão é 0,3; ajuste com nomes reais. Use GiST só se precisar de ordenação por vizinho mais próximo (`<->`).
3. Use texto completo do PostgreSQL (`tsvector` + GIN) para busca por palavras em textos longos (anotações, descrições, documentos).
4. Migre para Meilisearch ou Typesense quando precisar de tolerância a erros com boa relevância de fábrica, busca instantânea enquanto digita sobre centenas de milhares a milhões de documentos e facetas; ambos são leves de operar. O Typesense mantém o índice em RAM, então dimensione a memória conforme os dados; o Meilisearch guarda em disco com memory mapping.
5. Migre para OpenSearch/Elasticsearch quando precisar de analytics pesado, agregações complexas, volumes muito grandes, dados estilo log ou controle fino de relevância e houver equipe para operá-lo; é o que mais custa operar.
6. Não adicione um motor para menos de cerca de 100 mil linhas pesquisáveis por tenant, a menos que uma funcionalidade (ranking com erros de digitação, facetas) exija; o PostgreSQL com índices trigram e GIN lida bem com isso. Trate o número como ponto de partida e meça.
7. Todo motor externo adiciona um pipeline, uma segunda cópia dos dados e um segundo lugar para vazar; justifique por escrito.

### Texto completo no PostgreSQL
8. Guarde o documento em coluna gerada e indexe essa coluna: `search tsvector GENERATED ALWAYS AS (setweight(to_tsvector('portuguese', coalesce(title,'')), 'A') || setweight(to_tsvector('portuguese', coalesce(body,'')), 'B')) STORED` e depois `CREATE INDEX ... USING GIN (search)`. Sempre passe o nome da configuração explicitamente; um índice de expressão não pode depender da configuração padrão.
9. Envolva campos anuláveis em `coalesce`, porque `to_tsvector(NULL)` é NULL e apagaria o documento inteiro.
10. Use a configuração nativa `portuguese` (stemmer Snowball, então "consultas" casa com "consulta"). Stemming prejudica nomes próprios e códigos: para nomes use trigram ou a configuração `simple`, não `portuguese`.
11. Sem sensibilidade a acentos: instale `unaccent` e monte uma configuração personalizada que rode `unaccent` antes do stemmer (`ALTER TEXT SEARCH CONFIGURATION pt_unaccent ALTER MAPPING FOR hword, hword_part, word WITH unaccent, portuguese_stem`), ou indexe `unaccent(lower(col))` por meio de uma função wrapper `IMMUTABLE`. O wrapper é uma afirmação sua; reconstrua o índice se as regras do unaccent mudarem. As consultas devem usar a mesma expressão ou configuração para acertar o índice.
12. Interprete a entrada do usuário com `websearch_to_tsquery('pt_unaccent', $1)` (nunca gera erro de sintaxe, aceita aspas, `or` e `-`); nunca concatene texto do usuário em `to_tsquery`. Sempre use parâmetros vinculados.
13. Ranqueie com `ts_rank` ou `ts_rank_cd` sobre o conjunto já filtrado e limitado; os pesos A-D valem por padrão 1,0/0,4/0,2/0,1. O ranking lê o vetor de cada documento que casa, então aplique primeiro os predicados de tenant e de filtro e use sempre `LIMIT`.
14. Calcule `ts_headline` só para as linhas que você devolve (ele lê o texto original e é lento) e escape ou sanitize a saída destacada antes de colocá-la em HTML.
15. Prefira GIN a GiST para busca textual: consultas mais rápidas, atualizações mais lentas; em tabelas com muita escrita mantenha `fastupdate` ligado (padrão) e aumente `maintenance_work_mem` na construção inicial. Crie o índice com `CREATE INDEX CONCURRENTLY` em tabelas em uso (veja `migracoes-banco`).
16. Combine filtro de tenant e busca textual na mesma consulta; para necessidades com várias colunas, um composto `btree_gin` ou um índice parcial por tenant grande pode ajudar, mas meça antes de adicionar.

### Pipeline de indexação (motor externo)
17. O banco continua sendo a fonte da verdade; o motor é reconstruível. Mantenha um comando documentado de reindexação completa e rode-o regularmente em staging.
18. Atualize o índice por uma tabela outbox (linha gravada na mesma transação da mudança) consumida por um worker com retentativa e upserts idempotentes pela chave do documento; evite gravação dupla nos handlers de requisição, que diverge.
19. Indexe só o que a busca precisa (id, id do tenant, texto pesquisável, campos de filtro e ordenação), não a linha inteira; nunca indexe segredos nem conteúdo clínico sensível que a busca não exija.
20. Trate exclusões e mudanças de permissão (paciente arquivado, usuário perde acesso) como eventos de primeira classe; documentos obsoletos são um vazamento.
21. Versione as configurações do índice e crie um novo índice e troque um alias quando mudar as configurações, para a reindexação não ter indisponibilidade.
22. Monitore o atraso de indexação (idade da linha mais antiga do outbox), falhas e contagem de documentos versus a contagem do banco; alerte quando divergirem.

### Filtros, facetas e ordenação
23. Liste em whitelist os campos filtráveis e ordenáveis e os operadores no servidor; nunca passe strings de filtro vindas do cliente direto ao motor ou ao SQL.
24. Indexe cada filtro usado com frequência; para combinações use índices B-tree compostos com colunas de igualdade primeiro e intervalo por último (veja `modelar-banco`).
25. Calcule contagens de facetas sobre um conjunto limitado (filtros atuais, escopo do tenant) e considere contagens aproximadas ou com teto; contagens exatas de milhões de linhas a cada tecla são lentas. No PostgreSQL evite `count(*)` em tabelas grandes por requisição; use contagens com teto (`LIMIT 1001`) ou estimativas.
26. Sempre inclua um desempate único no ORDER BY (`ORDER BY created_at DESC, id DESC`); sem ele as páginas se sobrepõem ou pulam linhas.

### Paginação
27. Use paginação por keyset (cursor) para feeds, rolagem infinita, exportações e qualquer lista que possa passar de alguns milhares de linhas: `WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 50`, com índice em `(tenant_id, created_at DESC, id DESC)`. Fica rápida em qualquer profundidade e não duplica linhas quando os dados mudam.
28. Use paginação por offset só em conjuntos pequenos e limitados em que usuários precisam pular para um número de página (tabelas administrativas abaixo de cerca de 10.000 linhas) e limite o offset máximo e o tamanho de página (padrão 20-50, máximo 100).
29. Devolva um cursor opaco (base64 dos últimos valores de ordenação mais assinatura ou versão), não ids crus; devolva `nextCursor`, não contagem total, a menos que a contagem seja barata e limitada.
30. Para resultados de texto ranqueados, o keyset precisa do rank na chave de ordenação; alternativamente limite os resultados (top 100) e pagine em memória, o que é aceitável para busca enquanto digita.
31. No Prisma, a paginação por cursor usa `cursor`, `take` e `skip: 1` com `orderBy` estável; para chaves compostas escreva uma consulta crua ou um `where` com condição OR.

### Segurança
32. Aplique escopo de tenant e filtros de permissão no servidor em toda requisição de busca, no `WHERE` do SQL (e no RLS) ou no motor por meio de um filtro definido pelo servidor. Motores externos devem receber o filtro de tenant do backend, ou de um token de tenant assinado (tenant tokens do Meilisearch, scoped keys do Typesense) gerado por sessão; nunca exponha a chave admin ou principal de busca a navegadores.
33. Nunca confie em `tenantId` ou filtro enviado pelo cliente. Rejeite campos desconhecidos.
34. Não vaze por canais laterais: contagens de resultados, contagens de facetas, sugestões "você quis dizer" e autocomplete devem ser calculados só sobre registros que quem chama pode ver; mensagens de erro não devem repetir valores de outros tenants.
35. Trate termos de busca de pacientes e conteúdo clínico como dado pessoal: não grave consultas cruas em logs gerais; registre consultas com hash ou truncadas e mantenha retenção curta.
36. Limite o tamanho da consulta (por exemplo 100 caracteres), o mínimo de caracteres no autocomplete (2-3) e aplique limite de taxa por usuário contra scraping e abuso de recursos; adicione `statement_timeout` para consultas de busca.
37. Trechos destacados e respostas do motor são renderizados como texto escapado ou HTML sanitizado.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Toda consulta de busca/listagem aplica o filtro de tenant/permissão no servidor | Ler os construtores de consulta; rodar teste com dois tenants | critical |
| 2 | Chaves do motor externo: a chave admin é só do servidor; navegadores recebem tokens com escopo ou de tenant | Grep de chaves no bundle do front e no env | critical |
| 3 | Entrada do usuário é parametrizada e interpretada com `websearch_to_tsquery`/`plainto_tsquery` | Grep `to_tsquery` e concatenação de strings | high |
| 4 | Existe índice de texto completo e a expressão da consulta casa com ele | `EXPLAIN` mostra varredura de índice GIN | high |
| 5 | O nome da configuração é explícito (`portuguese`/personalizada) no índice e nas consultas | Ler DDL e consultas | medium |
| 6 | Busca sem sensibilidade a acentos funciona ("jose" acha "José") | Rodar a consulta em dados de amostra | medium |
| 7 | Nomes usam correspondência trigram/simple, não stemming | Ler a implementação da busca por nome | medium |
| 8 | `ILIKE '%x%'` em tabelas grandes é atendido por índice GIN trigram | `EXPLAIN`; procurar varreduras sequenciais | high |
| 9 | Listas usam paginação keyset ou offset limitado com tamanho máximo de página | Ler endpoints de listagem | high |
| 10 | ORDER BY tem desempate único | Ler consultas | medium |
| 11 | Tamanho de página e de consulta têm teto | Ler schemas de validação | medium |
| 12 | Campos de filtro e ordenação estão em whitelist | Ler validadores | high |
| 13 | Contagens e facetas são limitadas e restritas aos dados visíveis | Ler consultas de contagem | medium |
| 14 | `ts_headline` roda só na página devolvida e sua saída é sanitizada | Ler consulta e código de renderização | medium |
| 15 | O pipeline de indexação usa outbox ou equivalente e é idempotente | Ler workers | medium |
| 16 | Exclusões e mudanças de permissão chegam ao motor | Testar arquivar/excluir | high |
| 17 | Existe procedimento de reindexação e ele foi testado | Procurar runbook/script | medium |
| 18 | Atraso de indexação e divergência de contagem são monitorados | Checar dashboards/alertas | low |
| 19 | Termos de busca crus não são gravados em logs gerais | Inspecionar config/amostras de log | high |
| 20 | Endpoints de busca têm limite de taxa e timeouts | Ler middleware | medium |
| 21 | A escolha do motor é justificada e cabe no volume e na equipe | Ler ADR/notas | low |

## Plano: o que este departamento entrega
- **foundation:** lista de necessidades de busca (o quê, quão fresco, quantas linhas); decisão PostgreSQL vs motor; helper de consulta com escopo de tenant; contrato de paginação (formato do cursor, tetos de tamanho de página); extensões (`pg_trgm`, `unaccent`) habilitadas por migration.
- **mvp:** índices para as principais buscas (trigram de nome, texto completo de documentos, compostos de filtro); endpoint de busca com filtros em whitelist; teste de vazamento com dois tenants; evidência de `EXPLAIN` em volume realista.
- **growth:** adoção de motor se os gatilhos dispararem (latência acima da meta, necessidade de erro de digitação/facetas); pipeline de indexação com outbox, runbook de reindexação, monitoramento de atraso; ajuste de relevância com consultas reais; sinônimos e dicionários de termos médicos.

Decisões que o usuário normalmente precisa tomar: só PostgreSQL vs motor dedicado (recomendação: PostgreSQL com `pg_trgm` e texto completo até um limite medido); cursor vs páginas numeradas em cada lista (recomendação: cursor, exceto tabelas administrativas pequenas); se vai buscar em texto livre clínico (recomendação: não até o controle de acesso e o registro estarem desenhados). Depende de `modelar-banco` (colunas e índices), `multi-tenant` (escopo), `migracoes-banco` (criação concorrente de índices), `cache` (resultados em cache precisam de chave com tenant) e `observabilidade` (monitorar o motor).

## Anti-padrões
- `WHERE name ILIKE '%termo%'` sem índice trigram em tabela grande; adicione um índice GIN trigram.
- `OFFSET 100000`; use keyset.
- Aplicar stemming em nomes de pacientes; use trigram ou `simple`.
- Chamar `to_tsquery` com texto cru do usuário; use `websearch_to_tsquery`.
- Adicionar Elasticsearch para 5.000 linhas; use o PostgreSQL.
- Chave de busca embutida no navegador sem filtro de tenant; use tokens de tenant assinados ou um proxy no backend.
- Gravação dupla no banco e no motor a partir do handler da requisição; use outbox.
- Devolver contagem total exata a cada tecla; limite ou omita.
- Ranquear antes de filtrar; filtre primeiro.

## Passagens de bastão
- De `modelar-banco`: tabelas e colunas a pesquisar; o motor lê delas.
- Para `migracoes-banco`: criação de extensões e construção concorrente de índices GIN.
- Com `multi-tenant`: filtro de tenant, tokens assinados, exclusão dos dados de índice de um tenant no offboarding.
- Para `cache`: cache com chave de tenant de contagens de facetas caras.
- Para `infra-como-codigo` e `observabilidade`: hospedagem e monitoramento de um motor externo.
- Para `lgpd`: logs de busca como dado pessoal.

## Fontes
- [PostgreSQL docs: Text search tables and indexes](https://www.postgresql.org/docs/current/textsearch-tables.html) — índice de expressão vs coluna gerada armazenada, exigência de configuração explícita.
- [PostgreSQL docs: GIN and GiST text search indexes](https://www.postgresql.org/docs/16/textsearch-indexes.html) — GIN como índice preferido, perdas do GiST, notas sobre tempo de construção.
- [PostgreSQL docs: Controlling text search](https://www.postgresql.org/docs/current/textsearch-controls.html) — parsers de consulta, setweight, ts_rank/ts_rank_cd, custo do ts_headline e segurança de HTML.
- [PostgreSQL docs: Dictionaries](https://www.postgresql.org/docs/current/textsearch-dictionaries.html) — stemmers Snowball incluindo português, stop words, dicionários de filtro.
- [PostgreSQL docs: unaccent](https://www.postgresql.org/docs/current/unaccent.html) — unaccent em cadeia de configuração de busca textual (o padrão do wrapper IMMUTABLE é prática comum; ver perguntas em aberto).
- [PostgreSQL docs: pg_trgm](https://www.postgresql.org/docs/current/pgtrgm.html) — similaridade por trigramas, classes de operadores GIN/GiST, aceleração de LIKE/ILIKE, limiares.
- [Use The Index, Luke: Paging through results](https://use-the-index-luke.com/no-offset) — por que offset é lento e instável, método keyset e limites.
- [Prisma docs: Pagination](https://www.prisma.io/docs/orm/prisma-client/queries/pagination) — offset vs cursor no Prisma.
- [Meilisearch docs: Comparison to alternatives](https://www.meilisearch.com/docs/learn/resources/comparison_to_alternatives) — trade-offs entre Meilisearch, Typesense e Elasticsearch.
- [Meilisearch docs: Tenant tokens](https://www.meilisearch.com/docs/learn/security/multitenancy_tenant_tokens) e [Typesense docs: Scoped search keys](https://typesense.org/docs/29.0/api/api-keys.html) — filtros de tenant embutidos pelo servidor; manter chaves admin no backend.
