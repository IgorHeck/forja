> Versão de leitura em português das regras `rules/golang/*.md`. As regras instaladas (em inglês) são as que o Claude carrega, só para arquivos `.go`; este texto nunca é carregado.

# Regras Go

## 1. Estilo (`coding-style.md`) — estende `../common/coding-style.md` (os idiomas do Go sobrepõem o conselho geral de imutabilidade: receivers por ponteiro para alterar estado são normais). Skill: `go-backend`. Agente revisor: `revisor-go`.

- `gofmt`/`goimports` sempre; `go vet` e `golangci-lint` (se configurado) limpos. Siga o Effective Go e os Go Code Review Comments.
- Nomes: curtos, claros, MixedCaps; nomes de pacote em minúsculas com uma palavra, nada de depósitos `util`/`common`; siglas mantêm a caixa (`HTTPServer`, `userID`).
- Erros são valores: devolva `error` por último, confira na hora, embrulhe com contexto `fmt.Errorf("agendar consulta %d: %w", id, err)`; inspecione com `errors.Is`/`errors.As`; erros sentinela (`var ErrNaoEncontrado = errors.New(...)`) ou tipados para chamadores que decidem por eles. Nunca ignore um erro com `_` sem comentário.
- Nada de `panic` para falhas esperadas; `recover` só nas fronteiras de goroutine/servidor.
- Aceite interfaces, devolva tipos concretos; defina interfaces pequenas onde são consumidas, não onde são implementadas.
- `context.Context` como primeiro parâmetro de funções que fazem I/O ou podem ser canceladas; nunca guardado em structs; respeite cancelamento e prazos.
- Valores zero úteis; construtores (`NewServico(deps...)`) quando as invariantes importam; opções funcionais para muitas configurações opcionais.
- Concorrência: goroutines precisam de dono e de caminho de saída (contexto, `errgroup`); proteja estado compartilhado com mutex ou canais; rode os testes com `-race`.
- Slices e maps: pré-aloque quando souber o tamanho; copie antes de devolver slices internas que você vai alterar.
- Logs estruturados com `log/slog`; nada de `fmt.Println` em serviços.
- Dinheiro em centavos inteiros (`int64`) ou pacote decimal; tempos em `time.Time` UTC, localização carregada com `time.LoadLocation("America/Sao_Paulo")` para exibir.

## 2. Padrões (`patterns.md`). Skill: `go-backend`.

- Layout: `cmd/<app>/main.go` liga as dependências; `internal/<funcionalidade>/` guarda handlers, services e stores; evite `pkg/` a menos que o código seja feito para ser importado por outros módulos.
- HTTP: `net/http` com os padrões de rota do Go 1.22+ (`mux.HandleFunc("GET /consultas/{id}", h)`) ou o roteador do projeto (chi, echo, gin). Handlers decodificam + validam, chamam um service, codificam; middleware para autenticação, logs, recover, id de requisição.
- Timeouts do servidor sempre definidos (`ReadHeaderTimeout`, `ReadTimeout`, `WriteTimeout`, `IdleTimeout`); desligamento gracioso com `srv.Shutdown(ctx)` no SIGTERM.
- `http.Client` de saída com `Timeout` (nunca `http.DefaultClient` em chamadas de produção); feche os bodies de resposta.
- Banco: `database/sql`/`pgx` com chamadas que respeitam o contexto, placeholders (`$1`), transações com `defer tx.Rollback()` e depois `Commit`; sqlc ou uma camada pequena de repository em vez de um ORM pesado, a menos que o projeto já use um; migrações com goose/migrate.
- Configuração do ambiente lida uma vez numa struct e validada na inicialização.
- Workers: pools limitados (`errgroup.SetLimit`), jobs idempotentes, cancelamento por contexto.
- Injeção de dependências por parâmetros de construtor; interfaces no consumidor para dublês de teste.

## 3. Testes (`testing.md`) — estende `../common/testing.md`. Skills: `tdd`, `testes-integracao`, `cobertura-testes`.

- Pacote padrão `testing`; testes em tabela com `t.Run(tc.name, ...)`; `t.Parallel()` onde for seguro; `t.Helper()` em helpers; `t.Cleanup` para desmontagem.
- Asserções: `if got != want { t.Errorf("...got %v, want %v", got, want) }` simples ou a biblioteca do projeto (testify/`go-cmp` com `cmp.Diff`). Não acrescente testify a um projeto que não usa.
- Handlers HTTP com `httptest.NewRecorder`/`httptest.NewServer`; APIs externas com simulações via `httptest.Server`.
- Testes de integração com Testcontainers for Go ou um banco de teste, atrás de uma build tag (`//go:build integration`) ou pulados com `testing.Short()`.
- Fakes em vez de mocks: structs pequenas escritas à mão que implementam a interface do consumidor.
- Rodar: `go test ./...`, `go test -race ./...` no CI, `go test -cover -coverprofile=cover.out ./...` e depois `go tool cover -func=cover.out`.
- Testes fuzz (`func FuzzX(f *testing.F)`) para parsers e validadores; benchmarks (`func BenchmarkX(b *testing.B)`, `b.Loop()` no Go 1.24+) antes e depois de mudanças de performance.
- Arquivos golden em `testdata/` com uma flag `-update` para saídas grandes que você leu.

## 4. Segurança (`security.md`) — estende `../common/security.md`. Skill: `seguranca`.

- SQL só com placeholders; `html/template` (escapa automaticamente) para HTML, nunca `text/template` para saída web.
- `exec.Command(nome, args...)` com lista de argumentos, nunca por `sh -c` com entrada.
- Caminhos: `filepath.Join(base, filepath.Clean("/"+nome))` e verifique o prefixo, ou `os.Root` (Go 1.24+) para confinar o acesso a arquivos.
- Criptografia: `crypto/rand` para tokens; `golang.org/x/crypto/argon2` ou `bcrypt` para senhas; TLS ≥ 1.2.
- Limite os corpos de requisição (`http.MaxBytesReader`) e defina os timeouts do servidor (slowloris).
- `govulncheck ./...` e `gosec` (ou o gosec do golangci-lint) no CI; `go mod tidy` e `go mod verify`.
- Segredos do ambiente/cofre; nunca registre tokens ou dados pessoais em atributos do `slog`.
