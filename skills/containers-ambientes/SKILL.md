---
name: containers-ambientes
description: Containers and environments. Builds small, reproducible Docker images (multi-stage, pinned digests, non-root, .dockerignore, healthcheck), a docker-compose setup that mirrors production services, dev/staging/production parity, environment promotion, one-command local setup with seed data, and preview environments per pull request. Use to write or fix a Dockerfile or compose file, make local dev reproducible (including on Windows with WSL 2), or audit environment parity. Triggers - dockerfile, docker compose, imagem docker, container, ambiente de desenvolvimento, paridade dev/prod, staging, homologação, subir ambiente local, seed, preview por PR, ambiente efêmero, .dockerignore, healthcheck, WSL. Not for - cloud resources as code (infra-como-codigo), env vars and secrets (segredos-config), CI pipeline design (ci-cd).
license: MIT
metadata:
  department: infra-operacao
  argument-hint: "[review|plan] <Dockerfile, compose file or environment to work on>"
  forja-version: "0.1.0"
---

# Containers and environments

This department owns how the application is packaged and how it runs in every environment: the Dockerfile, the compose files, the local setup and the promotion path from development to production. It guarantees that the same image that passed tests is the one that runs in production, and that a new developer reaches a working system with one command.

## When to use
- Writing or fixing a `Dockerfile`, `.dockerignore` or `compose.yaml`.
- Making local development reproducible (database, cache, queue, mail catcher, seed data).
- Deciding what differs between dev, staging and production and how a release is promoted.
- Setting up per-PR preview environments.
- Image is large, slow to build, runs as root, or "works on my machine".

**Not for:** cloud resources, networks and clusters as code (`infra-como-codigo`); where variables and secrets come from and how they are validated (`segredos-config`); pipeline stages and caching in CI (`github`); vulnerability policy and SBOM (`seguranca-conformidade`); cost of environments (`custos-cloud`).

## Modes
- **build** — produces Dockerfile, `.dockerignore`, `compose.yaml` (+ override files), a one-command setup script, seed script, healthcheck endpoint and a short `docs/environments.md`.
- **review** — audits images, compose files and environment parity in an existing system; output follows the Review Report in `../diretor/references/contract.md`
- **plan** — as head of containers and environments for a new project; output follows the Department Plan in the same contract

## Core principles
1. **Build once, promote the same artifact.** Releases are immutable; only configuration changes between environments (Twelve-Factor "build, release, run").
2. **Keep the tools gap small.** Same type and version of database, cache and queue in dev, staging and production, so bugs do not hide in differences.
3. **Small and boring images.** Fewer packages mean smaller attack surface, faster pulls and faster rollbacks.
4. **Reproducible over convenient.** Pinned versions and digests, lockfiles, no `latest`.
5. **Environment is data, not code.** No `if (env === "production")` branches that change behaviour; differences live in config.
6. **Zero-to-running in one command.** If onboarding needs a wiki page of manual steps, it is broken.

## Workflow (build)
1. Read the Project Profile (stack, database, hosting target, OS of the developers). Result: list of services the app needs.
2. Write the `Dockerfile` as a multi-stage build (deps, build, runtime). Result: `docker build` produces an image with no compiler or dev dependencies.
3. Write `.dockerignore` before the first build. Result: build context under ~50 MB for a typical web app.
4. Add a non-root user, `HEALTHCHECK` and a `/healthz` endpoint. Result: `docker inspect` shows `healthy`.
5. Write `compose.yaml` with the same services and versions as production (PostgreSQL major version equal, same Redis, etc.). Result: `docker compose up` starts the full stack.
6. Add `compose.override.yaml` for dev-only conveniences (bind mount, watch, mail catcher). Result: production file set needs no dev tools.
7. Provide `scripts/setup` (and a `.ps1` or npm-script equivalent for Windows) that copies `.env.example`, starts services, runs migrations and seeds. Result: fresh clone to running app with one command.
8. Define the promotion path: one image digest goes dev, staging, production; only config differs. Result: documented in `docs/environments.md`.
9. If requested, add a preview environment per PR (see Rules). Result: PR gets a URL and is destroyed on close.
10. Run the Review checklist on your own output and report using the build summary.

## Rules

