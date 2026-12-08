> Versão de leitura em português das regras `rules/php/*.md`. As regras instaladas (em inglês) são as que o Claude carrega, só para arquivos `.php` e de projeto PHP; este texto nunca é carregado.

# Regras PHP

## 1. Estilo (`coding-style.md`) — estende `../common/coding-style.md`.

- PHP ≥ 8.2 em código novo; `declare(strict_types=1);` no topo de todo arquivo; estilo PSR-12 / PER com PHP-CS-Fixer ou PHP_CodeSniffer; PHPStan ou Psalm no nível que o projeto usa (suba, nunca abaixe).
- Autoload PSR-4 pelo Composer; uma classe por arquivo; namespaces por funcionalidade.
- Propriedades, parâmetros e retornos tipados em todo lugar; propriedades e classes `readonly` para objetos de valor; enums (`enum Status: string`) para conjuntos fechados; promoção de propriedades no construtor.
- Exceções específicas do domínio; nunca supressão de erro com `@`; nunca `die`/`exit` no código da aplicação.
- Dinheiro em inteiros (centavos) ou `brick/money`; datas com `DateTimeImmutable` e `DateTimeZone('America/Sao_Paulo')` explícito.
- Laravel: controllers finos, Form Requests para validação, services/actions para regras de negócio, Eloquent com eager loading `with()` (sem N+1; ligue `Model::preventLazyLoading()` fora da produção), API Resources para respostas, jobs em fila para trabalho lento, migrações para o schema.
- Symfony: services com autowire, DTOs + restrições do Validator, Doctrine com fetch joins explícitos.
- Nada de `var_dump`/`dd`/`dump` esquecido no código; use um logger PSR-3.

## 2. Testes (`testing.md`) — estende `../common/testing.md`.

- PHPUnit (ou Pest se o projeto usa); atributos `#[Test]`/`#[DataProvider]` no PHPUnit 10+.
- Laravel: testes de funcionalidade com `RefreshDatabase` (ou `DatabaseTransactions`), factories para dados, `Http::fake()`, `Mail::fake()`, `Queue::fake()` para fronteiras, `actingAs($user)` para autenticação; verifique JSON com `assertJsonPath`.
- Symfony: `KernelTestCase`/`WebTestCase`, um banco de teste dedicado, `zenstruck/foundry` ou fixtures.
- Mocks com os mocks do PHPUnit ou Mockery só nas fronteiras; tempo congelado com `Carbon::setTestNow()` / `ClockMock` do Symfony.
- Cobertura com Xdebug ou PCOV (`--coverage-text`); Infection para teste de mutação em código crítico.

## 3. Segurança (`security.md`) — estende `../common/security.md`. Skill: `seguranca`.

- PDO/Eloquent/Doctrine com parâmetros ligados; `DB::raw`/`whereRaw` só com bindings; nunca interpole entrada no SQL.
- Saída escapada pelo motor de templates (Blade `{{ }}`, autoescape do Twig); `{!! !!}`/`|raw` só para conteúdo que você sanitizou (HTML Purifier).
- Mass assignment: `$fillable` (ou DTOs explícitos), nunca `$guarded = []` com dados da requisição.
- Nada de `unserialize` em entrada (use JSON); nada de `eval`, `system`, `exec`, `shell_exec` com entrada (`escapeshellarg` se inevitável).
- Uploads: valide MIME e extensão, guarde fora da pasta pública, nomes aleatórios.
- Senhas com `password_hash(..., PASSWORD_ARGON2ID)` (ou o hasher do framework); middleware de CSRF ligado; cookies de sessão `secure`, `httponly`, `samesite`.
- `APP_DEBUG=false` em produção; `.env` nunca versionado; `composer audit` no CI.
