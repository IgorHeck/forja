> Versão de leitura em português das regras `rules/java/*.md`. As regras instaladas (em inglês) são as que o Claude carrega, só quando ele mexe em arquivos `.java` e de build; este texto nunca é carregado.

# Regras Java

## 1. Estilo (`coding-style.md`) — estende `../common/coding-style.md`. Skill: `java-spring`. Agente revisor: `revisor-java`.

### Versão e ferramentas
- Confira a versão do Java primeiro (`<java.version>`/`maven.compiler.release` no `pom.xml`, `toolchain` no Gradle) e use só recursos que ela suporta. Padrão para código novo: Java 21 LTS.
- Use o wrapper (`./mvnw`, `./gradlew`), nunca um Maven/Gradle global de outra versão.
- A formatação é a do projeto (Spotless com google-java-format ou palantir, Checkstyle, ou o perfil da IDE no repositório). Não reformate arquivos que você não mudou.
- Análise estática quando configurada: Checkstyle, PMD, SpotBugs, Error Prone. Corrija o código; nunca acrescente supressões sem um comentário com o motivo.

### Recursos da linguagem
- `record` para DTOs, objetos de valor e projeções de consulta; campos `final` por padrão; nada de setters em objetos de domínio, a menos que o framework exija.
- Interfaces `sealed` + `switch` com pattern matching para hierarquias fechadas (resultados, eventos, status) — o compilador confere a exaustividade.
- `var` só quando o tipo é óbvio pelo lado direito.
- Text blocks para SQL/JSON no código; switch expressions com `->`.
- Devolva cópias defensivas ou visões imutáveis em APIs públicas (`List.copyOf`).
- Dinheiro é `BigDecimal` (compare com `compareTo`, escala e `RoundingMode` explícitos) ou centavos inteiros — nunca `double`/`float`.
- Datas: só `java.time` (`Instant` para instantes, `LocalDate` para datas de calendário, `ZonedDateTime` com `ZoneId.of("America/Sao_Paulo")` para exibir). Nunca `java.util.Date`/`Calendar` em código novo. Injete um `Clock` para testar.

### Nulo e Optional
- `Optional<T>` como retorno de buscas que podem não achar nada; nunca como campo, parâmetro ou elemento de coleção.
- Nunca chame `Optional.get()`; use `orElseThrow(() -> new XNaoEncontradoException(id))`, `map`, `orElse`.
- Valide argumentos obrigatórios cedo (`Objects.requireNonNull` ou Bean Validation na fronteira).

### Exceções
- Erros de domínio são não verificados, específicos e carregam contexto: `new PacienteNaoEncontradoException(id)`.
- Nada de `catch (Exception e)` exceto no tratador de topo; nunca `catch` vazio; nunca `e.printStackTrace()` — registre com SLF4J e mantenha a causa (`throw new X("...", e)`).
- Use try-with-resources para tudo que for `AutoCloseable`.

### Nomes e estrutura
- Tipos em `PascalCase`, membros em `camelCase`, constantes em `UPPER_SNAKE_CASE`, pacotes minúsculos por funcionalidade (`br.com.empresa.agenda.consulta`), não só por camada.
- Um tipo público de topo por arquivo; ordem dos membros: constantes, campos, construtores, públicos, depois métodos privados.
- Streams para transformações claras (≤ 4 operações, sem efeitos colaterais); um laço é melhor que um stream esperto.
- Logs: SLF4J com placeholders (`log.info("consulta {} criada", id)`), nunca concatenação; nada de dados pessoais ou tokens nos logs.

## 2. Padrões (`patterns.md`) — Spring Boot, Quarkus, JPA. Skill: `java-spring`. Revisões de banco: agente `revisor-banco`.

### Camadas
- Controller/resource: só HTTP — validar (`@Valid` no `@RequestBody`), chamar um método do service, mapear para um DTO de resposta. Sem regras de negócio, sem chamar repository.
- Service: regras de negócio e transações. `@Transactional` fica aqui (`readOnly = true` nas consultas), não em controllers nem repositories.
- Repository: só acesso a dados. Prefira consultas derivadas ou JPQL com parâmetros nomeados; SQL nativo só com bind de parâmetros.
- Nunca devolva entidades JPA nos controllers: mapeie para DTOs `record` (construtor ou um `from` estático), ou use MapStruct quando o projeto já usa.

### Injeção de dependências
- Só injeção por construtor (campos final; `@RequiredArgsConstructor` do Lombok se o projeto usa Lombok). Nada de `@Autowired`/`@Inject` em campo.
- Configuração por records `@ConfigurationProperties` validados com `@Validated`, não `@Value` espalhado pelo código.
- Singletons (`@Service`, `@ApplicationScoped`) não guardam estado mutável de requisição.

