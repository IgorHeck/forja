> Versão de leitura em português das regras `rules/python/*.md`. As regras instaladas (em inglês) são as que o Claude carrega, só para arquivos `.py` e de projeto Python; este texto nunca é carregado.

# Regras Python

## 1. Estilo (`coding-style.md`) — estende `../common/coding-style.md`. Skill: `python-backend`. Agente revisor: `revisor-python`.

### Ferramentas
- Python ≥ 3.11 em código novo; um gerenciador de ambiente por projeto (uv, Poetry ou venv + pip-tools) — siga o lockfile do repositório.
- Ruff para lint e formatação (ou Black + isort + Flake8 se o projeto usa); mypy ou pyright em modo estrito nos módulos novos. Configure no `pyproject.toml`.
- Nomes da PEP 8: funções e variáveis em `snake_case`, classes em `PascalCase`, constantes em `UPPER_SNAKE`, helpers `_privados`.

### Tipos e dados
- Anotações de tipo em toda função pública (`def agendar(consulta: NovaConsulta) -> Consulta:`); sintaxe moderna (`list[str]`, `X | None`).
- Fronteiras com modelos Pydantic v2 (FastAPI, configurações com `pydantic-settings`) ou dataclasses (`@dataclass(frozen=True, slots=True)`) para valores internos; `Enum`/`StrEnum` ou `Literal` para conjuntos fechados.
- Dinheiro com `Decimal` (construtor por string: `Decimal("10.50")`), nunca float. Só datetimes com fuso (`datetime.now(tz=UTC)`, `zoneinfo.ZoneInfo("America/Sao_Paulo")`).
- Nada de argumentos padrão mutáveis (`def f(x: list | None = None)`).

### Código
- Funções pequenas, retornos antecipados, comprehensions para transformações simples (um laço quando precisar de mais de uma condição).
- Gerenciadores de contexto (`with`) para arquivos, locks, sessões, transações.
- Exceções: exceções próprias e específicas com contexto; `raise ... from err` para manter a causa; nunca `except:` puro ou `except Exception: pass`.
- `logging` (ou structlog) com `logger = logging.getLogger(__name__)` e argumentos preguiçosos (`logger.info("consulta %s criada", id)`); nada de `print` no código da aplicação; nada de dados pessoais nos logs.
- `pathlib.Path` em vez de malabarismo de texto com `os.path`; f-strings para formatação (não para SQL nem mensagens de log).
- Imports: absolutos dentro do pacote, agrupados biblioteca padrão / terceiros / locais (regras `I` do Ruff); nada de `from x import *`.
- Código assíncrono (FastAPI, asyncio): nunca chame I/O bloqueante dentro de `async def` (use drivers assíncronos ou `run_in_threadpool`); junte awaits independentes com `asyncio.gather`/`TaskGroup`.

## 2. Padrões (`patterns.md`) — FastAPI, Django, services. Skill: `python-backend`.

### Estrutura
- Routers/views continuam finos: validam (Pydantic/serializers do DRF/forms do Django), chamam uma função de service, devolvem um schema de resposta. Regras de negócio num módulo `services` (ou `domain`); acesso a dados em repositories ou na camada do ORM.
- Pacotes por funcionalidade (`app/agenda/{router,schemas,service,repository,models}.py`) em vez de um `models.py`/`views.py` gigante.
- Configurações do ambiente com `pydantic-settings` (FastAPI) ou `django-environ`; validadas uma vez na inicialização.

### FastAPI
- Modelos de requisição/resposta são classes Pydantic separadas (`ConsultaCriar`, `ConsultaResposta`); `response_model` definido para campos internos nunca vazarem.
- Dependências (`Depends`) para a sessão do banco, o usuário atual e o tenant; uma sessão por requisição, fechada numa dependência com `yield`.
- Endpoints assíncronos só com drivers assíncronos (asyncpg, SQLAlchemy async); senão defina o endpoint com `def` para o FastAPI rodá-lo no pool de threads.
- Erros: exceções de domínio mapeadas em exception handlers para corpos no estilo RFC 9457; `HTTPException` só na borda.

