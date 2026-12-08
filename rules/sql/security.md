---
paths:
  - "**/*.sql"
  - "**/migrations/**"
  - "**/db/migration/**"
---
# SQL security

> Extends `../common/security.md`. Skills: `seguranca`, `multi-tenant`, `lgpd`, `trilha-auditoria`, `backup-recuperacao`.

- The application connects with a least-privilege role (DML on its schema, no `SUPERUSER`, no DDL at runtime); migrations run with a separate role.
- Dynamic SQL inside functions/procedures uses `format('%I', ...)`/`quote_ident` for identifiers and `USING` for values — never concatenation.
- Row Level Security (or a mandatory tenant filter in every repository) for multi-tenant data; tests prove a user cannot read another tenant's rows.
- Sensitive columns (health data, documents) encrypted at rest when required, access logged (skill `trilha-auditoria`), excluded from analytics replicas or masked.
- No production data in dev/test databases without anonymization (skill `dados-teste`).
- Backups encrypted, restore tested on a schedule; destructive statements in production only through reviewed migrations or runbooks, never typed ad hoc.
