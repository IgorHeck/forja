> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/migracoes-banco/SKILL.md`; este texto nunca é carregado pelo Claude.

# Migrations de Banco de Dados

Este departamento é dono de como uma mudança de schema chega a um banco que já tem dados e usuários. O resultado garantido: toda mudança é pequena, revisada, testada em banco limpo, compatível com a versão do código que roda antes e depois do deploy, segura locks por milissegundos e tem um caminho de volta documentado.

## Quando usar
- Adicionar, alterar, renomear ou remover tabelas, colunas, índices ou constraints.
- Fazer backfill ou transformar dados existentes.
- Configurar ferramenta de migration, checagens de CI ou estratégia de seeds.
- Revisar um pull request com migration.

**Não serve para:** decidir como o schema deve ser (`modelar-banco`); o pipeline de deploy em si; exercícios de backup e restauração (`backup-recuperacao`).

## Modos
- **build** — escreve a(s) migration(ões) como sequência de passos seguros, o script de backfill, as notas de rollback e a checagem de CI
- **review** — audita migrations e a prática de migrations em um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de migrations de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. Código antigo e código novo rodam ao mesmo tempo durante um deploy, então toda migration precisa funcionar com as duas versões da aplicação.
2. Quebre mudanças arriscadas em vários deploys pequenos (expand, migrate, contract) em vez de um passo "esperto".
3. Uma migration que espera por lock é uma indisponibilidade: DDL na fila bloqueia toda consulta seguinte na tabela. Falhe rápido e tente de novo.
4. Roll forward é a recuperação normal; ainda assim um plano de rollback precisa existir e estar escrito antes de executar.
5. Dado de produção não é massa de teste: tudo que apaga, reescreve ou trava dados reais é mostrado ao usuário e confirmado antes.

## Fluxo de trabalho (build)
1. Leia o Project Profile (motor e versão, ORM, hospedagem, pooler, tamanho das tabelas, método de deploy). Pergunte só o que faltar; tamanhos importam, então peça a contagem de linhas das tabelas afetadas.
2. Classifique a mudança pelas Regras (aditiva, destrutiva, com reescrita, com lock). Resultado: lista de passos, cada um marcado como seguro ou arriscado.
3. Escreva a(s) migration(ões) de expand: aditivas e retrocompatíveis.
4. Escreva a mudança na aplicação que grava nos dois formatos ou lê ambos, se há movimentação de dados.
5. Escreva o backfill como job separado, retomável e em lotes (não dentro da migration de schema).
6. Escreva a migration de contract (remover coluna/tabela antiga, adicionar a constraint final) para sair em uma release posterior.
7. Para cada migration adicione: configurações de lock/timeout, a nota de down ou roll forward, e como foi testada.
8. Rode em banco limpo e em uma cópia com volume realista; rode o teste de migration no CI.
9. Mostre ao usuário o SQL exato, as tabelas afetadas com tamanhos, o nível de lock esperado e o plano de rollback; aguarde confirmação explícita antes de tocar na produção.
10. Depois de rodar, verifique (contagem de linhas, `\d`, índices inválidos, planos de consulta, taxa de erro) e registre o resultado no pull request.

## Regras

### Expand e contract
1. Nunca renomeie nem remova coluna, tabela ou tipo na mesma release que deixa de usá-lo. Sequência: expand (adicionar o novo) -> deploy de código que grava nos dois e lê o antigo -> backfill -> deploy de código que lê o novo -> parar de gravar no antigo -> contract (remover o antigo) em release posterior.
2. Nunca altere o tipo de uma coluna "no lugar" em tabela grande (reescreve a tabela sob lock ACCESS EXCLUSIVE). Adicione coluna nova, grave nas duas, faça backfill, troque as leituras, remova a antiga.
3. Remova uma coluna em dois passos: primeiro faça o deploy de código que não lê nem grava mais nela (e mande o ORM ignorá-la), depois remova em uma migration posterior.
4. O Prisma gera DROP + ADD para um campo renomeado, o que destrói dados: sempre gere com `prisma migrate dev --create-only`, leia o SQL e troque pelos passos de expand/contract (ou, no mínimo, `RENAME COLUMN` quando a app está parada ou compatível).
5. Campos obrigatórios novos: adicione anulável (ou com default constante), faça backfill e só então imponha NOT NULL (veja abaixo). Nunca adicione coluna obrigatória sem default em tabela com linhas.

### Locks e timeouts
6. Conheça o lock antes de rodar: a maioria das formas de `ALTER TABLE` pega ACCESS EXCLUSIVE, que bloqueia até SELECT; esperar por ele também bloqueia toda consulta enfileirada atrás.
7. No topo de toda migration de DDL defina `SET lock_timeout = '5s'` (2-10 s é típico; escolha abaixo do timeout de consulta da própria app) e tente de novo em momento calmo se falhar; nunca deixe DDL esperando indefinidamente.
8. Defina `statement_timeout` alto ou desligado só para o papel ou sessão de migration (`SET statement_timeout = 0` dentro da migration), nunca globalmente no `postgresql.conf`; mantenha `statement_timeout` baixo para o papel da aplicação. Defina `idle_in_transaction_session_timeout` para o papel da aplicação, para que uma transação esquecida não segure o DDL.
9. Mantenha transações de DDL curtas e um comando arriscado por migration; não misture backfill de dados e DDL que pega lock na mesma transação.
10. Crie no máximo uma chave estrangeira por transação para não travar várias tabelas ao mesmo tempo.

### Índices
11. Crie índices em tabelas populadas com `CREATE INDEX CONCURRENTLY` (não bloqueia escritas, faz duas varreduras e não roda dentro de bloco de transação); remova com `DROP INDEX CONCURRENTLY`.
12. No Prisma, edite o `migration.sql` gerado (ou use migration escrita à mão) para adicionar `CONCURRENTLY`, e deixe esse comando sozinho no arquivo, porque a migration roda em bloco de transação a menos que a ferramenta o desative.
13. Depois de uma construção concorrente, verifique falha: fica um índice `INVALID` (`\d tabela` mostra INVALID, ou `pg_index.indisvalid = false`). Remova e reconstrua; um índice inválido ainda custa overhead de escrita.
14. Para índices únicos, verifique duplicatas antes (`SELECT col, count(*) ... HAVING count(*) > 1`); uma construção única concorrente que falha pode deixar um índice inválido que ainda impõe unicidade.
15. Em tabelas particionadas, construa por partição de forma concorrente e depois o índice do pai de forma não concorrente.

### Constraints
16. NOT NULL em coluna existente: adicione `CHECK (col IS NOT NULL) NOT VALID`, rode `VALIDATE CONSTRAINT` (lock mais leve, sem bloquear escritas), depois `ALTER COLUMN SET NOT NULL` (o PostgreSQL pula a varredura porque um CHECK válido já prova), depois remova o CHECK.
17. Chave estrangeira em tabela populada: `ADD CONSTRAINT ... FOREIGN KEY ... NOT VALID`, depois `VALIDATE CONSTRAINT` em migration separada; indexe antes a coluna referenciadora (de forma concorrente).
18. CHECK e UNIQUE em tabela populada seguem o mesmo padrão NOT VALID/VALIDATE ou construir o índice antes (`ADD CONSTRAINT ... UNIQUE USING INDEX`).
19. Adicionar coluna com DEFAULT constante (não volátil) é rápido no PostgreSQL moderno (11+); default volátil (`clock_timestamp()`, `gen_random_uuid()` como default em coluna existente), coluna gerada armazenada ou coluna identity reescreve a tabela inteira: evite em tabelas grandes e faça backfill.

### Backfills
20. Rode backfills como job separado e retomável, fora da transação de schema, em lotes (comece com 1.000-10.000 linhas por faixa de chave primária, cada lote em transação curta própria, pausa de 50-500 ms, ajustável), e mantenha cada consulta abaixo de cerca de 1 segundo.
21. Torne o backfill idempotente (`WHERE new_col IS NULL`), registre o progresso, permita pausar/retomar e observe lag de replicação, CPU e esperas de lock durante a execução; pare diante de alerta.
22. Nunca rode um único `UPDATE tabela SET ...` sobre milhões de linhas: cria uma transação gigante, incha a tabela e pode travar réplicas.
23. Verifique o backfill com uma consulta de contagem (linhas ainda NULL = 0) antes do passo de contract e mantenha a gravação dupla até verificar.

### Reversibilidade e recuperação
24. Toda migration tem reverso documentado: um script `down` ou uma nota de "roll forward" dizendo qual migration corretiva usar. Passos destrutivos (drop de coluna/tabela) são irreversíveis, então faça backup/snapshot antes e entregue-os separados, depois que o código parou de usar o objeto.
25. Prefira roll forward em produção (uma nova migration que corrige o problema) a rodar `down`; teste o `down` só em desenvolvimento e no CI.
26. Antes de qualquer migration destrutiva em produção confirme que existe backup recente restaurável (veja `backup-recuperacao`) e registre o horário dele no pull request.
27. Nunca edite uma migration que já rodou em qualquer ambiente compartilhado; adicione uma nova. O Prisma avisa quando migrations aplicadas foram modificadas.

### Ferramentas e ambientes
28. Em produção aplique migrations com comando não interativo no pipeline (`prisma migrate deploy`, não `migrate dev`, que pode resetar dados e precisa de shadow database). Rode uma vez por deploy, antes de a nova versão da aplicação subir, a partir de um único job para evitar runners concorrentes (o Prisma usa um advisory lock com timeout de 10 s).
29. Use um papel de banco separado para migrations (dono dos objetos) e um papel restrito para a aplicação (sem DDL, sem BYPASSRLS).
30. Se há pooler (PgBouncer) em modo transaction, rode as migrations por conexão direta; configurações de sessão e advisory locks não sobrevivem ao pooling.
31. Mantenha os arquivos de migration no controle de versão, ordenados, uma preocupação por arquivo, com nome descritivo (`20260301_add_appointments_status_check`).

### Seeds, fixtures e testes
32. Separe três coisas: dados de referência necessários em todo ambiente (especialidades, papéis, planos) vão em seed idempotente que roda com as migrations (`INSERT ... ON CONFLICT DO NOTHING`); dados de exemplo de desenvolvimento vão em seed só de dev; dados de teste vão em fixtures/factories criadas pelo próprio teste.
33. Nunca coloque dados pessoais ou de pacientes reais em seeds ou fixtures; gere dados falsos (CPFs falsos de formato válido).
34. O CI deve construir um banco limpo do zero aplicando todas as migrations em ordem e falhar se o schema resultante diferir do schema do ORM (`prisma migrate diff --from-migrations ... --to-schema-datamodel ... --exit-code`, ou a checagem de drift da sua ferramenta).
35. O CI também deve aplicar a nova migration em banco carregado com volume realista (snapshot anonimizado ou linhas geradas) e reportar duração e esperas de lock; falhar acima de um orçamento (por exemplo 3 minutos para migration comum).
36. Adicione aos checks do pull request um linter estático de operações inseguras (`squawk` para SQL PostgreSQL, ou `strong_migrations` em Rails).

### Confirmação em produção
37. Antes de rodar em produção mostre: o SQL exato, tabelas e contagem de linhas, nível de lock, duração esperada, plano de rollback, horário do backup. Depois peça um "go" explícito. Nunca rode automaticamente no merge uma migration destrutiva ou de lock longo sem esse passo de aprovação (use ambiente protegido ou aprovação manual no pipeline).

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Nenhum rename/drop/troca de tipo é combinado com a release de código que deixa de usá-lo | Ler a migration e o diff do PR juntos | critical para drop de coluna em uso, senão high |
| 2 | Renames gerados pelo Prisma foram reescritos (sem DROP COLUMN + ADD COLUMN para rename) | grep em `migration.sql` por DROP COLUMN ao lado de ADD COLUMN | critical |
| 3 | Índices em tabelas populadas usam CONCURRENTLY, em migration própria | grep por `CREATE INDEX` sem CONCURRENTLY em tabelas existentes | high |
| 4 | NOT NULL é adicionado via CHECK NOT VALID -> VALIDATE -> SET NOT NULL | Ler o SQL atrás de `SET NOT NULL` em colunas existentes | high |
| 5 | FKs em tabelas populadas usam NOT VALID e depois VALIDATE; coluna referenciadora indexada | Ler o SQL | high |
| 6 | `lock_timeout` definido para DDL; sem esperas ilimitadas | grep `lock_timeout` na migration ou na config da ferramenta | high |
| 7 | Sem default volátil nem reescrita de tipo em tabela grande | Ler ADD COLUMN/ALTER TYPE e tamanhos das tabelas | high |
| 8 | Backfills em lotes, retomáveis e fora da transação de DDL | Ler código/SQL do backfill | high |
| 9 | Toda migration tem script down ou nota de roll forward | Procurar notas no arquivo/PR | medium |
| 10 | Migrations destrutivas são precedidas de backup registrado | Checar descrição do PR / runbook | critical |
| 11 | Produção usa `migrate deploy` (ou equivalente), nunca `migrate dev`/`db push` | Ler pipeline e scripts do package | critical |
| 12 | Migrations rodam uma vez por deploy, de um job, antes da app subir | Ler pipeline | medium |
| 13 | Papel de migration difere do papel da aplicação; a app não executa DDL | Checar grants/strings de conexão | medium |
| 14 | Migrations usam conexão direta quando há pooler em modo transaction | Checar `directUrl`/conexão de migration | medium |
| 15 | O CI constrói banco limpo a partir de todas as migrations e checa drift | Ler workflow do CI | high |
| 16 | O CI mede uma nova migration em volume realista de dados | Ler workflow/docs do CI | medium |
| 17 | Migrations aplicadas nunca foram editadas | `git log --follow` em arquivos antigos de migration | high |
| 18 | Seeds são idempotentes; dados de referência separados dos de dev | Rodar o seed duas vezes | medium |
| 19 | Sem dados pessoais reais em seeds, fixtures ou dumps usados por devs | Inspecionar seeds e dumps | critical |
| 20 | Um linter de migrations inseguras roda nos pull requests | Checar CI | low |
| 21 | Falhas de construção concorrente de índice são detectadas (sem índices INVALID) | `SELECT indexrelid::regclass FROM pg_index WHERE NOT indisvalid` | medium |
| 22 | Execuções em produção exigem aprovação explícita para migrations destrutivas/longas | Ler environments do pipeline | high |

## Plano: o que este departamento entrega
- **foundation:** ferramenta de migration escolhida e configurada (Prisma Migrate por padrão); papéis separados de migration e app; passo `migrate deploy` no pipeline antes de a app subir; job de CI que constrói banco limpo e checa drift; seed idempotente de dados de referência; política escrita de migrations (as regras desta skill em forma curta) no guia de contribuição.
- **mvp:** linter de migrations inseguras no CI; template de PR de expand/contract; helper de backfill em lotes; ensaio da migration em cópia anonimizada; runbook para migration que falhou e para rollback.
- **growth:** orçamento de duração de migration no CI com dados do tamanho de produção; detecção automática de índices INVALID e locks longos; calendário de mudanças zero-downtime para as maiores tabelas; migrations cientes de partições.

Decisões que o usuário normalmente precisa tomar: se migrations rodam automaticamente no deploy ou após aprovação manual (recomendação: automático para mudanças aditivas e aprovação manual para qualquer coisa destrutiva ou com lock); janela de manutenção ou zero-downtime nas primeiras releases (recomendação: regras de zero-downtime desde o dia um, pois o hábito é mais barato que o retrofit); como obter um banco de teste com volume realista sem dados reais de pacientes (recomendação: geração sintética). Depende do pipeline de CI (estágios e aprovações), de `backup-recuperacao` (backup pré-migration), de `modelar-banco` (o schema alvo) e de `multi-tenant` (migrations sobre muitos schemas ou bancos).

## Anti-padrões
- `prisma migrate dev` ou `db push` contra produção; use `migrate deploy`.
- Uma migration enorme que renomeia, faz backfill e adiciona constraints; divida em expand, backfill e contract.
- `UPDATE` da tabela inteira dentro da migration; use job em lotes.
- Criar índice sem CONCURRENTLY "porque a tabela hoje é pequena"; o que importa é o hábito.
- Editar uma migration antiga para "consertar"; adicione uma nova.
- Testar só em banco vazio; teste também com volume realista.
- Depender de migrations `down` em produção; planeje roll forward e backups.
- Deixar o ORM sincronizar o schema automaticamente na subida da aplicação.

## Passagens de bastão
- De `modelar-banco`: o schema alvo e as constraints.
- Para o pipeline de CI (`github`, se o catálogo tiver): job de migration, teste em banco limpo, portão de aprovação para mudanças destrutivas.
- Para `backup-recuperacao`: snapshot antes de migrations destrutivas.
- Para `multi-tenant`: rodar uma migration em frotas de schema-por-tenant ou banco-por-tenant.
- Para `dados-teste`: seeds e fixtures sem dados reais.

## Fontes
- [strong_migrations README](https://raw.githubusercontent.com/ankane/strong_migrations/master/README.md) — catálogo de operações inseguras e suas alternativas seguras (índices concorrentes, NOT NULL via check constraint, FKs NOT VALID, backfills em lotes, timeouts).
- [PostgreSQL docs: CREATE INDEX](https://www.postgresql.org/docs/current/sql-createindex.html) — comportamento de CONCURRENTLY, duas varreduras, fora de bloco de transação, índice INVALID em caso de falha.
- [PostgreSQL docs: ALTER TABLE](https://www.postgresql.org/docs/current/sql-altertable.html) — níveis de lock de NOT VALID/VALIDATE, pular varredura em SET NOT NULL, regras de reescrita em ADD COLUMN com default, reescrita na troca de tipo.
- [PostgreSQL docs: Explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html) — conflitos do ACCESS EXCLUSIVE e comandos que o tomam.
- [PostgreSQL docs: Client connection defaults](https://www.postgresql.org/docs/current/runtime-config-client.html) — lock_timeout, statement_timeout, idle_in_transaction_session_timeout e o conselho de defini-los por papel ou sessão.
- [Stripe: Online migrations at scale](https://stripe.com/blog/online-migrations) — padrão de quatro passos com gravação dupla e mudanças incrementais.
- [GitLab: Migration style guide](https://docs.gitlab.com/ee/development/migration_style_guide.html) — regra de zero indisponibilidade, índices concorrentes, migrations de background em lotes, retentativas de lock, orçamentos de tempo, reversibilidade, uma FK por transação.
- [Prisma docs: Development and production workflows](https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production) — migrate dev vs deploy, shadow database, advisory lock.
- [Prisma docs: Customizing migrations](https://www.prisma.io/docs/orm/prisma-migrate/workflows/customizing-migrations) — `--create-only`, rename gera drop+add, conselho de expand e contract.
