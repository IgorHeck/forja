> Versão de leitura em português. A skill em si é o arquivo em inglês `skills/tdd/SKILL.md`; este texto nunca é carregado pelo Claude.

# Desenvolvimento Guiado por Testes (TDD)

Este departamento é dono de como o comportamento é provado por testes automatizados. O resultado garantido: todo comportamento entregue tem um teste que falhou primeiro, os testes descrevem comportamento por interfaces públicas para que refatorações não os quebrem, e a suíte é rápida e confiável o bastante para rodar antes de cada commit.

## Quando usar
- Construir uma funcionalidade ou corrigir um bug começando pelo teste (vermelho, verde, refatorar).
- Escolher o que testar, onde ficam as costuras (seams) e o que simular (mock).
- Revisar uma suíte lenta, instável, tautológica ou que quebra a cada refatoração.
- Escrever o teste de regressão de um bug encontrado por `diagnosticar`.

**Não serve para:** fluxos de navegador e ponta a ponta (`testar-webapp`); testes de carga e estresse (`testes-carga`); desenho de dados de seed e fixtures (`dados-teste`); provar que uma mudança está pronta (`verificar`).

## Modos
- **build** — executa o ciclo vermelho-verde para o comportamento pedido e deixa testes e código mínimo
- **review** — audita a suíte de testes de um sistema existente; a saída segue o Relatório de Revisão em `../diretor/references/contract.md`
- **plan** — como chefe de testes de um projeto novo; a saída segue o Plano do Departamento no mesmo contrato

## Princípios centrais
1. Um teste que nunca falhou não prova nada: veja-o vermelho, pelo motivo esperado, antes de escrever código.
2. Teste comportamento por interfaces públicas. O código pode mudar por inteiro; os testes não deveriam.
3. Fatias verticais: um teste, uma implementação, repita. Escrever todos os testes primeiro testa um comportamento imaginado.
4. Simule a fronteira do sistema (rede, relógio, aleatoriedade, serviços de terceiros), não seus próprios módulos.
5. Muitos testes rápidos de nível baixo, menos testes amplos (pirâmide de testes); uma suíte lenta deixa de ser executada.
6. Combine o que importa antes de escrever: o esforço vai para caminhos críticos e lógica complexa, não para todo caso de borda.

## Fluxo de trabalho (build)
1. Leia o Perfil do Projeto e ache o executor de testes e o comando do projeto (scripts do `package.json`: por exemplo `vitest`, `jest`, `node --test`). Não adicione um segundo executor. Rode a suíte uma vez para conhecer a linha de base. (Também: Maven/Gradle com JUnit 5; pytest; `go test`; `dotnet test`.) Para os comandos exatos de um teste e da suíte relacionada por stack, leia `references/stacks.md` (traduzido no fim deste arquivo).
2. Nomeie os comportamentos em frases simples ("uma paciente não pode marcar duas consultas sobrepostas"). Proponha ao usuário como uma lista curta ordenada por importância e obtenha concordância; marque o que deliberadamente não será testado.
3. Escolha as costuras: a interface pública onde o comportamento é observável (uma função de serviço, uma rota HTTP, a saída renderizada de um componente). Escreva cada costura com uma linha sobre o que ela pega e o que deixa passar; confirme com o usuário. Nenhum teste em costura não confirmada.
4. **Vermelho.** Escreva um teste para o primeiro comportamento, com um nome que se leia como especificação. Execute. Confirme que falha (e não que dá erro), com a mensagem esperada, porque falta a funcionalidade e não por um erro de digitação.
5. **Verde.** Escreva o mínimo de código que passa. Sem opções especulativas, sem casos futuros. Rode toda a suíte relacionada.
6. **Repita** para o próximo comportamento, deixando cada ciclo ensinar o próximo teste (tracer bullets).
7. **Refatore** só quando estiver verde: remova duplicação, melhore nomes, rode os testes após cada passo. Refatorar é um passo separado, não parte do ciclo vermelho-verde.
8. Rode a suíte completa, depois passe para `verificar`; commite com as regras do `git-seguro` (testes e código juntos).

