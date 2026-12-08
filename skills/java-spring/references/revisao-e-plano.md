# Java and Spring Boot — review checklist and plan deliverables

Read only in **review** or **plan** mode (the formats are in `../../diretor/references/contract.md`).

## Review checklist
| # | Check | How to verify | Severity if it fails |
| --- | --- | --- | --- |
| 1 | No string-built SQL/JPQL or MyBatis `${}` with input | grep `createQuery\(.*\+`, `\$\{` in mappers | critical |
| 2 | Ownership/tenant checked in services that load by id | read services of sensitive entities | critical |
| 3 | `@Valid` on request bodies; entities not returned by controllers | grep `@RequestBody` without `@Valid`; controller return types | high |
| 4 | `open-in-view=false`, no EAGER collections | `application*.yml`, grep `FetchType.EAGER` | high |
| 5 | Lists paginated | repository methods returning `List<` on growing tables | high |
| 6 | Central exception handler with Problem Details | grep `@RestControllerAdvice` | medium |
| 7 | Constructor injection only | grep `@Autowired` on fields | medium |
| 8 | Timeouts on outbound HTTP clients | client configuration beans | high |
| 9 | Migrations via Flyway/Liquibase, `ddl-auto` not `update` in prod | config + migration folder | high |
| 10 | Secrets not in `application*.yml` | grep passwords/keys | critical |
| 11 | Tests use slices and Testcontainers for SQL | `src/test` annotations | medium |
| 12 | JaCoCo (or equivalent) gate in the build | `pom.xml`/`build.gradle` | medium |
| 13 | Scheduled jobs idempotent and locked | `@Scheduled` methods | high |
| 14 | Actuator endpoints restricted | management config | high |

## Plan: what this department delivers
- **Foundation:** Java LTS + Spring Boot version, project skeleton by feature, error handling, security chain, config/profiles, Flyway, Testcontainers base test, CI with `verify` and coverage, Dockerfile (with `containers-ambientes`).
- **MVP:** the first features end to end with tests; pagination and search conventions; observability basics.
- **Growth:** performance baselines (`performance`), async jobs, resilience patterns, modularization (Spring Modulith or modules) when the codebase grows.
- **Decisions for the user:** Spring Boot vs Quarkus, JPA vs MyBatis/jOOQ, Lombok or not, Maven vs Gradle, Java version.
- **Depends on:** `modelar-banco`, `api-design`, `auth`, `seguranca`, `observabilidade`, `containers-ambientes`.
