> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/java-spring/SKILL.md`; este texto nunca é carregado pelo Claude.

# Java e Spring Boot

Este departamento é dono de como serviços Java (e Kotlin) são construídos nos projetos da forja. O resultado garantido: um serviço organizado por funcionalidade, com controllers finos, services transacionais, acesso a dados sem N+1, erros consistentes, segurança checada por registro e por tenant, e uma suíte de testes rápida e confiável — na versão do Java e no framework que o projeto já usa.

## Quando usar
- Criar ou alterar um serviço, endpoint, job ou integração em Spring Boot (ou Quarkus).
- Revisar código backend Java/Kotlin ou planejar um novo serviço Java.
- Trabalhar em bases Java legadas grandes (setor público, estilo ERP), onde a consistência com os padrões existentes é o que mais importa.

**Não serve para:** desenho de schema e índices (`modelar-banco`) e mecânica de migrações (`migracoes-banco`); build vermelho (`corrigir-build`, agente `resolvedor-build`); estilo de contrato de API (`api-design`); front-ends (`angular`, `react-boas-praticas`).

## Modos
- **build** — implementa a funcionalidade no estilo do projeto, teste primeiro, e roda `./mvnw verify` / `./gradlew check`
- **review** — audita o backend Java; a saída segue o Relatório de Revisão em `../diretor/references/contract.md` (o agente `revisor-java` faz a revisão linha a linha de um diff)
- **plan** — como chefe do backend Java de um projeto novo; a saída segue o Plano do Departamento no mesmo contrato

## Princípios centrais
1. **Primeiro, siga a base de código.** Versão do Java, framework, Lombok ou não, MapStruct ou mapeamento manual, organização de pacotes: siga o que existe. Consistência vale mais que o jeito "moderno" num sistema de 500 mil linhas.
2. **Bordas finas, services ricos.** Controllers traduzem HTTP; services guardam regras e transações; repositories só acessam dados.
3. **O banco faz parte do código.** Consultas são desenhadas, medidas e migradas como código; ORM não pode adivinhar.
4. **Falhe alto e de forma específica.** Exceções de domínio com contexto, um único lugar que as converte em HTTP, nada engolido.
5. **Retorno rápido.** A menor fatia de teste que prova o comportamento; Testcontainers em vez de H2 para SQL real.

## Fluxo (build)
1. **Leia o projeto.** `pom.xml`/`build.gradle*`: versão do Java, do Spring Boot/Quarkus, starters, Lombok, MapStruct, bibliotecas de teste, plugins (JaCoCo, Checkstyle, SpotBugs, Spotless). Encontre uma funcionalidade existente de ponta a ponta (controller → service → repository → teste) e copie a forma.
2. **Regras.** Se `.claude/rules/forja/java/` não existir, sugira `/forja:regras instalar` uma vez.
3. **Desenhe a fatia.** Records de request/response, a assinatura do método do service, as exceções, a consulta (e o índice que ela precisa), o limite da transação. Mudança no banco → `migracoes-banco` primeiro.
4. **Teste primeiro** (`tdd`): teste unitário do service com Mockito nas fronteiras; `@WebMvcTest` para o contrato do controller; `@DataJpaTest` + Testcontainers para consultas não triviais.
5. **Implemente** seguindo as Regras abaixo; rode os testes estreitos e depois `./mvnw -B verify` (ou `./gradlew check`).
6. **Revise** com o agente `revisor-java` (e `revisor-banco` para consultas/migrações), depois `verificar`.

## Regras

### Estrutura
1. Pacote por funcionalidade: `br.com.<org>.<sistema>.<funcionalidade>` com `XController`, `XService`, `XRepository`, `dto/`, entidade `X`; infraestrutura compartilhada em `config/`, `common/` só para código realmente compartilhado.
2. Controllers: `@Valid` em todo `@RequestBody`, DTOs como `record`, chamam um método de service, devolvem `ResponseEntity` com o status certo (201 + `Location` ao criar, 204 ao apagar, 404 via exceção).
3. Services: injeção por construtor, `@Transactional` nos métodos públicos que escrevem, `@Transactional(readOnly = true)` nas consultas; nunca chame um método `@Transactional` da mesma classe esperando uma nova transação (auto-invocação passa por fora do proxy).
4. Configuração em records `@ConfigurationProperties` com `@Validated`; segredos só do ambiente/cofre de segredos; um profile por ambiente, `prod` sem ferramentas de depuração.

### Acesso a dados
5. `spring.jpa.open-in-view=false`; coleções `LAZY`; carregue o que o caso de uso precisa com `JOIN FETCH`, `@EntityGraph` ou projeções (interface/record).
6. Toda lista é paginada (`Pageable`, tamanho máximo de página garantido com `spring.data.web.pageable.max-page-size`).
7. Escritas que disputam (agendamentos, saldos, numeração) usam `@Version` ou lock `PESSIMISTIC_WRITE`, mais uma unique constraint como última linha de defesa.
8. Schema só por Flyway/Liquibase; `spring.jpa.hibernate.ddl-auto=validate` (ou `none`) fora do desenvolvimento local.
9. MyBatis: só `#{}`; `${}` só para identificadores de uma lista permitida; result maps para joins.
10. Registre a contagem de SQL nos testes de endpoints críticos (estatísticas do Hibernate ou proxy de datasource) para pegar regressão de N+1.