## Regras

### O que é um bom teste
1. Nomes de teste dizem o comportamento ("rejeita uma marcação que se sobrepõe a uma existente"), não nomes de método ("testBook2").
2. Cada teste verifica um comportamento e tem o formato preparar, agir, afirmar. Prefira poucas asserções significativas a muitas incidentais.
3. Afirme sobre resultados visíveis na interface (valor de retorno, corpo da resposta, texto renderizado, estado armazenado lido pela API pública), nunca funções privadas, contagem de chamadas de colaboradores internos ou a ordem de chamadas internas.
4. Valores esperados vêm de uma fonte independente: um literal, um exemplo resolvido, a especificação. Nunca os recalcule do jeito que o código faz (`expect(add(a, b)).toBe(a + b)` é tautológico), e nunca faça snapshot de uma saída que você não leu.
5. Um teste que quebra quando você refatora sem mudar comportamento está errado; reescreva-o em uma costura mais alta.
6. Mantenha os testes independentes e sem ordem: sem estado mutável compartilhado, cada teste monta seus dados, pode rodar sozinho ou em paralelo.
7. Faça os testes determinísticos: injete ou simule o relógio (`vi.useFakeTimers()` ou um `now()` injetado), fixe a aleatoriedade, nada de rede real, sem dormir para esperar trabalho assíncrono (aguarde o evento ou consulte com timeout).
8. Teste comportamento em limites e erros que importam ao domínio: vazio, zero, máximo, duplicatas, transições de estado inválidas, permissão negada, bordas de fuso horário e horário de verão em datas.

### O ciclo
9. Nunca escreva código de produção sem um teste que falha e o exija (exceção, a combinar com o usuário: protótipos descartáveis, código gerado, configuração pura).
10. Se o código foi escrito antes do teste, apague-o e comece pelo teste, ou no mínimo escreva o teste e quebre o código de propósito para vê-lo falhar; nunca adapte um teste ao código.
11. Depois do verde, não adicione comportamento. Comportamento novo exige um novo teste vermelho.
12. Correção de bug: escreva primeiro o teste que falha reproduzindo o bug (use a repro minimizada de `diagnosticar`), corrija e confirme vermelho e depois verde. Correção sem teste de regressão está inacabada.
13. Rode o teste mais estreito durante o ciclo e a suíte inteira antes de terminar.

### Costuras e mocks
14. Profundidade primeiro: prefira testar pela interface pública de um módulo mesmo que ela exercite várias partes internas; esse é o ponto.
15. Simule só nas fronteiras do sistema: APIs externas (pagamentos, WhatsApp, e-mail), tempo, aleatoriedade, às vezes o sistema de arquivos. Prefira um banco de testes real a simular a camada de banco; prefira um servidor falso local ou um contrato gravado para HTTP.
16. Projete para injeção: passe o relógio, o cliente de pagamento e o enviador de e-mail como parâmetros em vez de construí-los dentro da função.
17. Prefira uma função específica por operação externa (`getUser`, `createOrder`) a um wrapper genérico `fetch(endpoint, options)`; assim cada mock devolve uma forma e o teste não precisa de lógica condicional.
18. Nunca simule o código sob teste, e nunca verifique comportamento lendo o banco diretamente quando a interface pública oferece um jeito de observá-lo (verificação por canal lateral).

### Forma e saúde da suíte
19. Mire na pirâmide: muitos testes unitários e de nível de serviço, menos testes de API ou integração, poucos testes ponta a ponta (`testar-webapp`). Se testes amplos e lentos carregam toda a cobertura, adicione testes de nível mais baixo para a lógica.
20. Rode a suíte no CI a cada push e localmente antes do commit; a camada unitária deve terminar em segundos. Paralelize e isole antes de pular testes.
21. Um teste instável (flaky) é um defeito: corrija-o ou ponha em quarentena com uma issue e um prazo; nunca repita até ficar verde em silêncio.
22. Números de cobertura são um mapa, não uma meta: use-os para achar código crítico sem teste; nunca escreva testes sem asserção para aumentá-los.
23. Lógica de dinheiro, autorização, isolamento de tenant, agendamento e retenção de dados precisa de testes independentemente do esforço (caminhos críticos de um SaaS para clínicas).