### Django
- Models/services gordos, views finas; `select_related`/`prefetch_related` para relações usadas em listas (N+1); `only()`/`values()` para leituras grandes.
- `transaction.atomic()` para escritas em várias etapas; `select_for_update()` para contadores e reservas de horário.
- Migrações versionadas e revisadas (`makemigrations --check` no CI); migrações de dados reversíveis quando possível.
- DRF: serializers validam, classes de permissão por view, paginação em toda lista, throttling nos endpoints de autenticação.
- Trabalho em segundo plano com tarefas Celery/RQ/Dramatiq idempotentes que recebem ids, não objetos do ORM.

### SQLAlchemy
- Estilo 2.0 (`select()`, `Session.execute`), estratégias de carregamento explícitas (`selectinload`), sessões com escopo por requisição/job, migrações Alembic.

## 3. Testes (`testing.md`) — estende `../common/testing.md`. Skills: `tdd`, `testes-integracao`, `cobertura-testes`.

- pytest (`assert` puro, fixtures no `conftest.py`, `@pytest.mark.parametrize` para tabelas de casos). Rode `python -m pytest -q`; `-x` para parar na primeira falha enquanto itera.
- Fixtures em vez de métodos de setup; fixtures-fábrica ou `factory_boy` para dados; `faker` com semente fixa e locale `pt_BR` quando dados brasileiros realistas ajudam (nunca CPFs reais).
- Banco: um banco de teste real (`PostgresContainer` do Testcontainers ou o banco de teste do Django) com transações desfeitas por teste (fixture `db` do `pytest-django`, transações aninhadas do SQLAlchemy).
- HTTP: `TestClient`/`httpx.AsyncClient` com `ASGITransport` no FastAPI; cliente de teste do Django ou `APIClient` do DRF; chamadas de saída com `respx` (httpx) ou `responses` (requests).
- Mocks com `unittest.mock`/`pytest-mock` só nas fronteiras; `freezegun` ou `time-machine` para o tempo.
- Testes assíncronos com `pytest-asyncio` (ou `anyio`) e o modo configurado no `pyproject.toml`.
- Cobertura: `pytest --cov=app --cov-branch --cov-report=term-missing`, `fail_under` na config; `mutmut` para módulos críticos.
- Testes baseados em propriedades com Hypothesis para parsers, cálculos de dinheiro e validadores.

## 4. Segurança (`security.md`) — estende `../common/security.md`. Skill: `seguranca`.

- SQL só com parâmetros ligados (ORM, `text("... :id")` com params, placeholders `%s` do DB-API) — nunca f-strings ou formatação `%` dentro do SQL.
- Nunca `eval`/`exec` em entrada; `subprocess.run([...], shell=False)` com lista de argumentos; nada de `pickle`, `marshal` ou `yaml.load` (use `yaml.safe_load`) em dados não confiáveis.
- XML com `defusedxml`; templates com autoescape ligado (Jinja2 `autoescape=True`, padrão do Django); `mark_safe` só em conteúdo que você produziu.
- Caminhos: `Path(base, nome).resolve()` e confira `is_relative_to(base)`.
- Django em produção: `DEBUG=False`, `SECRET_KEY` do ambiente, `ALLOWED_HOSTS` definido, `SECURE_*` e `SESSION_COOKIE_SECURE`/`CSRF_COOKIE_SECURE` ligados, `python manage.py check --deploy` limpo.
- FastAPI: dependência de autenticação em todo router protegido; CORS com origens explícitas; rate limit (ex.: `slowapi`) em login/OTP.
- Senhas com `argon2-cffi`/`passlib[argon2]` ou o hasher Argon2 do Django; tokens com `secrets.token_urlsafe`, nunca `random`.
- Dependências fixadas num lockfile; `pip-audit` no CI; Bandit (ou regras `S` do Ruff) para lints de segurança comuns.
