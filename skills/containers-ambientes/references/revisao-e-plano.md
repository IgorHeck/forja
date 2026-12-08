# Containers and environments — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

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
