---
name: corrigir-build
description: "Gets a red build, compile or typecheck back to green with the smallest correct change: Maven/Gradle (Java, Kotlin, dependency conflicts, annotation processors like Lombok/MapStruct), npm/pnpm/yarn and tsc (TypeScript errors, module resolution, ESM/CJS), Angular ng build (template type checking, budgets), Python (imports, mypy/pyright), Go (go build, go vet, modules) and .NET (dotnet build, NuGet restore, nullable warnings as errors). Fixes one root cause at a time and re-runs after each fix; never silences errors. Triggers: build quebrou, não compila, erro de compilação, erro de tipo, tsc error, ng build falhou, mvn falhou, gradle falhou, cannot find symbol, module not found, dependency conflict, build failed, fix the build. Not for: failing tests whose cause is unknown (diagnosticar), refactoring (desembaracar), upgrading frameworks (atualizar-dependencias)."
license: MIT
metadata:
  department: qualidade
  role: tool
  argument-hint: "[command that fails, optional]"
  forja-version: "0.2.0"
---

# Fix the build (corrigir-build)

A tool for one job: a build, compile or typecheck is red and must become green without changing behaviour. The outcome: the original command passes, the diff is minimal and explained, the tests of the touched code still pass, and nothing was silenced.

## When to use
- `mvn`/`gradle`/`npm run build`/`tsc`/`ng build`/`go build`/`dotnet build`/`mypy` fails, locally or in CI.
- After merging main, upgrading a dependency or generating code, the project stops compiling.

**Not for:** a test that fails for an unknown reason (`diagnosticar`, agent `cacador-falhas`); restructuring code (`desembaracar`); planned version upgrades (`atualizar-dependencias`).

## Core principles
1. **Read the first error.** Most cascades come from one root cause; fix it and re-run.
2. **Minimal diff, same behaviour.** The build passing is not permission to redesign.
3. **Never silence.** Ignores, `any`, suppressions, loosened compiler flags and skipped steps hide the problem.
4. **Reproduce exactly.** Same command, same versions (wrapper, lockfile, `.nvmrc`/`.tool-versions`, JDK) as CI.

## Workflow
1. **Get the exact command and output.** From the user, from CI logs (`gh run view --log-failed`), or detect it: `node scripts/forja-check.mjs --fases build,tipos --simular` shows what forja would run.
2. **Check the environment first** when the error smells like it: runtime version (`java -version`, `node -v`, `go version`, `dotnet --info`), wrapper used, lockfile installed (`npm ci`, `./mvnw -U` for stale snapshots), generated sources present.
3. **Group errors by root cause**; pick the first one in dependency order (a missing type in a shared module before its 30 consumers).
4. **Fix it** with the smallest correct change (Rules); re-run the same command.
5. **Loop** until green; if the same error survives two different fixes, stop and report.
6. **Run the tests** of the touched modules, then hand to `verificar`.

For larger cascades, delegate the loop to the `resolvedor-build` agent.

## Rules

### General
1. Allowed: fix imports, types, signatures after an upstream change, null checks demanded by the compiler, missing declared dependency (using the version the project already pins elsewhere), config typos, regeneration with the project's configured generator.
2. Forbidden without the user's explicit yes: `@ts-ignore`/`as any`/`// eslint-disable`, `@SuppressWarnings`, `# type: ignore`, `//nolint`, `#pragma warning disable`, loosening `tsconfig`/compiler/lint configs, deleting or skipping tests, `-DskipTests`/`-x test` in the final check, major version bumps, `--force`/`--legacy-peer-deps`.
3. Each fix is reported as `arquivo:linha — causa — correção`.

### Java / Kotlin (Maven, Gradle)
4. `cannot find symbol` after pulling: re-run with the wrapper and `-U`; check generated sources (Lombok, MapStruct, OpenAPI) — annotation processors configured in `maven-compiler-plugin` `annotationProcessorPaths` with matching versions.
5. Dependency conflicts: `./mvnw dependency:tree -Dverbose -Dincludes=<group>` / `./gradlew dependencyInsight --dependency <name>`; fix with a managed version in `dependencyManagement`/platform BOM, not by excluding blindly.
6. `release`/`source` mismatches: align `maven.compiler.release` or the Gradle toolchain with the JDK the project targets.

### TypeScript / JavaScript / Angular
7. Run `npx tsc --noEmit --pretty` (or `ng build`) and fix in file order; `Cannot find module`: check the path alias in `tsconfig` *and* the bundler/test config, the package's `exports`, ESM vs CJS (`"type": "module"`, `.js` extensions in ESM imports with `NodeNext`).
8. Types from an upgraded library: read its changelog and adjust call sites; do not pin an old `@types` to dodge it without saying so.
9. Angular: template type errors point to the component; fix input types or null handling (`@if (x) {}`); budget errors mean the bundle grew — find the import (source-map-explorer) instead of raising the budget.

### Python
10. `ModuleNotFoundError`: confirm the venv and that the package is in the lockfile; package layout (`src/` + editable install); circular imports — move the import or the shared code, not into a function to hide it.
11. mypy/pyright: fix types or narrow with `isinstance`; `typing.cast` only with a comment.

### Go
12. `go mod tidy` for missing/unused modules; `go build ./...` then `go vet ./...`; interface mismatches after upstream changes — adjust implementations.

### .NET
13. `dotnet restore` problems: check `NuGet.config` sources and central package versions (`Directory.Packages.props`); nullable warnings-as-errors are fixed with real null handling, not `!`.

## Anti-patterns
- Deleting `node_modules`/`target` repeatedly without reading the error.
- Fixing 40 errors one by one when one import was wrong.
- "Fixing" the build by changing the CI command.

## Handoffs
- Agent `resolvedor-build` — runs this loop autonomously for big cascades.
- `diagnosticar` / agent `cacador-falhas` — when the failure is behavioural, not compile-time.
- `atualizar-dependencias` — when the fix needs an upgrade; `verificar` — after green.
- Stack skills: `java-spring`, `node-typescript`, `angular`, `python-backend`, `go-backend`, `dotnet`.

## Sources
- [Maven Dependency Plugin: tree](https://maven.apache.org/plugins/maven-dependency-plugin/tree-mojo.html) and [Gradle: viewing and debugging dependencies](https://docs.gradle.org/current/userguide/viewing_debugging_dependencies.html) — conflict diagnosis.
- [TypeScript: module resolution](https://www.typescriptlang.org/docs/handbook/modules/reference.html) — `NodeNext`, `exports`, ESM/CJS.
- [Angular: build budgets](https://angular.dev/tools/cli/build#configuring-size-budgets) — budget errors.
- [Go modules reference](https://go.dev/ref/mod) — `go mod tidy`.
- [NuGet: Central Package Management](https://learn.microsoft.com/en-us/nuget/consume-packages/central-package-management) — versions in `Directory.Packages.props`.
- [ECC: build-error-resolver and the per-language build resolvers](https://github.com/affaan-m/ECC) (MIT) — minimal-diff policy and per-stack error tables; paraphrased.