## Checklist de revisão
| # | Verificação | Como verificar | Severidade se falhar |
| --- | --- | --- | --- |
| 1 | Existe um comando de teste, documentado, que roda no CI a cada push | Ler `package.json`, arquivos de workflow de CI | high |
| 2 | A suíte passa em um checkout limpo | Executar | high |
| 3 | Caminhos críticos (auth, dinheiro, isolamento de tenant, agendamento, retenção) têm testes | Listar módulos, buscar arquivos de teste correspondentes | high |
| 4 | Nenhum teste sem asserção; nenhum `expect` de uma constante contra si mesma | Buscar testes sem `expect`/`assert`; ler amostras | medium |
| 5 | Valores esperados são independentes, não recalculados como o código | Ler 10 asserções aleatórias | medium |
| 6 | Testes afirmam comportamento por interfaces públicas, não funções privadas nem contagem de chamadas | Buscar `toHaveBeenCalledTimes`, imports privados, `as any` | medium |
| 7 | Mocks só nas fronteiras; módulos próprios não são simulados | Buscar alvos de `vi.mock`/`jest.mock` | medium |
| 8 | Tempo e aleatoriedade são controlados | Buscar `Date.now()`, `new Date()`, `Math.random` nos testes e no código testado | medium |
| 9 | Sem `.skip`, `.only`, `xit` ou testes comentados esquecidos | Buscar | medium |
| 10 | Testes são independentes: passam em ordem aleatória e sozinhos | Rodar com embaralhamento ou um arquivo só | medium |
| 11 | Sem sleeps para esperar resultados assíncronos | Buscar `setTimeout`, `sleep` nos testes | low |
| 12 | Correções de bug trazem testes de regressão | Conferir os últimos 10 commits `fix:` por mudanças em testes | medium |
| 13 | A camada unitária roda em segundos; os testes mais lentos são conhecidos | Rodar com o relatório de duração do executor | low |
| 14 | Testes instáveis são acompanhados e corrigidos | Procurar retries na configuração de CI ou lista de flaky | medium |
| 15 | A forma da pirâmide é sensata (não só e2e) | Contar testes por camada | medium |
| 16 | O banco de testes é isolado e reiniciado a cada execução, nunca produção | Ler o setup de testes e as strings de conexão | critical |
| 17 | Nomes de teste se leem como especificações de comportamento | Passar os olhos pelos nomes | low |
| 18 | Snapshots são pequenos, revisados e não são a única asserção | Contar e medir arquivos de snapshot | low |

## Plano: o que este departamento entrega
- **foundation:** um executor de testes configurado com as opções corretas de TypeScript; `npm test` e um modo watch; um job de CI que o roda; uma política de testes documentada (o que testar, costuras, regras de mock); uma estratégia de banco de testes com schema isolado por execução; os primeiros testes para a regra de domínio mais arriscada.
- **mvp:** testes para todo caminho crítico listado na regra 23; hábito de teste de regressão imposto na revisão; camada unitária abaixo de 30 segundos como orçamento do time; testes de contrato para cada integração externa na fronteira.
- **growth:** acompanhamento de testes instáveis, testes de mutação no núcleo do domínio para verificar que os testes podem falhar, suíte de fumaça e2e (`testar-webapp`), testes de performance e carga (`testes-carga`).

Decisões que o usuário normalmente precisa tomar: qual executor (recomendar Vitest para projetos TypeScript novos com Vite ou Next.js, ou manter o existente); banco de testes real versus mocks (recomendar um PostgreSQL real em Docker ou um schema por execução); limite de cobertura (recomendar nenhum como portão no começo, uma regra de "não diminuir" depois). Depende de `dados-teste` (fixtures), `testar-webapp` (camada de navegador), `github` (CI) e `diagnosticar` (repros de regressão).

