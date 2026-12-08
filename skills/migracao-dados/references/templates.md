# Templates and queries

Read when: starting inventory, staging or the validation report.

## Source inventory (one row per source object)
| System | Object (table/file) | Owner | Rows | Size | Encoding | Access | Export method | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |

## Profiling queries (PostgreSQL-style; adapt to the source engine)
```sql
-- row count, null rate, distinct count per column
select count(*) total,
       count(*) filter (where col is null) as nulls,
       count(*) filter (where trim(col) = '') as empties,
       count(distinct col) as distinct_values,
       min(col), max(col)
from legacy.table;

-- duplicates by candidate key
select cpf_norm, count(*) from clean_pessoa group by 1 having count(*) > 1;

-- orphans
select c.* from legacy.child c left join legacy.parent p on p.id = c.parent_id where p.id is null;

-- sentinel dates
select count(*) from legacy.table where dt in ('1900-01-01','9999-12-31');

-- suspicious double-encoded text
select count(*) from legacy.table where col ~ 'Ã.';
```

## Staging layout
```sql
create schema mig;
create table mig.raw_pessoa (run_id uuid, source_pk text, payload jsonb, row_hash text, loaded_at timestamptz default now());
create table mig.clean_pessoa (run_id uuid, source_pk text, cpf_orig text, cpf_norm text, cpf_valid boolean,
                               nome text, nascimento date, issues text[], primary key (run_id, source_pk));
create table mig.rejects (run_id uuid, entity text, source_pk text, reason text, detail jsonb, created_at timestamptz default now());
create table mig.id_map (entity text, source_system text, old_id text, new_id uuid, run_id uuid, created_at timestamptz default now(),
                         primary key (entity, source_system, old_id));
```

## Idempotent load pattern
```sql
insert into pessoa (id, legacy_id, nome, cpf, nascimento)
select gen_random_uuid(), c.source_pk, c.nome, c.cpf_norm, c.nascimento
from mig.clean_pessoa c where c.run_id = :run and c.cpf_valid
on conflict (legacy_id) do update set nome = excluded.nome, cpf = excluded.cpf, nascimento = excluded.nascimento;
-- then fill mig.id_map from pessoa.legacy_id -> pessoa.id
```
Requires a unique index on `pessoa(legacy_id)`.

## Mapping document columns
target table.field | type/constraints | source table.field | rule | default | required | validation | owner | status | notes

## Reconciliation report skeleton
| Entity | Source | Staged | Rejected | Excluded (why) | Loaded | Difference | Control sum source | Control sum target | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
Then: samples (side by side), integrity checks, issues and resolutions, open items, run id, date, approver.

## Validators
- CPF: 11 digits, not all equal; check digit 1 = 11 - (sum of d1..d9 weighted 10..2 mod 11), result 10 or 11 becomes 0; check digit 2 uses d1..d10 weighted 11..2 by the same rule. Test with known valid and invalid samples.
- CNPJ (alphanumeric): 14 characters, characters converted by ASCII code minus 48, weights 5,4,3,2,9,8,7,6,5,4,3,2 for the first digit and 6,5,4,3,2,9,8,7,6,5,4,3,2 for the second, digit = 11 - (sum mod 11), with result 10 or 11 becoming 0 (the usual module 11 rule; the Receita Q&A gives the weights and a worked example 12.ABC.345/01DE-35).
