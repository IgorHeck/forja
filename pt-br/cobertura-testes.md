> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/cobertura-testes/SKILL.md`; este texto nunca é carregado pelo Claude.

# Cobertura de testes e teste de mutação

Este departamento é dono da resposta honesta para "estamos testados o bastante?". O resultado garantido: a cobertura é medida do mesmo jeito localmente e no CI, as lacunas são ordenadas por risco (dinheiro, permissões, dados de saúde e isolamento de tenant primeiro), os gates bloqueiam regressões no código alterado sem incentivar testes sem asserção, e os módulos críticos são conferidos com teste de mutação.

## Quando usar
- Alguém pergunta quanto o código está coberto, ou quer um gate de cobertura no CI.
- Antes de uma release ou de refatorar um módulo crítico, para saber o que está desprotegido.
- A suíte tem cobertura alta mas bugs continuam escapando (suspeita de asserções fracas).

**Não serve para:** o ciclo teste-primeiro (`tdd`); arcabouço de integração (`testes-integracao`); jornadas no navegador (`testar-webapp`).

## Modos
- **build** — configura cobertura e gates, roda e produz a lista priorizada de testes a escrever (o agente `testador` os escreve)
- **review** — audita configuração e qualidade da cobertura; a saída segue o Relatório de Revisão em `../diretor/references/contract.md`
- **plan** — como chefe da qualidade de testes de um projeto novo; a saída segue o Plano do Departamento no mesmo contrato

## Princípios centrais
1. **Cobertura mostra o que não está testado; não mostra o que está bem testado.** Linhas descobertas são fatos; linhas cobertas são só candidatas.
2. **O risco decide a prioridade.** Um teste da regra de estorno vale mais que dez de getters.
3. **Controle a mudança, não o histórico.** Cobertura do diff no código novo evita travar a equipe por dívida antiga.
4. **Mutantes são a conferência honesta.** Uma suíte que sobrevive a um `>` invertido não protege aquela linha.
5. **Nunca maquie o número.** Testes sem asserção, exclusões amplas ou `istanbul ignore` para passar no gate são defeitos.

## Fluxo (build)
1. Detecte a stack e a config de cobertura existente (plugin JaCoCo no `pom.xml`, `coverage` no `vitest.config`, `karma.conf.js`, `[tool.coverage]` no pyproject, `.coveragerc`, `coverlet` no csproj de teste).
2. Rode a cobertura com a ferramenta do projeto (tabela nas Regras); para ganhar tempo, comece pelos módulos tocados. `node scripts/forja-check.mjs --cobertura --fases testes` roda o comando detectado.
3. Leia o relatório dos arquivos alterados (`git diff --name-only <base>`) e dos módulos críticos; liste ramos descobertos, não só linhas.
4. Ordene as lacunas: (a) dinheiro, autenticação/permissões, isolamento de tenant, dados de saúde/pessoais, máquinas de estado; (b) caminhos de erro de integrações; (c) o resto. Para cada lacuna, escreva o teste que falta em uma linha (nome + preparar/agir/verificar).
5. Nos módulos críticos, rode teste de mutação só naquele módulo; cada mutante sobrevivente é uma asserção que falta (escreva o teste) ou código equivalente (anote).
6. Proponha gates (Regras 4–7), mostre o diff de config, aplique depois da confirmação; passe a escrita dos testes ao agente `testador`.

## Regras

### Comandos por stack
| Stack | Cobertura | Mutação |
| --- | --- | --- |
| Java (Maven) | `./mvnw verify` com `jacoco-maven-plugin` (`prepare-agent` + `report`), relatório em `target/site/jacoco/` | `pitest-maven` (`./mvnw org.pitest:pitest-maven:mutationCoverage`, escopo com `targetClasses`) |
| Java/Kotlin (Gradle) | `./gradlew test jacocoTestReport` (ou Kover para Kotlin) | plugin `info.solidsoft.pitest` |
| TS/JS (Vitest) | `vitest run --coverage` (`@vitest/coverage-v8`) | Stryker (`@stryker-mutator/core` + runner do vitest) |
| TS/JS (Jest) | `jest --coverage` | Stryker (runner do jest) |
| Angular | `ng test --watch=false --code-coverage` (Karma/Istanbul) ou o builder Jest/Vitest | Stryker (runner karma/jest) |
| Python | `pytest --cov=<pacote> --cov-branch --cov-report=term-missing` | `mutmut run` (escopo com `paths_to_mutate`) |
| Go | `go test -coverprofile=cover.out ./...` + `go tool cover -func=cover.out` | `go-mutesting` / gremlins (opcional) |
| .NET | `dotnet test --collect:"XPlat Code Coverage"` + ReportGenerator | Stryker.NET (`dotnet stryker`) |
| PHP | `phpunit --coverage-text` (Xdebug/PCOV) | Infection |

### Lendo relatórios
1. Prefira cobertura de ramos à de linhas para lógica; um `if` "coberto" só no caminho verdadeiro está meio testado.
2. Exclua só o que não é seu ou não é lógica: código gerado, records de DTO sem comportamento, configuração do framework, ligação do `main`. Escreva as exclusões na config com comentário; nunca ignore inline para passar no gate.
3. Procure código coberto mas sem asserção: testes que chamam um método e não verificam nada, `expect(fn).not.toThrow()` como única checagem, testes só de snapshot, `verify()` só de detalhes internos.

### Gates
4. Gate padrão no código novo/alterado: 80% de linhas e 70% de ramos (cobertura do diff pela ferramenta do CI ou `diff-cover` para relatórios Python/Cobertura).
5. Mínimos por módulo para pacotes críticos (dinheiro, autenticação, tenant, dados de saúde): 90% de ramos mais meta de pontuação de mutação (ex.: ≥ 70%) medida em agenda ou antes da release.
6. Limites globais só sobem: fixe no valor atual, nunca abaixe para passar (o hook `edit-guard` pergunta antes dessas edições).
7. Testes de mutação só em módulos críticos (são lentos): de madrugada ou antes da release, não em todo PR, a menos que o módulo seja pequeno.

### Relatório
8. Relatório em português: números gerais, números dos arquivos alterados, as 10 maiores lacunas por risco com o teste a adicionar, mutantes sobreviventes no código crítico, mudanças de gate propostas. Números de cobertura sempre vêm de um comando rodado nesta sessão (comando + saída), nunca estimados.

## Checklist de revisão
| # | Checagem | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Cobertura roda no CI com o mesmo comando do local | workflow de CI | média |
| 2 | Existe gate no código alterado | config do CI / da ferramenta | média |
| 3 | Módulos críticos com cobertura de ramos ≥ meta | relatório | alta |
| 4 | Exclusões justificadas, sem ignore inline para passar | config + grep `istanbul ignore`, mau uso de `@Generated` | média |
| 5 | Nenhum teste sem asserção | grep testes sem `expect`/`assert` | alta |
| 6 | Teste de mutação no código de dinheiro/permissão | presença de config PIT/Stryker/mutmut | média |
| 7 | Limites nunca abaixados | histórico git da config de cobertura | média |
| 8 | Relatórios publicados para os revisores (comentário no PR/artefato) | CI | baixa |

## Plano: o que este departamento entrega
- **Fundação:** ferramenta de cobertura por stack configurada, CI publicando relatórios, gate de cobertura do diff.
- **MVP:** mínimos para módulos críticos; primeira rodada de mutação no módulo de pagamento/permissão.
- **Crescimento:** rodadas de mutação agendadas, tendência de cobertura por módulo, painel de testes instáveis/lentos.
- **Decisões para o usuário:** números dos gates, quais módulos contam como críticos, se o teste de mutação bloqueia releases.
- **Depende de:** `tdd` e `testes-integracao` (testes a medir), `github` (CI), skills de stack.

## Antipadrões
- Metas de "100% de cobertura" — produzem testes de getters e de framework, não de regras.
- Abaixar limites ou ampliar exclusões para deixar o CI verde.
- Contar cobertura de e2e como prova de regras de negócio.
- Teste de mutação do monorepo inteiro em todo PR.

## Passagens
- Agente `analista-testes` — análise de lacunas num PR específico; agente `testador` — escreve os testes.
- `tdd`, `testes-integracao`, `testar-webapp` — onde os testes novos se encaixam.
- `verificar` — inclui a fase de cobertura com `--cobertura`; `github` — ligação com o CI.

## Fontes
- [Google Testing Blog: Code Coverage Best Practices](https://testing.googleblog.com/2020/08/code-coverage-best-practices.html) — cobertura como sinal, cobertura do diff, nenhum número mágico.
- [Documentação do JaCoCo](https://www.jacoco.org/jacoco/trunk/doc/) — integração com Maven/Gradle, regras de check.
- [PIT mutation testing](https://pitest.org/) — operadores de mutação e uso com Maven/Gradle.
- [Stryker Mutator](https://stryker-mutator.io/) — teste de mutação para JS/TS e .NET.
- [Cobertura no Vitest](https://vitest.dev/guide/coverage) — providers v8/istanbul e limites.
- [coverage.py](https://coverage.readthedocs.io/) — cobertura de ramos, configuração, exclusões.
- [Go: The cover story](https://go.dev/blog/cover) — ferramentas de cobertura do Go.
- [coverlet](https://github.com/coverlet-coverage/coverlet) — coleta de cobertura no .NET.
- [ECC: comando test-coverage, agente pr-test-analyzer, ai-regression-testing](https://github.com/affaan-m/ECC) (MIT) — abordagem de análise de lacunas; parafraseado.
