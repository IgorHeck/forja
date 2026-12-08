> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/go-backend/SKILL.md`; este texto nunca é carregado pelo Claude.

# Backends em Go

Este departamento é dono do código Go. O resultado garantido: Go idiomático e simples, onde todo erro é tratado com contexto, toda goroutine tem dono e saída, todo servidor e cliente tem timeouts e o detector de corrida roda no CI.

## Quando usar
- Construir ou alterar um serviço, worker ou CLI em Go; revisar ou planejar código Go.

**Não serve para:** desenho de schema (`modelar-banco`); estilo de contrato HTTP (`api-design`); manifestos Terraform/Kubernetes (`infra-como-codigo`).

## Modos
- **build** — implementa de forma idiomática, teste primeiro, com `go vet`, `go test -race` e o linter verdes
- **review** — audita código Go; a saída segue o Relatório de Revisão em `../diretor/references/contract.md` (revisão de diff: agente `revisor-go`)
- **plan** — como chefe do desenvolvimento Go de um projeto novo; a saída segue o Plano do Departamento no mesmo contrato

## Princípios centrais
1. **Claro é melhor que esperto.** Structs e funções simples; abstrações só quando dois chamadores precisam.
2. **Erros fazem parte da API.** Embrulhados com contexto, inspecionados com `errors.Is/As`, nunca ignorados em silêncio.
3. **Concorrência tem dono.** Quem inicia uma goroutine decide como ela para.
4. **O contexto desce.** Cancelamento e prazos chegam a toda chamada de I/O.
5. **Biblioteca padrão primeiro.** `net/http`, `database/sql`, `log/slog`, `testing` cobrem a maior parte.

## Fluxo (build)
1. Leia `go.mod` (versão do Go, roteador, biblioteca de banco), `.golangci.*` e um caminho existente handler → service → store; sugira `/forja:regras instalar` se `.claude/rules/forja/golang/` não existir.
2. Escreva primeiro o teste em tabela (`tdd`): testes de service com fakes; testes de handler com `httptest`; testes de store contra banco real (Testcontainers ou banco de teste) atrás de uma build tag.
3. Implemente; rode `gofmt`, `go vet ./...`, `go test -race ./...`, `golangci-lint run` (se configurado), `govulncheck ./...`.
4. Revise com `revisor-go`; `verificar`.

## Regras
1. Layout: `cmd/<app>/main.go` (só ligação), `internal/<funcionalidade>/{handler,service,store}.go`, `internal/platform/` para banco, http, config; nada de pacotes `utils`.
2. Handlers: decodificar → validar → chamar o service → codificar; mapear erros de domínio para status HTTP num helper único; limitar o tamanho do body com `http.MaxBytesReader`.
3. Servidor: `ReadHeaderTimeout` (~5 s), `ReadTimeout`, `WriteTimeout`, `IdleTimeout` definidos; `Shutdown` gracioso no SIGTERM com prazo.
4. Clientes: um `http.Client{Timeout: ...}` configurado por parceiro; sempre fechar os bodies; retries com backoff só para chamadas idempotentes.
5. Erros: `fmt.Errorf("...: %w", err)`; erros sentinela ou tipados para os casos em que o chamador decide; nada de `panic` no caminho da requisição; middleware de recover registra e devolve 500.
6. Contexto: primeiro parâmetro em I/O; prazos do `ctx` vindos da requisição; nunca `context.Background()` dentro do atendimento de uma requisição.
7. Concorrência: `errgroup.WithContext` + `SetLimit` para fan-out; mutex para estado compartilhado; canais para transferência de posse; testes com `-race`.
8. Banco: `pgx`/`database/sql` com placeholders, `defer rows.Close()`, conferir `rows.Err()`, transações com `defer tx.Rollback(ctx)`; sqlc para consultas tipadas; migrações com goose/golang-migrate.
9. Configuração do ambiente para uma struct, validada na inicialização; logs JSON com `slog` e id de requisição; nenhum segredo ou dado pessoal nos atributos.
10. Testes: em tabela, `t.Parallel()` onde for seguro, fakes em vez de mocks, `httptest.Server` para parceiros, fuzz para parsers, benchmarks antes de mudanças de performance, `go test -coverprofile` para cobertura.

## Checklist de revisão
| # | Checagem | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Nenhum SQL montado com `Sprintf`; `html/template` para HTML | grep | crítica |
| 2 | Checagens de autorização e tenant nos handlers/services | ler | crítica |
| 3 | Nenhum erro ignorado | `go vet`, grep `_ =` | alta |
| 4 | Timeouts de servidor e cliente | construtores do servidor e do cliente | alta |
| 5 | Goroutines com saída; `-race` limpo | ler + `go test -race` | alta |
| 6 | Contexto propagado até o I/O | assinaturas | média |
| 7 | Rows fechadas, `rows.Err()` conferido, rollback adiado | código de store | alta |
| 8 | `govulncheck` no CI | workflow de CI | média |
| 9 | Logs estruturados sem dados pessoais | configuração do logger | média |

## Plano: o que este departamento entrega
- **Fundação:** versão do Go, layout, roteador, config, logs, banco + migrações, testes (race, tag de integração), CI com vet/lint/vulncheck, Dockerfile (distroless ou scratch).
- **MVP:** primeiros endpoints e workers com testes. **Crescimento:** profiling com pprof, cache, mais workers.
- **Decisões para o usuário:** roteador da biblioteca padrão ou chi/echo/gin, sqlc ou um ORM, pgx ou database/sql.
- **Depende de:** `api-design`, `modelar-banco`, `observabilidade`, `containers-ambientes`.

## Antipadrões
- Interfaces declaradas ao lado da implementação "para mockar" — declare onde são consumidas.
- Goroutines disparadas e esquecidas em handlers — morrem com o processo e perdem erros; use uma fila.
- `log.Fatal` fora do `main`.

## Passagens
- `api-design`, `auth`, `seguranca`; `jobs-filas` para trabalho em segundo plano.
- `tdd`, `testes-integracao`, `cobertura-testes`; agente `revisor-go`; `corrigir-build`; `verificar`.

## Fontes
- [Effective Go](https://go.dev/doc/effective_go) e [Go Code Review Comments](https://go.dev/wiki/CodeReviewComments) — idiomas, nomes, erros, interfaces.
- [Pacote net/http](https://pkg.go.dev/net/http) — padrões de rota (Go 1.22), timeouts do servidor, `MaxBytesReader`.
- [errgroup](https://pkg.go.dev/golang.org/x/sync/errgroup) — concorrência limitada com cancelamento.
- [log/slog](https://pkg.go.dev/log/slog) — logs estruturados.
- [Go: detector de corrida](https://go.dev/doc/articles/race_detector), [fuzzing](https://go.dev/doc/security/fuzz/) e [govulncheck](https://go.dev/doc/security/vuln/) — ferramentas de teste e segurança.
- [Documentação do sqlc](https://docs.sqlc.dev/) — SQL tipado.
- [ECC: golang-patterns, golang-testing, rules/golang](https://github.com/affaan-m/ECC) (MIT) — checklists; parafraseado.