### JPA / Hibernate
- Coleções `LAZY` por padrão; carregue o que o caso de uso precisa com `JOIN FETCH`, `@EntityGraph` ou projeção DTO. Cuidado com N+1 em laços e na serialização `toString`/JSON de entidades.
- Ligue `spring.jpa.open-in-view=false`; carregue os dados dentro da transação do service.
- Pagine toda lista (`Pageable` → `Page`/`Slice`); nunca `findAll()` numa tabela que cresce.
- `@Modifying` + `@Transactional` em consultas de update/delete; updates em massa passam por fora do contexto de persistência — limpe-o ou recarregue.
- Igualdade de entidade: por id só quando o id é atribuído, ou por uma chave natural de negócio; nunca `@Data` padrão do Lombok em entidades.
- Lock otimista com `@Version` em registros editados concorrentemente (agendamentos, saldos).
- Mudanças de schema só por migrações (Flyway `V<n>__desc.sql` ou Liquibase), nunca `ddl-auto=update` fora do desenvolvimento local.

### MyBatis (comum em bases do setor público)
- Use `#{param}` (com bind), nunca `${param}` com entrada do usuário; `${}` só para identificadores de uma lista permitida, como colunas de ordenação.
- Mappers finos; result maps para joins; paginação com `LIMIT/OFFSET` ou keyset.

### API HTTP
- Erros: um `@RestControllerAdvice` (Quarkus: `ExceptionMapper`) mapeando exceções para Problem Details da RFC 9457 (`ProblemDetail` no Spring 6+); 404 para não encontrado, 409 para conflitos, 422/400 para validação, 201 + `Location` ao criar.
- HTTP de saída com timeouts (`RestClient`/`WebClient` com timeout de conexão e leitura), retries só para chamadas idempotentes (Resilience4j ou MicroProfile Fault Tolerance) com backoff + jitter.
- Chave de idempotência para pagamentos e outros POSTs com efeito colateral vindos de fora.

### Concorrência e assíncrono
- `@Async`/`CompletableFuture` com um executor limitado definido por você; virtual threads (Java 21, `spring.threads.virtual.enabled=true`) para cargas com muito I/O bloqueante, depois de um teste de carga.
- Jobs `@Scheduled` precisam ser idempotentes e seguros para rodar em mais de uma instância (ShedLock ou lock no banco).
- Quarkus reativo: nunca bloqueie o event loop; use `@Blocking` ou pools de worker.

### Modelagem de domínio
- Tipos de resultado selados em vez de `null` ou flags booleanas (`AgendamentoResultado.Confirmado | Conflito`).
- Máquinas de estado protegem as transições de forma explícita (`CANCELADA → CONFIRMADA` é ilegal e testado).

## 3. Testes (`testing.md`) — estende `../common/testing.md`. Skills: `tdd`, `testes-integracao`, `cobertura-testes`, `java-spring`.

### Ferramentas
- JUnit 5 (`@Test`, `@ParameterizedTest`, `@Nested`, `@DisplayName`), AssertJ para asserções, Mockito (`@ExtendWith(MockitoExtension.class)`) para fronteiras, Awaitility para assíncrono, Testcontainers para bancos e brokers reais, WireMock (ou MockWebServer) para HTTP externo.
- Não acrescente uma segunda biblioteca de asserção ou de mock a um projeto que já tem uma.

### Onde ficam os testes
- Espelhe os pacotes de `src/main/java` em `src/test/java`. Testes unitários `*Test.java` (Surefire), testes de integração `*IT.java` (Failsafe, `mvn verify`) ou um source set separado no Gradle.

### Escolha a menor fatia
| O quê | Anotação | Notas |
| --- | --- | --- |
| Lógica de domínio / service | nenhuma (JUnit puro + Mockito) | milissegundos; simule só repositories e gateways |
| Controller | `@WebMvcTest(XController.class)` + `MockMvc`/`MockMvcTester` | validação, códigos de status, JSON, filtros de segurança |
| Repository / consultas | `@DataJpaTest` + Testcontainers (`@ServiceConnection`) | imagem real de PostgreSQL/Oracle, não H2, para SQL não trivial |
| Fluxo completo | `@SpringBootTest(webEnvironment = RANDOM_PORT)` | poucos, para jornadas críticas |
| Quarkus | JUnit puro para unidades; `@QuarkusTest` + Dev Services/`@QuarkusTestResource` para integração; REST Assured para HTTP |