### Dockerfile
1. Always use a multi-stage build: one stage to install dependencies and build, a final stage that copies only the runtime output. Docker documents this as the way to keep the final image to what the app needs.
2. Always pin the base image: a specific version tag at minimum, and a digest (`FROM node:22-bookworm-slim@sha256:...`) for production images. Tags can move; digests cannot. Let Dependabot or Renovate open PRs to bump digests so pinning does not rot.
3. Never use `latest`, and never rely on a floating major tag in production images.
4. Always run as a non-root user with an explicit UID/GID (for example `USER 10001:10001`); create it in the Dockerfile and `chown` only the directories the app writes to.
5. Always order layers from least to most frequently changed: copy the lockfile and install dependencies first, then copy source. This keeps the dependency layer cached.
6. Always install from the lockfile with the frozen command (`npm ci`, `pnpm install --frozen-lockfile`). Prune dev dependencies in the runtime stage.
7. In Debian-based images, run `apt-get update` and `apt-get install --no-install-recommends` in the same `RUN`, then remove `/var/lib/apt/lists`. A separate `update` layer goes stale in the cache.
8. Never copy secrets into an image layer, and never pass them with `ARG` or `ENV`; they remain readable in image history. Use BuildKit secret mounts (`RUN --mount=type=secret,id=npmrc ...`) for build-time credentials.
9. Always use the exec form for `CMD` and `ENTRYPOINT` (`["node","dist/server.js"]`) so the app receives SIGTERM; handle SIGTERM in the app and finish in-flight requests within 10 s (the default Docker stop grace period).
10. Add `HEALTHCHECK` with explicit values; defaults are interval 30 s, timeout 30 s, start period 0 s and 3 retries. Recommended: `--interval=30s --timeout=3s --start-period=20s --retries=3`. The command must exit 0 for healthy and 1 for unhealthy (2 is reserved). Do not install `curl` just for this; use the runtime itself (`node -e "fetch(...)"`) or a distroless-compatible binary.
11. Prefer slim or distroless runtime images over full OS images; use Alpine only after testing native modules against musl.
12. Add OCI labels (`org.opencontainers.image.source`, `.revision`, `.version`) and tag images with the git SHA, never only with a mutable tag.

### .dockerignore
13. Always create `.dockerignore` with at least: `.git`, `node_modules`, `.env*` (except `.env.example`), `*.log`, `dist`/`.next` build outputs that are rebuilt in the image, `Dockerfile*`, `compose*.yaml`, test and coverage folders, IDE folders.
14. Review it whenever a new top-level folder is added; a secret file copied by `COPY . .` is the most common leak path.

### Compose for local development
15. Name the file `compose.yaml` and keep it the dev definition; put dev-only extras in `compose.override.yaml` and production differences in a separate `compose.production.yaml` applied with `-f`. The production override removes source bind mounts, sets a restart policy and changes log level.
16. Use the same engine and major version as production for every backing service (`postgres:16`, not "whatever is installed"). Never substitute SQLite or an in-memory fake for the production database in dev; adapters hide real differences.
17. Give every service a `healthcheck` and use `depends_on` with `condition: service_healthy` so migrations do not race the database.
18. Persist data in named volumes; document `docker compose down -v` as the reset command.
19. Bind published ports to localhost (`127.0.0.1:5432:5432`) so dev databases are not exposed to the office or café network.
20. Read variables from `.env` files via `env_file`; do not hard-code values or secrets in compose. Keep one `.env.example` (see `segredos-config`). Use Compose secrets rather than env vars for confidential values when the image supports `*_FILE` variables.
21. Add `docker compose watch` (or bind mount plus a dev server) for hot reload, but keep the production image path testable with `docker compose -f compose.yaml -f compose.production.yaml up`.

### Windows local development
22. On Windows, use Docker Desktop with the WSL 2 backend and keep the repository inside the WSL Linux filesystem (`~/projects/...`), not under `/mnt/c`. Docker documents that bind mounts from the Linux side perform much better, and file-change events (hot reload) only reach containers from there.
23. Add `.gitattributes` with `* text=auto eol=lf` and `*.sh text eol=lf`; CRLF in shell scripts and entrypoints causes `exec format error` or `bad interpreter`.
24. Do not require `make` or bash on native Windows: expose setup as `npm run setup` (or `pnpm`) that works in both PowerShell and WSL.