### Erros e API
11. Um `@RestControllerAdvice` devolvendo `ProblemDetail` (RFC 9457): `type`, `title`, `status`, `detail` (texto seguro), mais `errors[]` para validação; nunca stack trace ou mensagem de SQL.
12. Exceções de domínio por caso (`ConsultaConflitanteException`) mapeadas para 409, não encontrado para 404, validação para 400/422.
13. Chave de idempotência em efeitos colaterais disparados de fora (pagamentos, webhooks); guarde a chave com o resultado.

### Segurança (com `seguranca`, `auth`, `multi-tenant`)
14. Negar por padrão no `SecurityFilterChain`; method security para papéis; todo service que carrega por id confere a posse pelo tenant/entidade do usuário autenticado.
15. Senhas com o encoder delegante (bcrypt/Argon2); resource server JWT validando issuer, audience e expiração; CORS explícito; Actuator restrito.

### Integrações, jobs, observabilidade
16. Clientes HTTP (`RestClient`/`WebClient`/OpenFeign) com timeout de conexão e de leitura e retries do Resilience4j só para chamadas idempotentes (backoff + jitter), circuit breaker para parceiros instáveis.
17. Jobs `@Scheduled` idempotentes e com lock para várias instâncias (ShedLock); jobs longos numa fila (`jobs-filas`).
18. Health do Actuator com liveness/readiness, métricas Micrometer, logs JSON estruturados com id de correlação (MDC); nenhum dado pessoal nos logs.

### Testes
19. Menor fatia: JUnit puro para regras, `@WebMvcTest` para controllers, `@DataJpaTest` + Testcontainers (`@ServiceConnection`) para consultas, poucos `@SpringBootTest` para jornadas críticas.
20. Bean `Clock` fixo nos testes; AssertJ; Awaitility para assíncrono; nada de `Thread.sleep`.
21. Gate do JaCoCo nos pacotes de service/domínio (padrão 80% de linhas no código alterado); PIT para regras de dinheiro e permissão quando a equipe concordar (`cobertura-testes`).

### Particularidades do Quarkus
22. Beans `@ApplicationScoped`, injeção por construtor ou `@Inject`, repository Panache ou active record (um estilo por contexto), `@Transactional` em chamadas que alteram dados, `@Blocking` para trabalho bloqueante em endpoints reativos, Dev Services + `@QuarkusTest` para testes de integração.

