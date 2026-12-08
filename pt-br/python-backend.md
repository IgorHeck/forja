> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/python-backend/SKILL.md`; este texto nunca é carregado pelo Claude.

# Backends em Python

Este departamento é dono do Python do lado do servidor. O resultado garantido: código tipado e com lint, entradas validadas por Pydantic ou pelo framework, views/routers finos sobre services, acesso ao ORM sem N+1, código assíncrono que nunca trava o loop e uma suíte pytest que isola o banco por teste.

## Quando usar
- Construir ou alterar uma API FastAPI/Django/Flask, um worker ou um script mantido.
- Revisar ou planejar um serviço Python.

**Não serve para:** funcionalidades de LLM e ML (`ia-no-produto`); desenho de schema (`modelar-banco`); estilo de contrato HTTP (`api-design`); notebooks e análises pontuais.

## Modos
- **build** — implementa no framework do projeto, teste primeiro, com Ruff, o verificador de tipos e o pytest verdes
- **review** — audita o backend Python; a saída segue o Relatório de Revisão em `../diretor/references/contract.md` (revisão de diff: agente `revisor-python`)
- **plan** — como chefe do backend Python de um projeto novo; a saída segue o Plano do Departamento no mesmo contrato

## Princípios centrais
1. **Tipos explícitos, bordas validadas.** Anotações em tudo; Pydantic/serializers onde o dado entra.
2. **Views são adaptadores.** Regras de negócio vivem em funções/services simples, fáceis de testar.
3. **O ORM não é mágica.** Toda relação usada num laço é carregada de propósito.
4. **Assíncrono só se for assíncrono até o fim.** Senão, escreva código síncrono e deixe o framework usar threads.
5. **Uma só cadeia de ferramentas.** O gerenciador de ambiente, a config do Ruff e o executor de testes do repositório — sem configurações paralelas.

## Fluxo (build)
1. Leia `pyproject.toml`/requirements (versão do Python, framework, ORM, ferramentas, ferramenta de lockfile: uv, Poetry, pip-tools) e uma funcionalidade existente; sugira `/forja:regras instalar` se `.claude/rules/forja/python/` não existir.
2. Defina os schemas de request/response, a função do service e suas exceções, a consulta e a migração.
3. Teste primeiro com pytest (`tdd`): testes de service, testes de endpoint com `TestClient`/`APIClient` do DRF, testes de repository em banco real.
4. Implemente; rode `ruff check . && ruff format --check .`, `mypy`/`pyright`, `python -m pytest -q`.
5. Revise com `revisor-python`; `verificar`.

## Regras
1. Python ≥ 3.11 (novo), anotações de tipo em toda função pública, `X | None`, `list[int]`; mypy/pyright estrito nos pacotes novos.
2. Configurações: `pydantic-settings` (FastAPI) ou `django-environ`, validadas na inicialização; nada de `os.environ[...]` espalhado.
3. FastAPI: modelos separados de entrada e saída, `response_model` sempre, dependências para sessão do banco (yield + close), usuário atual e tenant; `async def` só com drivers assíncronos, senão `def`.
4. Django: views finas, módulo de services para as regras, `select_related`/`prefetch_related` em toda lista que toca relações, `transaction.atomic`, `select_for_update` para reservas, paginação e throttling no DRF, `check --deploy` limpo.
5. SQLAlchemy no estilo 2.0, opções de carregamento explícitas (`selectinload`), uma sessão por requisição/job, migrações Alembic revisadas (o autogenerate é rascunho, não verdade).
6. Erros: exceções de domínio mapeadas num tratador único para JSON no estilo Problem Details; `raise ... from err`; nada de `except` puro.
7. HTTP de saída com `httpx` e timeouts explícitos; retries (tenacity) só para chamadas idempotentes.
8. Workers: tarefas recebem ids, são idempotentes, têm limite de tentativas com backoff e um caminho de dead-letter/alerta.
9. Logs via `logging`/structlog com id de requisição; sem dados pessoais; `print` só em CLIs.
10. Dinheiro em `Decimal`, datetimes com fuso, `zoneinfo` para exibir em `America/Sao_Paulo`.
11. Testes: pytest + fixtures + factories, transações desfeitas por teste, `respx`/`responses` para HTTP de saída, tempo congelado, `pytest --cov --cov-branch` com `fail_under`.
12. Segurança: SQL só parametrizado, nada de `pickle`/`yaml.load`/`eval` em entrada, `pip-audit` + Bandit (ou regras `S` do Ruff) no CI.

## Checklist de revisão
| # | Checagem | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Nenhum SQL por f-string/format | grep `execute\(f"`, `text\(f"` | crítica |
| 2 | Autenticação e filtro de tenant nos endpoints protegidos | routers/views + services | crítica |
| 3 | `response_model`/serializers escondem campos internos | endpoints | alta |
| 4 | Nenhuma chamada bloqueante dentro de `async def` | grep `requests.`, `time.sleep` em código async | alta |
| 5 | Listas paginadas; relações pré-carregadas | views/repositories | alta |
| 6 | Timeouts no HTTP de saída | grep chamadas `httpx`/`requests` | alta |
| 7 | Configurações validadas; `DEBUG` desligado em produção | settings | crítica |
| 8 | Testes isolam banco e tempo | conftest | média |
| 9 | Ruff + verificador de tipos no CI | workflow de CI | média |
| 10 | `pip-audit` (ou equivalente) no CI | workflow de CI | média |

## Plano: o que este departamento entrega
- **Fundação:** framework, ferramentas (uv/Poetry, Ruff, mypy), layout do projeto, configurações, banco + migrações, pytest com banco em contêiner, CI, Dockerfile.
- **MVP:** primeiras funcionalidades com testes, integração de autenticação, workers para tarefas lentas.
- **Crescimento:** profiling de performance, cache, divisão de workers, observabilidade.
- **Decisões para o usuário:** FastAPI ou Django, SQLAlchemy ou ORM do Django, Celery ou filas mais leves, uv ou Poetry.
- **Depende de:** `api-design`, `modelar-banco`, `auth`, `jobs-filas`, `observabilidade`.

## Antipadrões
- Endpoints `async def` chamando drivers síncronos — travam todas as requisições.
- Regra de negócio em signals do Django ou em `save()` sobrescrito que ninguém vê.
- Fixtures que compartilham estado mutável entre testes.

## Passagens
- `api-design`, `auth`, `seguranca`, `multi-tenant`; `jobs-filas` para workers.
- `tdd`, `testes-integracao`, `cobertura-testes`; agentes `testador`, `revisor-python`.
- `corrigir-build` — erros de import e de tipo; `verificar` — portão final.

## Fontes
- [Documentação do FastAPI](https://fastapi.tiangolo.com/) — dependências, response models, operações async e sync, testes.
- [Documentação do Django](https://docs.djangoproject.com/en/stable/) — querysets (`select_related`), transações, checklist de deploy.
- [Documentação do SQLAlchemy 2.0](https://docs.sqlalchemy.org/en/20/) — estilo 2.0, estratégias de carregamento, sessões.
- [Documentação do pytest](https://docs.pytest.org/) — fixtures, parametrize.
- [Documentação do Ruff](https://docs.astral.sh/ruff/) — regras de lint e formatação.
- [Documentação do Pydantic](https://docs.pydantic.dev/latest/) — modelos e configurações.
- [ECC: python-patterns, python-testing, fastapi-patterns, django-*, rules/python](https://github.com/affaan-m/ECC) (MIT) — checklists; parafraseado.