### Environments and parity
25. Maintain exactly these environments by default: `local`, `preview` (ephemeral), `staging`, `production`. Add others only with a named owner and purpose.
26. Make staging a smaller copy of production topology: same services, same versions, same deploy path, same config keys with different values. Staging that differs in kind stops catching bugs.
27. Never create code paths keyed on the environment name; read individual settings (`SMTP_HOST`, `FEATURE_X_ENABLED`). Twelve-Factor warns that named-environment grouping does not scale as deploys multiply.
28. Promote by digest: CI builds and pushes `app@sha256:...` once; staging and production deploy that digest. Never rebuild for production.
29. Run database migrations as a separate, explicit release step before the new version receives traffic, and make them backward compatible (expand, then contract) so rollback of the app does not require rollback of the schema.
30. Keep deploys frequent and small; the time gap between writing code and running it in production should be hours, not weeks.
31. Never copy production data into non-production without anonymization. Healthcare or personal data (LGPD) must be masked or synthetic outside production.

### Seed data
32. Provide an idempotent seed command (`npm run db:seed`) that can run twice without duplicates, creating one admin user, one demo tenant and realistic but fake records (generated, never real people; for Brazil use valid-format fake CPF/CNPJ generators).
33. Separate reference data (needed in every environment, shipped as migrations) from demo data (local, preview, staging only). Production never runs demo seeds; guard the command with an explicit flag.

### Preview environments per PR
34. Create the preview on PR open and update it on push; destroy it on PR close and on a TTL (for example 3 days of inactivity). Orphaned previews are a cost leak (see `custos-cloud`).
35. Give each preview its own database (a branch or a schema created from the seed), never the staging or production database.
36. Use the PR number in names and URLs (`pr-123.preview.example.com`), tag all resources with `env=preview` and `pr=123`, and post the URL as a PR comment.
37. Give previews their own low-privilege secrets and sandbox third-party credentials; never real payment or messaging keys. Do not let PRs from forks receive secrets.
38. Show the plan (what will be created, estimated cost, TTL) and get confirmation before creating the preview infrastructure the first time; it changes cloud resources.

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | Dockerfile is multi-stage and the final stage has no compilers or dev dependencies | Read `Dockerfile`; `docker history <image>` | medium |
| 2 | Base image pinned to version, and to digest for production images | `grep -n "^FROM" Dockerfile` | medium |
| 3 | No `latest` tag in Dockerfile, compose or deploy manifests | `grep -rn ":latest"` | medium |
| 4 | Container runs as non-root | `USER` present; `docker run --rm <image> id` | high |
| 5 | `.dockerignore` exists and excludes `.git`, `node_modules`, `.env*` | Read file | high |
| 6 | No secret in image layers, `ARG`, `ENV` or `COPY` | `docker history --no-trunc`; grep Dockerfile for key, token, password | critical |
| 7 | `HEALTHCHECK` defined (or orchestrator probe equivalent) and app has a health endpoint | Read Dockerfile, compose, manifest | medium |
| 8 | `CMD` uses exec form and app handles SIGTERM | Read Dockerfile and server bootstrap | medium |
| 9 | Lockfile install is frozen (`npm ci`) and deps layer is cached before source copy | Read Dockerfile | low |
| 10 | Image size is reasonable for the stack (Node web app under ~300 MB) | `docker images` | low |
| 11 | Compose runs the same engine and major versions as production | Compare `compose.yaml` image tags with production config | high |
| 12 | Services have healthchecks and `depends_on` uses `service_healthy` | Read compose | low |
| 13 | Dev ports bound to 127.0.0.1 | Read `ports:` | medium |
| 14 | Fresh clone reaches a running app with one documented command | Follow README on a clean checkout | medium |
| 15 | `.env.example` exists and compose has no hard-coded credentials | Read compose and repo root | high |
| 16 | Seed is idempotent and refuses to run in production | Run twice; read guard | high |
| 17 | Production image is built once and promoted by digest | Read CI/deploy workflow | high |
| 18 | No code branches on environment name | `grep -rn "NODE_ENV ===\|APP_ENV ==="` outside tooling | medium |
| 19 | Staging mirrors production topology and deploy path | Compare staging and production config | medium |
| 20 | Production data is never loaded into non-production unmasked | Read refresh scripts, ask owner | critical |
| 21 | Windows: repo guidance says WSL 2 filesystem; `.gitattributes` forces LF for scripts | Read README, `.gitattributes` | low |
| 22 | Preview environments are destroyed on PR close and have TTL, own DB and tags | Read preview workflow | medium |
| 23 | Migrations run as a separate step and are backward compatible | Read deploy workflow, latest migrations | high |
| 24 | Images are tagged with git SHA and carry source/revision labels | Read build workflow | low |