## Exemplo trabalhado (TypeScript, estilo Vitest)
Comportamento: "uma paciente não pode marcar duas consultas sobrepostas com o mesmo profissional".

```ts
// 1. VERMELHO: escrito primeiro, falha porque bookAppointment ainda não existe
import { describe, it, expect } from "vitest";
import { createScheduler } from "./scheduler";

describe("scheduler", () => {
  it("rejects a booking that overlaps an existing one for the same professional", async () => {
    const scheduler = createScheduler({ now: () => new Date("2026-01-05T12:00:00Z") });
    await scheduler.book({ professionalId: "p1", startsAt: "2026-01-06T10:00:00Z", minutes: 30 });

    const result = await scheduler.book({ professionalId: "p1", startsAt: "2026-01-06T10:15:00Z", minutes: 30 });

    expect(result).toEqual({ ok: false, reason: "overlap" });
  });
});
```

O valor esperado é um literal tirado da regra, o relógio é injetado e nada interno é simulado. Depois de vê-lo falhar com "createScheduler is not a function", escreva o menor `createScheduler` e `book` que passam; só então escreva o próximo teste (por exemplo "aceita marcações consecutivas"), que deve forçar a decisão deliberada da comparação de limite (`<` versus `<=`).

## Anti-padrões
- Escrever todos os testes primeiro e depois todo o código; fatie na vertical.
- Simular seus próprios repositórios e serviços até o teste só verificar os mocks.
- Testes de snapshot de tudo que ninguém lê e todo mundo atualiza.
- Afirmar sobre `console.log` ou sobre estado privado.
- Testes que precisam que o teste anterior tenha rodado.
- "Corrigir" um teste vermelho enfraquecendo sua asserção.
- Perseguir 100% de cobertura com getters triviais enquanto a regra de cobrança está sem teste.
- Um banco de testes compartilhado e duradouro que os testes alteram em ordem desconhecida.

## Handoffs
- De `diagnosticar`: a repro minimizada para virar um teste de regressão que falha.
- De `especificar`, `planejar`, `aplicar`: critérios de aceite que viram os primeiros testes.
- Para `verificar`: a suíte completa e os outros portões antes de "pronto".
- Para `testar-webapp`: comportamento ponta a ponta e de navegador.
- Para `dados-teste`: fixtures e dados de seed.
- Para `desembaracar`: testes de caracterização para código legado sem teste.
- Para `revisar`: o diff dos testes é revisado junto com o código.
- Para `testes-integracao`: testes de banco, broker, parceiros e contrato; para `cobertura-testes`: medir o que a suíte protege.
- Agentes: `testador` escreve os testes que falham; `analista-testes` confere os testes de um PR; skills de stack (`java-spring`, `angular`, `node-typescript`, `python-backend`, `go-backend`, `dotnet`) guardam as particularidades de cada framework.

