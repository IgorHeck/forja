> Versão de leitura em português das regras `rules/sql/*.md`. As regras instaladas (em inglês) são as que o Claude carrega, só para arquivos `.sql`, migrações e schemas; este texto nunca é carregado.

# Regras de SQL, schema e migrações

## 1. Schema, consultas e migrações (`coding-style.md`) — estende `../common/coding-style.md` e `../common/performance.md`. Skills: `modelar-banco`, `migracoes-banco`, `multi-tenant`, `busca`. Agente revisor: `revisor-banco`.

### Schema
- Nomes: `snake_case`, tabelas no plural ou singular como o projeto já faz (seja consistente), chave primária `id`, chaves estrangeiras `<entidade>_id`, carimbos `criado_em`/`atualizado_em` (ou `created_at`/`updated_at`) como `timestamptz` em UTC.
- Toda chave estrangeira tem índice; unique constraints para chaves naturais (ex.: `(clinica_id, cpf)`); `NOT NULL` por padrão; `CHECK` para invariantes simples; enums como tabelas de domínio ou check constraints.
- Dinheiro como `numeric(12,2)` ou centavos inteiros; nunca `float`/`real`. Identificadores que saem do sistema como UUID (v7 preferido pela localidade no índice) quando os ids não podem ser adivinháveis.
- Tabelas multi-tenant levam `tenant_id`/`clinica_id`/`entidade_id` em toda linha, nos índices compostos e em toda consulta (Row Level Security no PostgreSQL quando a equipe adotar).
- Dados pessoais e de saúde: colunas/tabelas separadas que você consiga restringir, mascarar ou apagar (LGPD); nada de CPF ou dado de saúde em logs ou em colunas de texto livre usadas para busca sem necessidade.

### Consultas
- Só parâmetros (`$1`, `:id`, `?`) — nunca concatenação de texto.
- Selecione as colunas que precisa (nada de `SELECT *` no código da aplicação); pagine (keyset `WHERE id > $1 ORDER BY id LIMIT 50` para tabelas grandes, `LIMIT/OFFSET` para páginas pequenas).
- Confira `EXPLAIN (ANALYZE, BUFFERS)` de consultas novas em tabelas grandes; evite funções em colunas indexadas no `WHERE` (ou crie um índice de expressão); `ILIKE '%x%'` precisa de `pg_trgm` ou busca textual (skill `busca`).
- Transações curtas; `SELECT ... FOR UPDATE` (ou `version` otimista) para reservas e contadores; ordem de lock consistente para evitar deadlocks.

### Migrações
- Uma migração por mudança, imutável depois de aplicada em qualquer lugar compartilhado (Flyway `V<n>__descricao.sql`, changesets do Liquibase, migrações do Prisma/Alembic/EF); corrija para a frente com uma migração nova.
- Sem parada por expandir e contrair: acrescente a coluna anulável → publique o código que grava nas duas → preencha em lotes → acrescente a constraint `NOT VALID` e depois `VALIDATE` → troque as leituras → apague a coluna antiga depois.
- PostgreSQL: `CREATE INDEX CONCURRENTLY` (fora de transação) em tabelas grandes; defina `lock_timeout` nas migrações; nada de `ALTER TABLE ... ADD COLUMN ... DEFAULT volátil` que reescreve tabelas grandes.
- Passos destrutivos (`DROP`, `TRUNCATE`, `DELETE` de dados, estreitamento de tipo) só com plano de backup/restauração e confirmação explícita (`⚠ confirmar` na tarefa).
- Toda migração testada numa cópia com volume de produção quando a tabela for grande.

## 2. Segurança (`security.md`) — estende `../common/security.md`. Skills: `seguranca`, `multi-tenant`, `lgpd`, `trilha-auditoria`, `backup-recuperacao`.

- A aplicação conecta com um papel de privilégio mínimo (DML no seu schema, sem `SUPERUSER`, sem DDL em tempo de execução); migrações rodam com outro papel.
- SQL dinâmico dentro de funções/procedures usa `format('%I', ...)`/`quote_ident` para identificadores e `USING` para valores — nunca concatenação.
- Row Level Security (ou um filtro de tenant obrigatório em todo repository) para dados multi-tenant; testes provam que um usuário não lê linhas de outro tenant.
- Colunas sensíveis (dados de saúde, documentos) criptografadas em repouso quando exigido, acesso registrado (skill `trilha-auditoria`), excluídas ou mascaradas em réplicas de analytics.
- Nada de dados de produção em bancos de dev/teste sem anonimização (skill `dados-teste`).
- Backups criptografados, restauração testada numa agenda; comandos destrutivos em produção só por migrações revisadas ou runbooks, nunca digitados na hora.
