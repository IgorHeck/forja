# Containers and environments — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Docker: Building best practices](https://docs.docker.com/build/building/best-practices/) — multi-stage builds, digest pinning, non-root USER, .dockerignore, apt-get practice.
- [Dockerfile reference: HEALTHCHECK](https://docs.docker.com/reference/dockerfile/) — option defaults and exit codes.
- [The Twelve-Factor App: Dev/prod parity](https://12factor.net/dev-prod-parity) — time, personnel and tools gaps; same backing services everywhere.
- [The Twelve-Factor App: Config](https://12factor.net/config) — config as environment variables; no named environment groups.
- [The Twelve-Factor App: Build, release, run](https://12factor.net/build-release-run) — immutable releases, strict stage separation.
- [Docker Compose: Use Compose in production](https://docs.docker.com/compose/how-tos/production/) — override file for production, removing code mounts, restart policy.
- [Docker Compose: Environment variables best practices](https://docs.docker.com/compose/how-tos/environment-variables/best-practices/) — secrets over env vars, per-environment env files.
- [Docker Desktop: WSL best practices](https://docs.docker.com/desktop/features/wsl/best-practices/) — keep bind-mounted code on the Linux filesystem; inotify events.
