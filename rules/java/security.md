---
paths:
  - "**/*.java"
  - "**/application*.yml"
  - "**/application*.yaml"
  - "**/application*.properties"
---
# Java security

> Extends `../common/security.md`. Skills: `seguranca`, `auth`, `java-spring`. Agent: `auditor-seguranca`.

## Injection
- SQL/JPQL/HQL: bind parameters only (`:nome`, `?1`, `PreparedStatement.setX`, MyBatis `#{}`); never concatenate input, including in `ORDER BY` (map sort fields through an allow-list).
- No `Runtime.exec`/`ProcessBuilder` with user input; if unavoidable, pass arguments as a list and allow-list them.
- No `ScriptEngine.eval`, SpEL or OGNL on user input.
- XML: disable external entities (`XMLConstants.FEATURE_SECURE_PROCESSING`, `disallow-doctype-decl`) for every parser (XXE).
- Deserialization: never Java native serialization of untrusted data; Jackson without default typing (`activateDefaultTyping` off) for untrusted JSON.
- Paths: resolve user file names against a base dir and check `normalize().startsWith(base)`.

## Spring Security
- Deny by default: `authorizeHttpRequests(a -> a.anyRequest().authenticated())` and open only what is public; method security (`@PreAuthorize`) for rules per role.
- Authorization per record: the service checks the record belongs to the caller's tenant/entity (`clinicaId`, `entidadeId`) from the authenticated principal, never from the request body.
- Stateless JWT APIs: validate signature, issuer, audience and expiry (resource server config); short-lived access tokens. Cookie sessions: CSRF on.
- CORS: explicit origins, never `*` with credentials.
- Passwords: `PasswordEncoderFactories.createDelegatingPasswordEncoder()` or `Argon2PasswordEncoder`/`BCryptPasswordEncoder` (strength ≥ 12).
- Actuator: expose only `health`/`info` publicly; everything else behind auth or a management port.

## Configuration and secrets
- Secrets from environment variables, Vault or the cloud secret manager (`${DB_PASSWORD}` placeholders); never in `application.yml` committed to git.
- Different profiles for dev/test/prod; `prod` never enables debug logging, H2 console, Swagger UI open to the internet, or `ddl-auto`.

## Errors and logs
- `server.error.include-stacktrace=never` and `include-message` off in production; Problem Details with a generic `detail`.
- Never log passwords, tokens, CPF, card data or health data; mask identifiers when needed.

## Dependencies
- OWASP Dependency-Check (`dependency-check-maven`) or Snyk in CI; Dependabot/Renovate for `pom.xml`/Gradle; keep Spring Boot on a supported line.
- `./mvnw dependency:tree` to find who brings a vulnerable transitive dependency; fix with a managed version, not by excluding blindly.