- `@SpringBootTest` num teste unitário é mau sinal (lento, esconde dependências). Reaproveite contextos: evite `@DirtiesContext` e variações de `@MockBean`/`@MockitoBean` por teste.

### Estilo
- Nomes: `deveRecusarAgendamento_quandoHorarioOcupado()` ou `@DisplayName("recusa agendamento em horário ocupado")`.
- Blocos dado/quando/então; builders ou Object Mothers para entidades; `assertThat(result).extracting(...)` em vez de muitos getters.
- Dinheiro com `isEqualByComparingTo`; tempo com um `Clock` fixo injetado.
- `assertThatThrownBy(...).isInstanceOf(X.class).hasMessageContaining(id)` para erros.
- Nada de `Thread.sleep`; Awaitility `await().atMost(5, SECONDS).untilAsserted(...)`.
- Verifique interações (`verify(...)`) só para efeitos colaterais de fronteira (e-mail enviado, evento publicado), não para chamadas internas.

### Cobertura e gates de qualidade
- Relatório JaCoCo (`mvn verify` → `target/site/jacoco/index.html`); falhe o build abaixo do limite combinado nos pacotes de service/domínio (`jacoco:check`). Exclua código gerado, records de DTO e configuração.
- PIT (`pitest-maven`) para código de dinheiro, regras e permissões quando a equipe quiser um sinal mais forte.
- Comandos: `./mvnw test` (unitários), `./mvnw verify` (unitários + IT + cobertura + análise estática), `./gradlew test`/`check`.

## 4. Segurança (`security.md`) — estende `../common/security.md`. Skills: `seguranca`, `auth`, `java-spring`. Agente: `auditor-seguranca`.

### Injeção
- SQL/JPQL/HQL: só bind de parâmetros (`:nome`, `?1`, `PreparedStatement.setX`, `#{}` do MyBatis); nunca concatene entrada, inclusive em `ORDER BY` (mapeie campos de ordenação por uma lista permitida).
- Nada de `Runtime.exec`/`ProcessBuilder` com entrada do usuário; se for inevitável, passe argumentos como lista e com lista permitida.
- Nada de `ScriptEngine.eval`, SpEL ou OGNL com entrada do usuário.
- XML: desative entidades externas (`XMLConstants.FEATURE_SECURE_PROCESSING`, `disallow-doctype-decl`) em todo parser (XXE).
- Desserialização: nunca serialização nativa do Java com dados não confiáveis; Jackson sem default typing (`activateDefaultTyping` desligado) para JSON não confiável.
- Caminhos: resolva nomes de arquivo do usuário contra um diretório base e confira `normalize().startsWith(base)`.

### Spring Security
- Negar por padrão: `authorizeHttpRequests(a -> a.anyRequest().authenticated())` e abrir só o que é público; method security (`@PreAuthorize`) para regras por papel.
- Autorização por registro: o service confere se o registro pertence ao tenant/entidade do chamador (`clinicaId`, `entidadeId`) a partir do usuário autenticado, nunca do corpo da requisição.
- APIs JWT sem estado: valide assinatura, issuer, audience e expiração (config de resource server); tokens de acesso curtos. Sessões por cookie: CSRF ligado.
- CORS: origens explícitas, nunca `*` com credenciais.
- Senhas: `PasswordEncoderFactories.createDelegatingPasswordEncoder()` ou `Argon2PasswordEncoder`/`BCryptPasswordEncoder` (força ≥ 12).
- Actuator: exponha publicamente só `health`/`info`; o resto atrás de autenticação ou numa porta de gestão.

### Configuração e segredos
- Segredos de variáveis de ambiente, Vault ou o cofre da nuvem (placeholders `${DB_PASSWORD}`); nunca no `application.yml` versionado.
- Profiles diferentes para dev/test/prod; `prod` nunca liga log de depuração, console do H2, Swagger UI aberto na internet ou `ddl-auto`.

### Erros e logs
- `server.error.include-stacktrace=never` e `include-message` desligado em produção; Problem Details com `detail` genérico.
- Nunca registre senhas, tokens, CPF, dados de cartão ou dados de saúde; mascare identificadores quando preciso.

### Dependências
- OWASP Dependency-Check (`dependency-check-maven`) ou Snyk no CI; Dependabot/Renovate para `pom.xml`/Gradle; mantenha o Spring Boot numa linha com suporte.
- `./mvnw dependency:tree` para achar quem traz uma dependência transitiva vulnerável; corrija com versão gerenciada, não excluindo às cegas.
