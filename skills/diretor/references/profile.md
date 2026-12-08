# Project Profile

The director builds this profile once, at the start of a `revisar` or `montar` run, and passes it to every department. It is saved at `docs/diretor/perfil.md` in the user's project so later runs reuse it and only refresh what changed.

Fill every field. Unknown values are written as `unknown`, never guessed.

```markdown
# Project Profile

- **Name:** <project name>
- **Mode:** review (existing system) | plan (new system or feature)
- **One-line purpose:** <what the system does and for whom>
- **Domain:** <e.g. healthcare clinics, e-commerce, internal tool, public sector>
- **Country / jurisdiction:** <e.g. Brazil> — drives LGPD, invoices (NFS-e), Pix
- **Users:** <who uses it: patients, clinic staff, admins; expected count now and in 12 months>
- **Tenancy:** single customer | many customers sharing one deployment (SaaS) | unknown
- **Sensitive data:** none | personal data | sensitive personal data (health, biometrics, children) | payment data
- **Money flows:** none | subscriptions | one-off payments | marketplace/split | unknown
- **Stack:** <languages, frameworks, database, ORM, hosting, CI> (from package files and configs)
- **Repository facts:** <monorepo or not, size in files, test framework, has Docker, has CI workflows, has docs/>
- **Integrations:** <WhatsApp, e-mail, payment gateways, government systems, legacy systems>
- **Stage:** idea | prototype | in development | in production (since <date>) | legacy
- **Team:** <solo, small team, size>
- **Constraints:** <deadline, budget, mandatory tech, compliance>
- **Out of scope for this run:** <what the user excluded>
```

## How the director fills it

- **review:** the `explorador` agent (Haiku) reads `package.json`, `requirements.txt`, `pyproject.toml`, `composer.json`, `docker-compose*`, `Dockerfile`, `.github/workflows/`, `prisma/schema.prisma` or other schema files, `.env.example`, `README*`, `docs/`, and the top two folder levels. Business fields (domain, users, sensitive data) are inferred from schema and routes, then confirmed with the user in one message.
- **plan:** the director asks the user only for fields that the brief does not answer, in a single message with a recommended default for each (same style as the `interrogar` skill).