## Plan: what this department delivers
**Foundation:** Dockerfile (multi-stage, non-root, healthcheck), `.dockerignore`, `compose.yaml` with production-equivalent services, one-command setup (Windows-safe), `.env.example` (with `segredos-config`), `docs/environments.md` listing environments, owners and promotion path.
**MVP:** staging environment mirroring production, image built once and promoted by digest, seed with demo tenant, migrations as a release step, automated base image updates (Dependabot or Renovate).
**Growth:** per-PR preview environments with TTL and cost tags, image scanning and signing in CI, multi-architecture builds if the team uses Apple Silicon or ARM hosts, ephemeral test databases for integration tests.

Decisions the user usually has to make:
1. Hosting target (managed container platform vs VM with compose vs Kubernetes) — recommend a managed container platform for a small team, because it removes node operations.
2. Preview environments now or later — recommend later (growth) unless several people review PRs daily.
3. Alpine vs Debian slim vs distroless — recommend Debian slim first, distroless once healthchecks and debugging routines exist.
4. Database for staging: copy of anonymized production vs synthetic seed — recommend synthetic, especially with clinic or health data.

Dependencies: `infra-como-codigo` (where the images run), `segredos-config` (variables, secrets), `github` (build and promotion), `seguranca-conformidade` (scanning, data masking), `custos-cloud` (preview and staging cost).

## Anti-patterns
- Single-stage image with compilers and `devDependencies` in production — use multi-stage.
- `FROM node:latest` or `node:22` unpinned in production — pin version and digest.
- `COPY . .` without `.dockerignore` — add the ignore file first.
- Running as root "because permissions are easier" — fix ownership of the writable directories instead.
- Rebuilding the image per environment — build once, promote the digest.
- Dev on SQLite, production on PostgreSQL — run the production engine locally via compose.
- Shell-only setup scripts on a Windows team — provide a Node-based or WSL-documented setup.
- Repository under `C:\` bind-mounted into containers — move it into the WSL filesystem.
- Long-lived shared "staging" that nobody resets — recreate from seed regularly.
- Preview environments that never die — TTL and destroy on close.

## Handoffs
- `infra-como-codigo`: receives image name and digest, runtime needs (CPU, memory, ports, probes); provides the platform and registry.
- `segredos-config`: receives the list of variables per service; provides `.env.example` and runtime injection.
- `github`: receives Dockerfile and build commands; provides build once, scan, push and promote steps.
- `seguranca-conformidade`: receives image and base-image inventory for scanning and SBOM.
- `custos-cloud`: receives preview and staging footprint, schedules and TTLs.
- `dados-teste`: provides the seed and fixture data; receives the setup command that runs it.
- `migracoes-banco`: provides migration tooling and the expand/contract rules the release step runs.
- `homologacao`: uses the staging environment defined here.

## Sources
- [Docker: Building best practices](https://docs.docker.com/build/building/best-practices/) — multi-stage builds, digest pinning, non-root USER, .dockerignore, apt-get practice.
- [Dockerfile reference: HEALTHCHECK](https://docs.docker.com/reference/dockerfile/) — option defaults and exit codes.
- [The Twelve-Factor App: Dev/prod parity](https://12factor.net/dev-prod-parity) — time, personnel and tools gaps; same backing services everywhere.
- [The Twelve-Factor App: Config](https://12factor.net/config) — config as environment variables; no named environment groups.
- [The Twelve-Factor App: Build, release, run](https://12factor.net/build-release-run) — immutable releases, strict stage separation.
- [Docker Compose: Use Compose in production](https://docs.docker.com/compose/how-tos/production/) — override file for production, removing code mounts, restart policy.
- [Docker Compose: Environment variables best practices](https://docs.docker.com/compose/how-tos/environment-variables/best-practices/) — secrets over env vars, per-environment env files.
- [Docker Desktop: WSL best practices](https://docs.docker.com/desktop/features/wsl/best-practices/) — keep bind-mounted code on the Linux filesystem; inotify events.
