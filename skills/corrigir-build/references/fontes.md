# Fix the build (corrigir-build) — sources

Where the rules of this skill come from (for maintainers; not needed to do the work).

- [Maven Dependency Plugin: tree](https://maven.apache.org/plugins/maven-dependency-plugin/tree-mojo.html) and [Gradle: viewing and debugging dependencies](https://docs.gradle.org/current/userguide/viewing_debugging_dependencies.html) — conflict diagnosis.
- [TypeScript: module resolution](https://www.typescriptlang.org/docs/handbook/modules/reference.html) — `NodeNext`, `exports`, ESM/CJS.
- [Angular: build budgets](https://angular.dev/tools/cli/build#configuring-size-budgets) — budget errors.
- [Go modules reference](https://go.dev/ref/mod) — `go mod tidy`.
- [NuGet: Central Package Management](https://learn.microsoft.com/en-us/nuget/consume-packages/central-package-management) — versions in `Directory.Packages.props`.
- [ECC: build-error-resolver and the per-language build resolvers](https://github.com/affaan-m/ECC) (MIT) — minimal-diff policy and per-stack error tables; paraphrased.