## Checklist de revisão
| # | Checagem | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Nenhum SQL/JPQL montado com string nem `${}` do MyBatis com entrada | grep `createQuery\(.*\+`, `\$\{` nos mappers | crítica |
| 2 | Posse/tenant checados nos services que carregam por id | ler services das entidades sensíveis | crítica |
| 3 | `@Valid` nos bodies; entidades não devolvidas por controllers | grep `@RequestBody` sem `@Valid`; tipos de retorno | alta |
| 4 | `open-in-view=false`, sem coleções EAGER | `application*.yml`, grep `FetchType.EAGER` | alta |
| 5 | Listas paginadas | métodos que devolvem `List<` de tabelas que crescem | alta |
| 6 | Tratador central com Problem Details | grep `@RestControllerAdvice` | média |
| 7 | Só injeção por construtor | grep `@Autowired` em campos | média |
| 8 | Timeouts nos clientes HTTP | beans de configuração dos clientes | alta |
| 9 | Migrações por Flyway/Liquibase, `ddl-auto` diferente de `update` em produção | config + pasta de migrações | alta |
| 10 | Segredos fora do `application*.yml` | grep senhas/chaves | crítica |
| 11 | Testes usam fatias e Testcontainers para SQL | anotações em `src/test` | média |
| 12 | Gate do JaCoCo (ou equivalente) no build | `pom.xml`/`build.gradle` | média |
| 13 | Jobs agendados idempotentes e com lock | métodos `@Scheduled` | alta |
| 14 | Endpoints do Actuator restritos | configuração de management | alta |

## Plano: o que este departamento entrega
- **Fundação:** versão LTS do Java + Spring Boot, esqueleto por funcionalidade, tratamento de erros, cadeia de segurança, config/profiles, Flyway, teste base com Testcontainers, CI com `verify` e cobertura, Dockerfile (com `containers-ambientes`).
- **MVP:** as primeiras funcionalidades de ponta a ponta com testes; convenções de paginação e busca; observabilidade básica.
- **Crescimento:** linhas de base de performance (`performance`), jobs assíncronos, padrões de resiliência, modularização (Spring Modulith ou módulos) quando a base crescer.
- **Decisões para o usuário:** Spring Boot ou Quarkus, JPA ou MyBatis/jOOQ, Lombok ou não, Maven ou Gradle, versão do Java.
- **Depende de:** `modelar-banco`, `api-design`, `auth`, `seguranca`, `observabilidade`, `containers-ambientes`.

## Antipadrões
- Camadas anêmicas copiadas onde cada classe só repassa para a próxima — mantenha camadas só onde elas acrescentam uma regra ou uma fronteira.
- `@Transactional` em tudo "por segurança" (transações longas, locks) — ponha no método do service que precisa.
- H2 nos testes para SQL específico de PostgreSQL/Oracle — use Testcontainers.
- Capturar-logar-relançar em toda camada (logs duplicados) — logue uma vez na fronteira.
- Service devolvendo `null` — `Optional` ou uma exceção específica.

## Passagens
- `modelar-banco`, `migracoes-banco` — schema e migração de cada mudança; agente `revisor-banco`.
- `api-design` — contrato do endpoint; `auth`, `seguranca`, `multi-tenant` — modelo de segurança.
- `tdd`, `testes-integracao`, `cobertura-testes` — estratégia de testes; agente `testador`.
- `corrigir-build` / agente `resolvedor-build` — builds vermelhos.
- Agente `revisor-java` — revisão do diff; `verificar` — portão final (`node scripts/forja-check.mjs`).
- `angular` — o front-end que costuma acompanhar esses serviços.

## Fontes
- [Documentação de referência do Spring Boot](https://docs.spring.io/spring-boot/reference/) — propriedades de configuração, fatias de teste, Actuator, virtual threads, `@ServiceConnection`.
- [Referência do Spring Data JPA](https://docs.spring.io/spring-data/jpa/reference/) — projeções, entity graphs, paginação, consultas que alteram dados.
- [Referência do Spring Security](https://docs.spring.io/spring-security/reference/) — `SecurityFilterChain`, method security, resource server, codificação de senhas.
- [Spring Framework: Problem Details](https://docs.spring.io/spring-framework/reference/web/webmvc/mvc-ann-rest-exceptions.html) e [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html) — respostas de erro.
- [Testcontainers para Java](https://java.testcontainers.org/) — bancos reais nos testes.
- [Guias do Quarkus](https://quarkus.io/guides/) — escopos CDI, Panache, Dev Services, reativo e bloqueante.
- [Guia do usuário do Hibernate ORM](https://docs.jboss.org/hibernate/orm/current/userguide/html_single/Hibernate_User_Guide.html) — estratégias de fetch e N+1.
- [ECC: springboot-patterns, springboot-security, springboot-tdd, springboot-verification, jpa-patterns, java-coding-standards, mybatis-patterns, quarkus-*](https://github.com/affaan-m/ECC) (MIT) — checklists e prioridades de revisão; parafraseados e combinados.