## Fontes
- [mattpocock/skills: tdd](https://github.com/mattpocock/skills) (MIT; clone local novos/mattpocock_skills, incluindo tests.md e mocking.md) — costuras, fatias verticais, testes tautológicos e acoplados à implementação, mocks nas fronteiras, injeção; parafraseado.
- [Superpowers: test-driven-development](https://github.com/obra/superpowers) (MIT; clone local) — ver falhar, código mínimo, apagar código escrito antes do teste; parafraseado.
- [addyosmani/agent-skills: test-driven-development](https://github.com/addyosmani/agent-skills) (MIT; clone local) — descoberta da stack e ideias de dimensionamento de testes.
- [Martin Fowler: Test Pyramid](https://martinfowler.com/bliki/TestPyramid.html) — muitos testes unitários rápidos, menos testes de serviço e de UI, evitar a pirâmide invertida, escrever um teste unitário para um bug achado por um teste amplo.
- [Guia do Vitest](https://vitest.dev/guide/) — executor citado no plano (página não buscada nesta sessão; questão em aberto: conferir os nomes da API de timers falsos `vi.useFakeTimers` na documentação).

---

# Referência: TDD por stack (`references/stacks.md`)

Leia quando o projeto não for TypeScript/Vitest (o exemplo trabalhado na SKILL.md) ou quando precisar dos comandos exatos para rodar um teste, vê-lo falhar e rodar a suíte relacionada. Use o executor que o projeto já tem; os conjuntos de regras instalados (`.claude/rules/forja/<conjunto>/testing.md`) guardam os detalhes.

| Stack | Rodar um teste (vermelho) | Rodar a suíte relacionada (verde) | Tempo simulado | Simulação de fronteira | Banco real |
| --- | --- | --- | --- | --- | --- |
| Java + JUnit 5 (Maven) | `./mvnw -q test -Dtest=AgendaServiceTest#recusaHorarioOcupado` | `./mvnw -q test -Dtest='Agenda*Test'` | injetar `Clock`, `Clock.fixed(...)` | `@Mock` do Mockito, WireMock | Testcontainers + `@ServiceConnection` |
| Java (Gradle) | `./gradlew test --tests 'AgendaServiceTest.recusaHorarioOcupado'` | `./gradlew test --tests '*Agenda*'` | idem | idem | idem |
| Kotlin | igual ao Gradle | igual | `Clock` / tempo virtual do `TestScope` | MockK | Testcontainers |
| TypeScript (Vitest) | `npx vitest run src/agenda/agenda.service.test.ts -t "recusa"` | `npx vitest run src/agenda` | `vi.useFakeTimers()` + `vi.setSystemTime()` | MSW, `vi.fn()` nas fronteiras | `@testcontainers/postgresql` |
| TypeScript (Jest) | `npx jest src/agenda -t "recusa"` | `npx jest src/agenda` | `jest.useFakeTimers()` | MSW, nock | Testcontainers |
| Angular (Karma) | `fdescribe`/`fit` localmente, nunca commitados; ou `npx ng test --watch=false --include src/app/agenda/**` | `npx ng test --watch=false` | `fakeAsync` + `tick` | `HttpTestingController`, spy objects | — (lado da API) |
| Python (pytest) | `python -m pytest tests/test_agenda.py::test_recusa_horario_ocupado -x` | `python -m pytest tests/agenda -q` | `freezegun`/`time-machine` | `respx`, `responses`, `pytest-mock` | Testcontainers / banco de teste do Django |
| Go | `go test ./internal/agenda -run 'TestAgendar/ocupado' -v` | `go test -race ./internal/agenda/...` | injetar `func() time.Time` ou interface de relógio | `httptest.Server`, fakes escritos à mão | Testcontainers for Go |
| .NET (xUnit) | `dotnet test --filter "FullyQualifiedName~AgendaServiceTests.Agendar_HorarioOcupado"` | `dotnet test --filter "FullyQualifiedName~Agenda"` | `FakeTimeProvider` | NSubstitute/Moq, WireMock.Net | Testcontainers + Respawn |
| PHP (PHPUnit) | `vendor/bin/phpunit --filter test_recusa_horario_ocupado` | `vendor/bin/phpunit tests/Agenda` | `Carbon::setTestNow()` | `Http::fake()`, Mockery | `RefreshDatabase` |

## Vermelho pelo motivo certo, por stack
- **Java/Kotlin:** erro de compilação não é vermelho — crie o método com um corpo que lança `UnsupportedOperationException` (ou devolve um valor errado) para o teste compilar e falhar na asserção.
- **TypeScript:** erro de tipo no teste não é vermelho — declare antes a assinatura da função; o que precisa falhar é a asserção.
- **Python/Go:** `ImportError`/símbolo indefinido não é vermelho — crie o esboço e rode de novo.
- **Componentes Angular/React:** a mensagem de falha deve citar o texto/papel que o usuário veria e que está faltando.

## Nomes em projetos em português
- Java: `deveRecusarAgendamento_quandoHorarioOcupado()` ou `@DisplayName("recusa agendamento em horário ocupado")`.
- TS/Python/Go/.NET: siga a caixa da linguagem com o comportamento no nome; mantenha um idioma por arquivo de teste.
