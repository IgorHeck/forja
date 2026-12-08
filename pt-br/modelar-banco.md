> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/modelar-banco/SKILL.md`; este texto nunca é carregado pelo Claude.

# Modelagem de Banco de Dados

Este departamento é dono da forma dos dados: tabelas, colunas, chaves, constraints e índices. O resultado garantido é um schema em que o próprio banco rejeita estados inválidos, toda chave estrangeira tem índice, e dinheiro, tempo e identificadores ficam em tipos que não corrompem os dados depois.

## Quando usar
- Começar um produto ou módulo novo e transformar regras de negócio em tabelas.
- Revisar um schema Prisma, DDL SQL ou diagrama ER antes de ir para produção.
- Escolher tipo de chave primária, comportamento de exclusão, estratégia de enum, colunas de auditoria ou uso de JSONB.

**Não serve para:** aplicar mudanças em um banco que já tem dados (`migracoes-banco`); isolar clientes entre si (`multi-tenant`, embora as regras da coluna `tenant_id` fiquem lá); índices de busca textual (`busca`); cache (`cache`).

## Modos
- **build** — produz a lista de entidades, relacionamentos, DDL ou schema Prisma, constraints, índices e um breve registro de decisões
- **review** — audita o modelo de dados de um sistema existente; a saída segue o Review Report de `../diretor/references/contract.md`
- **plan** — como chefe de modelagem de dados de um projeto novo; a saída segue o Department Plan do mesmo contrato

## Princípios centrais
1. O banco é a última linha de defesa. Se uma regra pode ser constraint (NOT NULL, CHECK, UNIQUE, FK), torne-a constraint; validação só na aplicação é conveniência, não garantia.
2. Modele o negócio, não a tela. Tabelas seguem substantivos e regras do domínio; telas mudam todo mês.
3. Normalize primeiro (3FN); desnormalize só com motivo medido e um responsável documentado pela cópia redundante.
4. Escolha tipos exatos e sem surpresa: `text`, `numeric`/centavos inteiros, `timestamptz`, `uuid`/`bigint`.
5. Deixe o futuro barato: passar de nullable para obrigatório e renomear é caro depois, então decida nulabilidade e nomes com cuidado agora.

## Fluxo de trabalho (build)
1. Leia o Project Profile; anote o motor e a versão do banco (isso decide a disponibilidade de `uuidv7()`, `NULLS NOT DISTINCT` etc.).
2. Liste entidades e regras em frases simples ("um agendamento pertence a uma clínica, um paciente e um profissional"). Resultado: lista de substantivos, verbos e cardinalidades.
3. Desenhe os relacionamentos: 1:N com FK no lado "muitos"; N:N com tabela de junção explícita (com colunas próprias quando o vínculo tem atributos, por exemplo `role`, `starts_at`).
4. Normalize até a 3FN e liste cada desnormalização deliberada com seu motivo.
5. Escolha chaves, tipos e nulabilidade por coluna usando as Regras abaixo.
6. Adicione constraints (NOT NULL, CHECK, UNIQUE, FK com ON DELETE explícito).
7. Adicione índices: um por FK e depois um por padrão de consulta conhecido; nenhum índice especulativo.
8. Adicione colunas de auditoria e ciclo de vida (`created_at`, `updated_at`, autor, soft delete só quando justificado).
9. Escreva o schema (SQL ou Prisma) e um registro de decisões: escolha de chave, política de exclusão, desnormalizações, campos JSONB.
10. Passe para `migracoes-banco` a primeira migration e para `multi-tenant` se mais de um cliente compartilha os dados.

## Regras

### Nomenclatura
1. Use `snake_case`, tabelas no plural (`appointments`), colunas no singular e `<tabela_singular>_id` para FKs (`patient_id`). No Prisma mantenha os models em PascalCase e mapeie com `@@map`/`@map` para o banco continuar em snake_case.
2. Nunca use palavras reservadas nem maiúsculas/minúsculas misturadas que obriguem aspas (`user`, `order`, `"Group"`). Prefira `users`, `orders`, `groups`.
3. Dê nomes explícitos e previsíveis a constraints e índices (`ck_payments_amount_positive`, `uq_patients_clinic_id_cpf`, `ix_appointments_patient_id`) para que migrations e mensagens de erro sejam legíveis.
4. Booleanos leem como predicados (`is_active`, `has_insurance`); timestamps terminam em `_at`, datas em `_on` ou `_date`.

### Chaves primárias
5. Dê a toda tabela uma chave primária substituta de uma coluna; mantenha identificadores de negócio (CPF, CNPJ, número de nota) como colunas UNIQUE, porque mudam, são corrigidos e podem não existir.
6. Use por padrão `uuid` gerado pelo banco (`uuidv7()` no PostgreSQL 18+, que é ordenado no tempo e amigável a índices; `gen_random_uuid()` é v4 aleatório e fragmenta índices B-tree em tabelas grandes) quando os ids aparecem em URLs ou são gerados por clientes ou vários serviços.
7. Use `bigint GENERATED ALWAYS AS IDENTITY` quando a tabela é interna, com muita escrita e os ids nunca saem do sistema. Nunca use `serial` nem `integer` de 32 bits em tabelas que podem passar de ~2 bilhões de linhas.
8. Nunca misture tipos de chave para o mesmo conceito (um `id` uuid numa tabela e bigint em outra); nunca exponha ids bigint sequenciais em URLs públicas sem checagem de autorização em todo acesso.
9. Exemplo Prisma: `id String @id @default(dbgenerated("uuidv7()")) @db.Uuid` (PostgreSQL 18+) ou `id BigInt @id @default(autoincrement())`.

### Tipos
10. Guarde dinheiro como inteiro na menor unidade (`amount_cents bigint`) mais `currency char(3)`, ou como `numeric(14,2)` para uma única moeda; nunca `float`/`double` e evite o tipo `money` do PostgreSQL (sem moeda, saída dependente de locale). Prisma: `Decimal @db.Decimal(14,2)` ou `BigInt`.
11. Use `timestamptz` para todo instante (`created_at`, `scheduled_at`); nunca `timestamp without time zone`. Datas sem hora (`birth_date`) em `date`. Armazene em UTC e converta nas pontas. Para um agendamento de clínica guarde também o nome da zona IANA (`America/Sao_Paulo`) se o horário local de parede importar.
12. Use `text` em vez de `varchar(n)` e imponha limites com `CHECK (char_length(name) <= 120)`; assim o limite pode mudar sem reescrever a tabela.
13. Guarde identificadores como CPF/CNPJ em `text` com CHECK de formato (só dígitos), nunca como inteiro (zeros à esquerda).
14. Use `boolean` com `NOT NULL DEFAULT false` em vez de booleano anulável; lógica de três estados pede um enum.

### Relacionamentos e chaves estrangeiras
15. Declare todo relacionamento como FK real; nunca dependa só da aplicação. Linhas órfãs sempre acabam sendo produzidas por ela.
16. Escolha o ON DELETE de cada relacionamento e escreva: `CASCADE` só para componentes que não existem sem o pai (itens de um pedido); `RESTRICT` (ou o padrão `NO ACTION`) para registros de negócio independentes (pacientes, faturas); `SET NULL` para vínculos opcionais (`assigned_to_id`). Nunca deixe isso para o padrão do ORM sem perceber.
17. Prefira `RESTRICT` mais um fluxo de exclusão deliberado na aplicação para dados regulados; um cascade a partir de um pai como `clinics` pode apagar prontuários em um único comando.
18. Use FKs compostas quando um filho precisa pertencer ao mesmo escopo do pai (`(clinic_id, patient_id)` referenciando `patients(clinic_id, id)`), para que vínculos entre tenants sejam impossíveis no próprio banco.
19. Para N:N use uma tabela de junção cuja chave primária é o par de FKs (ou chave substituta mais par UNIQUE).

### Constraints
20. Use `NOT NULL` por padrão; permita NULL só quando "desconhecido/não se aplica" é um estado real. Lembre que um CHECK passa quando a expressão é NULL, então combine CHECK com NOT NULL.
21. Codifique regras de domínio com CHECK: `amount_cents >= 0`, `ends_at > starts_at`, `status IN (...)`.
22. UNIQUE trata NULLs como distintos por padrão; use `NULLS NOT DISTINCT` (PostgreSQL 15+) ou um índice único parcial quando NULL deve colidir.
23. Para "único entre os ativos" use índice único parcial (`WHERE deleted_at IS NULL`). Para agendas sem sobreposição use constraint de exclusão (`EXCLUDE USING gist` com um range) em vez de checagem na aplicação.

### Índices
24. Indexe toda coluna de FK (o PostgreSQL não cria esses índices sozinho); o índice atende os joins e a varredura da tabela filha em DELETE/UPDATE do pai. O Prisma não os adiciona no PostgreSQL: declare `@@index([patientId])`.
25. Coloque colunas de igualdade primeiro e a coluna de intervalo/ordenação por último em índices compostos (`(clinic_id, status, starts_at)`); um composto atende seu prefixo à esquerda, então elimine índices simples que ele torna redundantes.
26. Use índices parciais para subconjuntos quentes (`WHERE status = 'scheduled'`, `WHERE deleted_at IS NULL`); o Prisma os suporta atrás do preview feature `partialIndexes` ou em migrations SQL manuais.
27. Não indexe sozinho booleanos de baixa seletividade nem "por garantia"; adicione um índice quando uma consulta no código ou o `EXPLAIN` mostrar necessidade, e remova os não usados (`pg_stat_user_indexes.idx_scan = 0` após um ciclo completo de negócio).
28. Todo UNIQUE e PRIMARY KEY já é um índice; não duplique.

### Enums versus tabelas de domínio
29. Use tabela de domínio com FK quando os valores são dados (especialidades, planos de saúde, tipos de procedimento) que usuários de negócio adicionam ou renomeiam, ou que carregam atributos.
30. Use `text` + CHECK, ou enum nativo, só para conjuntos pequenos e fechados que mudam com releases de código (`scheduled|confirmed|cancelled`). Enums nativos do PostgreSQL aceitam adicionar valores, mas não remover; prefira text + CHECK se o conjunto pode encolher. O `enum` do Prisma vira enum nativo.

### Auditoria, ciclo de vida e soft delete
31. Toda tabela tem `created_at timestamptz NOT NULL DEFAULT now()` e `updated_at timestamptz NOT NULL DEFAULT now()`; mantenha `updated_at` correto com trigger ou `@updatedAt` (o Prisma o define só no cliente, então escritas por SQL puro o ignoram).
32. Para entidades sensíveis ou regulamentadas adicione `created_by`/`updated_by` (FK para o usuário) ou uma tabela de auditoria separada, só de inserção (`entity, entity_id, action, actor_id, at, diff`), na qual o papel da aplicação pode fazer INSERT mas nunca UPDATE/DELETE.
33. Use soft delete (`deleted_at timestamptz`) só quando o negócio precisa de desfazer ou de retenção legal; ele custa um filtro em toda consulta, quebra UNIQUE simples e mantém dado pessoal vivo. Combine com índices únicos parciais e escopo padrão na camada de dados, e planeje exclusão definitiva ou anonimização para pedidos de titulares.
34. Prefira coluna de status mais tabela de histórico a soft delete quando o ciclo de vida tem mais de dois estados (cancelado, arquivado, mesclado).
35. Dados de prontuário têm retenção mínima legal (Brasil: ao menos 20 anos a partir do último registro, para prontuários em papel ou digitalizados, Lei 13.787/2018 art. 6); nunca crie um caminho de exclusão definitiva sem checagem de retenção. Confirme as regras vigentes com assessoria jurídica e as normas do CFM.

### JSONB
36. Use `jsonb` só para dados realmente sem schema ou opacos ao banco: payloads de terceiros, campos personalizados por tenant, feature flags, definições de formulário. Nunca para campos que você filtra, junta, soma ou valida regularmente; esses são colunas.
37. Indexe JSONB com GIN apenas para consultas de contenção que você realmente faz; para uma chave quente, indexe a expressão extraída ou promova-a a coluna.
38. Mantenha uma chave de versão (`"schema_version": 2`) e um CHECK (`jsonb_typeof(col) = 'object'`) nas colunas JSONB; valide o formato na aplicação com uma biblioteca de schema.

### Desnormalização
39. Desnormalize só depois de medir (`EXPLAIN (ANALYZE, BUFFERS)`) e prefira, nesta ordem: um índice, uma view, uma view materializada, uma coluna contador mantida por trigger, uma coluna copiada. Documente quem mantém cada cópia sincronizada e adicione uma consulta de reconciliação.
40. Guardar snapshots históricos de propósito (preço no momento da venda, nome do paciente em um documento assinado) não é desnormalização, é outro fato.

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Todo relacionamento é uma FK declarada | Comparar colunas `*_id` com as constraints no schema/DDL (`\d tabela`) | high |
| 2 | Toda coluna de FK tem índice | Consultar `pg_constraint` vs `pg_index`, ou varrer models Prisma atrás de `@@index` em escalares de relação | high |
| 3 | ON DELETE é explícito e justificado; sem CASCADE indevido em dados regulados | Ler definições de FK; listar cascades a partir de pais tenant/paciente | critical se o cascade pode apagar registros clínicos ou financeiros, senão medium |
| 4 | Dinheiro não é `float`/`double`/`money` | Grep nos tipos de colunas chamadas price, amount, total, fee | high |
| 5 | Todos os instantes usam `timestamptz` | Grep por `timestamp without time zone`, `DateTime` do Prisma sem `@db.Timestamptz` | medium |
| 6 | Estratégia de chave primária consistente e dimensionada para crescimento (sem `serial`/int4 em tabelas grandes) | Listar tipos de PK por tabela | medium |
| 7 | Identificadores de negócio (CPF, e-mail, nº da nota) são UNIQUE onde exigido | Conferir constraints únicas contra as regras | high |
| 8 | NOT NULL é o padrão; colunas anuláveis são justificadas | Contar colunas anuláveis por tabela, amostrar os motivos | low |
| 9 | CHECKs codificam regras óbvias de domínio (valores não negativos, ordem de datas) | Grep nos CHECKs; ler as regras de negócio | medium |
| 10 | Regras de unicidade com soft delete usam índices únicos parciais | Se existe `deleted_at`, inspecionar índices únicos | high |
| 11 | Soft delete é justificado e filtrado por padrão | Inspecionar a camada de dados atrás de escopo padrão | medium |
| 12 | Enum vs tabela de domínio combina com a frequência de mudança dos valores | Listar enums; ver se usuários de negócio editam os valores | low |
| 13 | Colunas JSONB guardam só dados sem schema; nenhuma filtrada rotineiramente | Grep em consultas com `->`/`->>` e colunas JSONB | medium |
| 14 | `created_at`/`updated_at` existem e `updated_at` é mantido | Inspecionar DDL; testar um UPDATE em SQL puro | low |
| 15 | Existe trilha de auditoria para entidades sensíveis e o papel da app não consegue reescrevê-la | Checar grants da tabela de auditoria | high |
| 16 | Nomenclatura consistente (snake_case, plural, `_id`, `_at`) e constraints nomeadas | Ler o schema | low |
| 17 | Índices compostos seguem igualdade-depois-intervalo e sem prefixos redundantes | Ler índices contra os padrões de consulta | low |
| 18 | Sem índices não usados ou duplicados | `pg_stat_user_indexes` (idx_scan = 0), definições duplicadas | low |
| 19 | Vínculos entre escopos são impossíveis (FK composta quando há escopo tenant/clínica) | Ler FKs de tabelas filhas de pais com escopo | high |
| 20 | Regras de retenção de dados regulados são respeitadas pelos caminhos de exclusão | Buscar código e jobs de delete/purge em tabelas clínicas | critical |
| 21 | O schema está documentado (registro de decisões ou diagrama ER) | Procurar docs junto ao schema | low |

## Plano: o que este departamento entrega
- **foundation:** lista de entidades e diagrama ER; decisão da estratégia de chave; convenção de nomes; DDL/schema Prisma das entidades centrais com FKs, constraints e índices de FK; colunas de auditoria; tabela de política de exclusão (uma linha por FK).
- **mvp:** índices para os primeiros padrões reais de consulta validados com `EXPLAIN`; tabelas de domínio populadas; tabela de auditoria para entidades sensíveis; revisão de CHECK/UNIQUE antes do lançamento.
- **growth:** revisão de uso de índices, decisão de particionamento ou arquivamento das maiores tabelas, views materializadas para relatórios, promoção de JSONB a colunas.

Decisões que o usuário normalmente precisa tomar: chaves UUIDv7 vs bigint (recomendação: UUIDv7 no PostgreSQL 18+; senão bigint identity mais uma coluna UUID pública); representação de dinheiro (recomendação: centavos inteiros mais moeda); soft delete vs tabela de histórico; enum nativo vs tabela de domínio. Depende de `multi-tenant` (colunas de escopo e FKs compostas), `migracoes-banco` (como o schema chega à produção), `lgpd` (retenção e exclusão) e `trilha-auditoria` (tabelas de auditoria).

## Anti-padrões
- Uma coluna JSONB gigante `settings`/`data` no lugar de colunas; promova as chaves consultadas a colunas.
- Tabelas EAV (entidade-atributo-valor) por "flexibilidade"; use colunas reais, JSONB tipado com versão, ou tabela de extensão por tenant.
- `status` como texto livre sem CHECK; adicione CHECK ou FK para tabela de domínio.
- FKs polimórficas (`owner_type` + `owner_id`) sem constraint; use uma FK anulável por alvo mais um CHECK de que exatamente uma está preenchida, ou tabelas de junção separadas.
- Excluir por cascade a partir de um pai de topo; use RESTRICT e um job explícito de offboarding.
- Guardar totais calculados sem dono; calcule na leitura ou mantenha por trigger com checagem de reconciliação.
- `NOT IN (subconsulta)` com colunas anuláveis; use `NOT EXISTS`.

## Passagens de bastão
- Para `migracoes-banco`: o schema aprovado e qualquer mudança em tabelas existentes (nunca aplicar direto).
- Para `multi-tenant`: quais tabelas têm escopo de tenant e quais são globais.
- Para `busca`: colunas que precisam de índices de texto completo ou trigram.
- Para `cache`: quais entidades são de leitura intensa e seguras para cachear.
- De `lgpd`: prazos de retenção e regras de exclusão a pedido do titular.

## Fontes
- [PostgreSQL docs: Constraints](https://www.postgresql.org/docs/current/ddl-constraints.html) — ações de ON DELETE, colunas de FK sem índice automático, semântica de NULL em CHECK/UNIQUE, NULLS NOT DISTINCT.
- [PostgreSQL docs: CREATE INDEX](https://www.postgresql.org/docs/current/sql-createindex.html) — regras e limites de índices parciais.
- [PostgreSQL docs: UUID type](https://www.postgresql.org/docs/current/datatype-uuid.html) — geração nativa de UUIDv4 e UUIDv7 (o nome da função `uuidv7()` e a disponibilidade na versão 18 vêm do capítulo de funções e das notas de versão; ver pergunta em aberto).
- [PostgreSQL wiki: Don't Do This](https://wiki.postgresql.org/wiki/Don't_Do_This) — timestamptz, numeric em vez de money, text em vez de varchar(n), identity em vez de serial, NOT IN.
- [Prisma docs: Indexes](https://www.prisma.io/docs/orm/prisma-schema/data-model/indexes) — `@@index`, `@@unique`, tipo GIN, preview feature de índices parciais.
- [Prisma docs: Customizing migrations](https://www.prisma.io/docs/orm/prisma-migrate/workflows/customizing-migrations) — renomear gera drop+add por padrão.
- [Lei 13.787/2018](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13787.htm) — mínimo de 20 anos a partir do último registro para prontuários (art. 6).
- [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) — eliminação após o fim do tratamento e conservação permitida (art. 16), direitos do titular (art. 18).
