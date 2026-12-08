> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/corrigir-build/SKILL.md`; este texto nunca é carregado pelo Claude.

# Corrigir o build (corrigir-build)

Uma ferramenta para um único trabalho: um build, compilação ou checagem de tipos está vermelho e precisa ficar verde sem mudar comportamento. O resultado: o comando original passa, o diff é mínimo e explicado, os testes do código tocado continuam passando, e nada foi silenciado.

## Quando usar
- `mvn`/`gradle`/`npm run build`/`tsc`/`ng build`/`go build`/`dotnet build`/`mypy` falha, localmente ou no CI.
- Depois de puxar a main, atualizar uma dependência ou gerar código, o projeto para de compilar.

**Não serve para:** um teste que falha por motivo desconhecido (`diagnosticar`, agente `cacador-falhas`); reestruturar código (`desembaracar`); atualizações de versão planejadas (`atualizar-dependencias`).

## Princípios centrais
1. **Leia o primeiro erro.** A maioria das cascatas vem de uma causa raiz; corrija e rode de novo.
2. **Diff mínimo, mesmo comportamento.** O build passar não dá licença para redesenhar.
3. **Nunca silencie.** Ignores, `any`, supressões, flags de compilador afrouxadas e etapas puladas escondem o problema.
4. **Reproduza exatamente.** Mesmo comando, mesmas versões (wrapper, lockfile, `.nvmrc`/`.tool-versions`, JDK) do CI.

## Fluxo
1. **Pegue o comando e a saída exatos.** Do usuário, dos logs do CI (`gh run view --log-failed`), ou detecte: `node scripts/forja-check.mjs --fases build,tipos --simular` mostra o que a forja rodaria.
2. **Confira o ambiente primeiro** quando o erro tiver cara disso: versão do runtime (`java -version`, `node -v`, `go version`, `dotnet --info`), wrapper usado, lockfile instalado (`npm ci`, `./mvnw -U` para snapshots velhos), fontes geradas presentes.
3. **Agrupe os erros por causa raiz**; pegue o primeiro na ordem de dependência (um tipo faltando num módulo compartilhado antes dos seus 30 consumidores).
4. **Corrija** com a menor mudança correta (Regras); rode o mesmo comando de novo.
5. **Repita** até ficar verde; se o mesmo erro sobreviver a duas correções diferentes, pare e relate.
6. **Rode os testes** dos módulos tocados e depois passe para `verificar`.

Para cascatas grandes, delegue o ciclo ao agente `resolvedor-build`.

## Regras

### Geral
1. Permitido: corrigir imports, tipos, assinaturas depois de uma mudança acima, checagens de nulo exigidas pelo compilador, dependência declarada que falta (na versão que o projeto já fixa em outro lugar), erros de digitação em config, regeneração com o gerador configurado no projeto.
2. Proibido sem o "sim" explícito do usuário: `@ts-ignore`/`as any`/`// eslint-disable`, `@SuppressWarnings`, `# type: ignore`, `//nolint`, `#pragma warning disable`, afrouxar configs de `tsconfig`/compilador/lint, apagar ou pular testes, `-DskipTests`/`-x test` na checagem final, saltos de versão maior, `--force`/`--legacy-peer-deps`.
3. Cada correção é relatada como `arquivo:linha — causa — correção`.

### Java / Kotlin (Maven, Gradle)
4. `cannot find symbol` depois de puxar: rode de novo com o wrapper e `-U`; confira as fontes geradas (Lombok, MapStruct, OpenAPI) — processadores de anotação configurados em `annotationProcessorPaths` do `maven-compiler-plugin` com versões compatíveis.
5. Conflitos de dependência: `./mvnw dependency:tree -Dverbose -Dincludes=<grupo>` / `./gradlew dependencyInsight --dependency <nome>`; corrija com uma versão gerenciada no `dependencyManagement`/BOM, não excluindo às cegas.
6. Divergência de `release`/`source`: alinhe `maven.compiler.release` ou o toolchain do Gradle com o JDK que o projeto usa.

### TypeScript / JavaScript / Angular
7. Rode `npx tsc --noEmit --pretty` (ou `ng build`) e corrija na ordem dos arquivos; `Cannot find module`: confira o alias no `tsconfig` *e* na config do bundler/testes, o `exports` do pacote, ESM × CJS (`"type": "module"`, extensão `.js` nos imports ESM com `NodeNext`).
8. Tipos de uma biblioteca atualizada: leia o changelog e ajuste as chamadas; não fixe um `@types` antigo para fugir disso sem avisar.
9. Angular: erros de tipo no template apontam para o componente; corrija os tipos dos inputs ou o tratamento de nulo (`@if (x) {}`); erros de budget significam que o bundle cresceu — ache o import (source-map-explorer) em vez de aumentar o budget.

### Python
10. `ModuleNotFoundError`: confirme o venv e que o pacote está no lockfile; layout do pacote (`src/` + instalação editável); imports circulares — mova o import ou o código compartilhado, não para dentro de uma função para esconder.
11. mypy/pyright: corrija os tipos ou estreite com `isinstance`; `typing.cast` só com comentário.

### Go
12. `go mod tidy` para módulos faltando/sobrando; `go build ./...` e depois `go vet ./...`; interfaces que deixaram de bater depois de mudanças acima — ajuste as implementações.

### .NET
13. Problemas no `dotnet restore`: confira as fontes do `NuGet.config` e as versões centralizadas (`Directory.Packages.props`); avisos de nullable tratados como erro se corrigem tratando o nulo de verdade, não com `!`.

## Antipadrões
- Apagar `node_modules`/`target` repetidamente sem ler o erro.
- Corrigir 40 erros um a um quando um import estava errado.
- "Corrigir" o build mudando o comando do CI.

## Passagens
- Agente `resolvedor-build` — roda este ciclo de forma autônoma em cascatas grandes.
- `diagnosticar` / agente `cacador-falhas` — quando a falha é de comportamento, não de compilação.
- `atualizar-dependencias` — quando a correção exige atualizar; `verificar` — depois de verde.
- Skills de stack: `java-spring`, `node-typescript`, `angular`, `python-backend`, `go-backend`, `dotnet`.

## Fontes
- [Maven Dependency Plugin: tree](https://maven.apache.org/plugins/maven-dependency-plugin/tree-mojo.html) e [Gradle: viewing and debugging dependencies](https://docs.gradle.org/current/userguide/viewing_debugging_dependencies.html) — diagnóstico de conflitos.
- [TypeScript: resolução de módulos](https://www.typescriptlang.org/docs/handbook/modules/reference.html) — `NodeNext`, `exports`, ESM/CJS.
- [Angular: budgets do build](https://angular.dev/tools/cli/build#configuring-size-budgets) — erros de budget.
- [Referência de módulos do Go](https://go.dev/ref/mod) — `go mod tidy`.
- [NuGet: Central Package Management](https://learn.microsoft.com/en-us/nuget/consume-packages/central-package-management) — versões em `Directory.Packages.props`.
- [ECC: build-error-resolver e os resolvedores de build por linguagem](https://github.com/affaan-m/ECC) (MIT) — política de diff mínimo e tabelas de erro por stack; parafraseado.
