> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/multi-tenant/SKILL.md`; este texto nunca é carregado pelo Claude.

# Multi-Tenancy (multi-inquilino)

Este departamento é dono da garantia de que um cliente (tenant, por exemplo uma clínica) nunca consegue ler, alterar, inferir nem deixar lento o dado de outro cliente. O resultado: um modelo de tenancy escolhido com justificativa, isolamento aplicado em mais de uma camada e testes automatizados que quebram o build se surgir um vazamento entre tenants.

## Quando usar
- Projetar um SaaS em que muitas clínicas, empresas ou organizações compartilham um produto.
- Adicionar escopo de tenant a um sistema existente de cliente único.
- Auditar um sistema atrás de vazamentos entre tenants ou vizinhos barulhentos (noisy neighbors).
- Definir onboarding, exportação e offboarding de tenants.

**Não serve para:** papéis e permissões dentro de um tenant (`auth`); desenho geral de schema (`modelar-banco`); obrigações legais da LGPD (`lgpd`); sistemas do setor público de entidade única sem tenancy compartilhada (não aplicável).

## Modos
- **build** — produz a decisão de tenancy, mudanças de schema, políticas RLS, código de escopo por requisição, testes e o procedimento de offboarding
- **review** — audita o isolamento de tenants em um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de tenancy de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. Isolamento é propriedade de segurança, não funcionalidade: assuma que o código da aplicação um dia esquecerá um filtro, então adicione uma segunda barreira abaixo dele.
2. O tenant vem da sessão autenticada, nunca de parâmetro, header ou corpo que o cliente controla.
3. Todo recurso compartilhado (tabela, chave de cache, mensagem de fila, caminho de arquivo, linha de log, índice de busca) carrega a identidade do tenant.
4. Escolha o isolamento mais fraco que atenda às necessidades legais, contratuais e de vizinho barulhento; isolamento mais forte custa dinheiro e operação.
5. Prove o isolamento com testes que tentam quebrá-lo, não só com revisão de código.

## Fluxo de trabalho (build)
1. Leia o Project Profile (número esperado de tenants, sensibilidade dos dados, contratos, compliance, stack, hospedagem). Resultado: definição de tenant em uma linha ("um tenant é uma clínica; usuários podem pertencer a várias").
2. Escolha o modelo de tenancy com as Regras (padrão: banco e schema compartilhados com `tenant_id` mais RLS) e escreva a decisão com o gatilho para migrar a um modelo mais forte.
3. Marque cada tabela como com escopo de tenant ou global (planos, países, catálogo de especialidades) em uma lista; adicione `tenant_id uuid NOT NULL` com FK para `tenants` em toda tabela com escopo.
4. Reescreva constraints únicas e índices para começarem com `tenant_id`; use FKs compostas para que filhos não apontem para pais de outro tenant.
5. Crie o papel de banco da aplicação (não dono, sem BYPASSRLS), habilite e FORCE o RLS, escreva as políticas.
6. Implemente o pipeline da requisição: autenticar -> resolver tenant pela sessão -> abrir transação -> definir a configuração de tenant -> executar consultas -> commit.
7. Adicione a guarda no ORM (escopo padrão ou client extension) como segunda camada.
8. Torne chaves de cache, jobs de fila, caminhos de arquivo, filtros de busca e campos de log cientes do tenant.
9. Escreva os testes de isolamento (veja as Regras) e rode-os no CI.
10. Documente os procedimentos de onboarding, exportação e offboarding e implemente-os como jobs testados.

## Regras

### Escolha do modelo
1. Use por padrão banco e schema compartilhados com coluna `tenant_id` em toda tabela com escopo (modelo pool): menor custo, migrations mais simples, melhor densidade. Use quando os tenants são muitos, pequenos e com contratos parecidos.
2. Use schema-por-tenant (um schema PostgreSQL por tenant no mesmo banco) quando tenants precisam de restauração por tenant ou personalização leve e há menos que algumas centenas de tenants; o custo são migrations que rodam em todo schema e inchaço do catálogo conforme os schemas crescem.
3. Use banco-por-tenant (silo) para tenants que exigem por contrato ou lei (residência de dados, chaves de criptografia dedicadas, backup/restauração independentes, tenants muito grandes ou muito barulhentos); automatize provisionamento e migrations desde o primeiro dia.
4. Híbrido é normal: pool para a maioria, silo para tenants premium ou regulados. Projete o roteador de tenants (`tenant_id` -> conexão) desde o início para poder mover um tenant depois.
5. Nunca crie tabelas separadas por tenant dentro de um schema (table-per-tenant) nem adicione colunas para um tenant; modele campos personalizados em tabela lateral ou JSONB tipado.
6. Registre a decisão, a quantidade esperada de tenants e o gatilho que a muda (por exemplo "mover um tenant para banco próprio acima de 20% da carga total ou por pedido contratual").

### Modelo de dados
7. Adicione `tenant_id uuid NOT NULL REFERENCES tenants(id)` em toda tabela com escopo, inclusive tabelas filhas, mesmo que alcançáveis pelo pai; isso simplifica RLS e indexação e evita vazamentos por join.
8. Torne toda constraint única e todo índice cientes do tenant: `UNIQUE (tenant_id, cpf)`, `UNIQUE (tenant_id, slug)`, `INDEX (tenant_id, created_at)`. Um único global em chave de negócio deixa um tenant detectar dado de outro por colisão e impede duplicatas legítimas.
9. Use chaves estrangeiras compostas para que uma linha filha não referencie um pai de outro tenant: pai `UNIQUE (tenant_id, id)`, filho `FOREIGN KEY (tenant_id, patient_id) REFERENCES patients (tenant_id, id)`.
10. Coloque `tenant_id` primeiro em índices compostos usados por consultas com escopo de tenant; considere particionar por hash de tenant só depois de medir.
11. Mantenha tabelas de referência globais (catálogos) sem dados de tenant; mantenha com escopo os catálogos editáveis pelo tenant.
12. Usuários que pertencem a vários tenants (um médico que atende em duas clínicas) são uma linha global em `users` mais uma linha com escopo em `memberships(tenant_id, user_id, role)`; o tenant ativo é escolhido por sessão.

### Row Level Security (PostgreSQL)
13. Habilite RLS em toda tabela com escopo e também `FORCE ROW LEVEL SECURITY`, porque donos de tabela ignoram as políticas por padrão; superusuários e papéis com BYPASSRLS sempre ignoram.
14. Conecte a aplicação com um papel que não seja superusuário, nem dono da tabela, nem BYPASSRLS; use outro papel dono para migrations. Mantenha um papel separado e auditado para suporte ou back-office.
15. Escreva uma política por tabela com as duas cláusulas: `USING (tenant_id = current_setting('app.tenant_id', true)::uuid) WITH CHECK (tenant_id = current_setting('app.tenant_id', true)::uuid)`. Com `missing_ok = true` uma configuração ausente vira NULL, então a política não casa com nada (falha fechada) em vez de dar erro ou vazar.
16. Defina o tenant por transação com `SELECT set_config('app.tenant_id', $1, true)` (terceiro argumento true = local à transação), nunca com `SET` de sessão em conexão com pool: uma conexão reutilizada pode carregar o valor do tenant anterior. É obrigatório atrás do PgBouncer em modo transaction.
17. Mantenha as políticas simples (comparação direta com a coluna da própria linha); evite sub-SELECTs em outras tabelas nas políticas por causa de desempenho e anomalias de concorrência. Indexe `tenant_id` para o predicado da política ser barato.
18. Lembre que o RLS não governa checagens de integridade referencial, TRUNCATE nem REFERENCES, e que SELECT/UPDATE/DELETE bloqueados devolvem zero linhas em silêncio, enquanto INSERT bloqueado gera erro; os testes devem esperar isso.
19. Views rodam com os direitos do dono da view por padrão; crie views de tenant com `security_invoker = true` (PostgreSQL 15+) ou evite views para dados com escopo.
20. O RLS é a rede de segurança, não a única camada: continue filtrando por tenant nas consultas para que os planos usem os índices.

### Camada de aplicação
21. Resolva o tenant uma vez, em middleware, a partir da sessão ou claim de token verificados (ou de um subdomínio verificado que depois é confrontado com a sessão); guarde em contexto por requisição (AsyncLocalStorage no Node). Nunca aceite `tenantId` do corpo ou da query string para escopo; se o cliente enviar um, compare com a sessão e rejeite se divergir com 403/404.
22. Envolva o acesso a dados em uma única função que abre transação, define `app.tenant_id` e entrega um cliente transacional; deixe o cliente sem escopo indisponível ao código de funcionalidades (não exportado, ou banido por lint).
23. Adicione uma guarda no ORM como segunda camada: uma client extension do Prisma que injeta `where: { tenantId }` em leituras e escritas e define `tenantId` nas criações, lançando erro se não houver tenant no contexto. SQL puro (`$queryRaw`) ignora isso, então passe o SQL puro também pelo wrapper transacional e revise-o.
24. Devolva 404, não 403, para o id de outro tenant, para não confirmar que ele existe; use ids não adivinháveis (UUID).
25. Operações entre tenants (admin da plataforma, cobrança, migrations) usam caminho de código e papel distintos e auditados, com cada uso registrado.

### Sistemas ao redor
26. Chaves de cache começam pelo tenant: `t:{tenantId}:v{schemaVersion}:patient:{id}`; nunca cacheie uma resposta compartilhada entre tenants a menos que seja realmente global (veja `cache`).
27. Mensagens de fila e jobs em background carregam `tenantId`; o worker define o contexto de tenant antes de tocar o banco exatamente como uma requisição. Filas de dead-letter e retentativas mantêm o tenant.
28. Arquivos ficam sob um prefixo de tenant (`tenants/{tenantId}/...`) no armazenamento de objetos; sirva por URLs assinadas de curta duração emitidas após checagem de tenant; use chaves de criptografia por tenant quando contratos exigirem.
29. Índices de busca filtram por tenant no servidor (filtro de tenant ou token de tenant assinado), nunca por filtros enviados pelo cliente (veja `busca`).
30. Logs, traces e métricas incluem `tenant_id` como campo (não é dado pessoal) para depuração e atribuição de vizinho barulhento; nunca registre conteúdo clínico.
31. E-mail, webhooks e exportações usam remetente/marca/segredos específicos do tenant; nunca compartilhe segredo de assinatura de webhook entre tenants.

### Vizinhos barulhentos
32. Aplique limites de taxa e cotas por tenant na borda da API (por exemplo requisições por minuto, exportações simultâneas, tamanho de upload) e concorrência de jobs por tenant nas filas.
33. Defina `statement_timeout` para o papel da aplicação, limite o uso do pool por tipo de requisição e rode relatórios e exportações pesados em réplica de leitura ou fila de baixa prioridade.
34. Acompanhe o uso por tenant (consultas, linhas, armazenamento, jobs) para ver quem é pesado e movê-lo a um silo quando o gatilho da regra 6 disparar.

### Testes que provam o isolamento
35. Mantenha uma fixture com pelo menos dois tenants com dados sobrepostos (mesmo CPF, mesmo slug) e, para cada endpoint e job, afirme que as credenciais do tenant B não conseguem ler, atualizar nem apagar registros do tenant A (esperar 404 e dados inalterados).
36. Adicione testes no nível do banco que conectam com o papel da aplicação, com o tenant A definido, e afirmam que `SELECT`, `UPDATE`, `DELETE` e `INSERT` em linhas do tenant B devolvem zero linhas ou falham; afirme também que, sem tenant definido, toda tabela com escopo devolve zero linhas.
37. Adicione um teste de schema que falha quando uma tabela não tem `tenant_id` e não está na lista de globais permitidas, quando o RLS não está habilitado e forçado em tabela com escopo, ou quando um índice único não tem `tenant_id`.
38. Adicione testes para chaves de cache, jobs de fila e URLs de arquivo dos dois tenants. Rode tudo isso no CI em todo pull request.

### Exportação e exclusão
39. Forneça um job de exportação do tenant (todas as linhas de todas as tabelas com escopo mais arquivos, em formatos abertos como JSON/CSV e anexos originais) que rode sob o contexto do tenant, com limite de taxa e registro, entregue por link assinado e com expiração.
40. Offboarding é um procedimento documentado e confirmado: fim do contrato -> período somente leitura -> exportação entregue -> checagem de retenção -> exclusão ou anonimização -> certificado de exclusão. Mostre ao usuário o que será apagado e aguarde confirmação explícita; backups expiram segundo um cronograma declarado.
41. Para dados clínicos verifique a retenção legal antes de apagar: a lei brasileira fixa ao menos 20 anos a partir do último registro para prontuários (Lei 13.787/2018 art. 6), e a LGPD permite manter dados para cumprir obrigação legal (art. 16). Confirme com assessoria jurídica quem é controlador e quem é operador dos dados da clínica e registre a decisão em contrato.
42. Apagar um tenant em banco compartilhado deve ser um job testado (em lotes, filtrado por tenant, na ordem das FKs) e nunca depender de `ON DELETE CASCADE` a partir de `tenants`.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | O modelo de tenancy está documentado com motivo e gatilho de saída | Procurar ADR/doc | medium |
| 2 | Toda tabela com escopo tem `tenant_id NOT NULL` com FK | Consultar `information_schema.columns` contra a lista de tabelas | critical |
| 3 | RLS habilitado e forçado nas tabelas com escopo | `SELECT relname, relrowsecurity, relforcerowsecurity FROM pg_class` | critical |
| 4 | O papel da aplicação não é superusuário, dono nem BYPASSRLS | `SELECT rolsuper, rolbypassrls FROM pg_roles WHERE rolname = ...`; checar donos das tabelas | critical |
| 5 | Políticas têm USING e WITH CHECK e falham fechadas quando o tenant não está definido | Ler `pg_policies`; rodar uma consulta sem a configuração | critical |
| 6 | A configuração de tenant é local à transação (`set_config(..., true)`), segura com o pooler | Ler o wrapper de acesso a dados; checar o modo do pooler | critical |
| 7 | O tenant vem da sessão, não de entrada do cliente | Grep `tenantId` em controllers/handlers | critical |
| 8 | O cliente de banco sem escopo não pode ser usado por código de funcionalidades | Checar exports/regras de lint | high |
| 9 | Caminhos de SQL puro têm escopo | Grep `$queryRaw`, `$executeRaw`, `query(` | high |
| 10 | Todas as constraints únicas e índices incluem `tenant_id` | Inspecionar `pg_indexes` | high |
| 11 | FKs compostas impedem referências entre tenants | Inspecionar FKs de tabelas filhas | high |
| 12 | Chaves de cache incluem tenant e versão | Grep nos construtores de chave de cache | high |
| 13 | Jobs e mensagens de fila carregam e restauram o contexto de tenant | Ler produtores e workers | high |
| 14 | Caminhos de arquivo e URLs assinadas têm escopo de tenant e expiram | Ler código de armazenamento | high |
| 15 | Consultas de busca são filtradas por tenant no servidor | Ler cliente/gateway de busca | critical |
| 16 | Logs e métricas levam `tenant_id`; sem dado clínico em logs | Inspecionar config do logger e amostras | medium |
| 17 | Existem limites de taxa e cotas por tenant | Ler config de gateway/middleware | medium |
| 18 | Existem testes de isolamento (API, papel de banco, schema) rodando no CI | Olhar pastas de teste e CI | high |
| 19 | O caminho admin entre tenants é separado, auditado e raro | Ler código admin e log de auditoria | high |
| 20 | A exportação de tenant está implementada e testada | Rodar em um tenant de fixture | medium |
| 21 | Existe procedimento de exclusão de tenant que respeita retenção e exige confirmação | Ler runbook/job | high |
| 22 | Views, views materializadas e funções não contornam o RLS | Checar `security_invoker`, funções SECURITY DEFINER | high |
| 23 | O id de outro tenant devolve 404 e sem diferenças de tempo reveladoras | Teste manual com dois tenants | low |

## Plano: o que este departamento entrega
- **foundation:** ADR de tenancy; tabelas tenants e memberships; `tenant_id` em todas as tabelas com escopo, com índices únicos começando pelo tenant e FKs compostas; papéis de aplicação e de migration; RLS habilitado e forçado; middleware de requisição e wrapper de acesso a dados; testes de isolamento com dois tenants no CI; convenções de chave de cache, job e arquivo cientes do tenant.
- **mvp:** guarda no ORM; limites de taxa por tenant; job de exportação do tenant; automação de onboarding (criar tenant, popular dados de referência, primeiro admin); logs com `tenant_id`; teste de schema que bloqueia tabelas sem escopo.
- **growth:** medição de uso por tenant e alertas de vizinho barulhento; opção de silo para tenants grandes ou regulados (roteador de tenants); job de offboarding com checagem de retenção e certificado de exclusão; chaves de criptografia por tenant; auditoria periódica de isolamento e teste de intrusão.

Decisões que o usuário normalmente precisa tomar: pool vs schema vs banco por tenant (recomendação: pool com RLS, mais um roteador para que um tenant possa ir para banco próprio); se um usuário pode pertencer a várias clínicas (recomendação: sim, via memberships); residência de dados e chaves por tenant (recomendação: adiar até um contrato exigir); quem é o controlador dos dados do paciente. Depende de `modelar-banco` (colunas e chaves), `migracoes-banco` (implantar `tenant_id`), `auth` (a sessão carrega tenant e papel), `cache`, `busca`, `lgpd` (papéis na LGPD, retenção) e `trilha-auditoria` (log de auditoria).

## Anti-padrões
- Filtrar por tenant só nos controllers: adicione RLS e guarda no ORM.
- `tenantId` lido de header ou corpo para escopo: tire da sessão.
- RLS habilitado enquanto a app conecta como dono da tabela ou superusuário: não faz nada, em silêncio.
- `SET app.tenant_id` em conexão de sessão com pool: use `set_config` local à transação.
- Índice único global em CPF/e-mail/slug: dê escopo por tenant (a unicidade do e-mail de login pertence, por desenho, à tabela global `users`).
- Chaves de cache ou payloads de job sem tenant: inclua tenant e versão.
- Schema-por-tenant escolhido para 10.000 tenants minúsculos: catálogo e migrations viram o gargalo.
- Apagar um tenant com `ON DELETE CASCADE`: use um job de offboarding auditado e confirmado.

## Passagens de bastão
- De `modelar-banco`: a lista de tabelas com escopo/globais e a estratégia de chaves.
- Para `migracoes-banco`: adicionar `tenant_id` em tabelas populadas (anulável, backfill, NOT NULL) e frotas de migrations por tenant.
- Para `cache` e `busca`: chaves e filtros cientes do tenant.
- Para `auth`: a sessão deve carregar tenant e memberships.
- Para `lgpd` e `trilha-auditoria`: papéis de controlador/operador na LGPD, retenção, registro de auditoria.
- Para `observabilidade` e `backup-recuperacao`: métricas por tenant, alertas de limite de taxa, backups e restauração por tenant.

## Fontes
- [AWS: SaaS Tenant Isolation Strategies](https://docs.aws.amazon.com/whitepapers/latest/saas-tenant-isolation-strategies/saas-tenant-isolation-strategies.html) — vocabulário silo, pool e bridge e camadas de isolamento (a página obtida era só a introdução; as definições de modelo aqui também seguem o enquadramento conhecido do whitepaper; ver perguntas em aberto).
- [Azure Architecture Center: Multitenant data approaches](https://learn.microsoft.com/en-us/azure/architecture/guide/multitenant/approaches/storage-data) — trade-offs de banco compartilhado, sharding e banco dedicado, antipadrão de tabela por tenant, offboarding de tenant, vizinhos barulhentos.
- [PostgreSQL docs: Row Security Policies](https://www.postgresql.org/docs/current/ddl-rowsecurity.html) — negação por padrão, USING/WITH CHECK, bypass por dono e BYPASSRLS, FORCE, bypass da integridade referencial, cuidados de desempenho.
- [PostgreSQL docs: System administration functions](https://www.postgresql.org/docs/current/functions-admin.html) — flag local à transação do `set_config` e `current_setting` com `missing_ok`.
- [AWS Database Blog: Multi-tenant data isolation with PostgreSQL Row Level Security](https://aws.amazon.com/blogs/database/multi-tenant-data-isolation-with-postgresql-row-level-security/) — padrão de variável de sessão, papel da app sem dono/BYPASSRLS, armadilhas de pooler, comportamento de filtragem silenciosa.
- [Meilisearch docs: Tenant tokens](https://www.meilisearch.com/docs/learn/security/multitenancy_tenant_tokens) e [Typesense docs: Scoped search keys](https://typesense.org/docs/29.0/api/api-keys.html) — escopo de tenant assinado no servidor para busca.
- [Lei 13.787/2018](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm) — retenção mínima de 20 anos a partir do último registro para prontuários.
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — eliminação e conservação permitida (art. 16), direitos do titular (art. 18).
